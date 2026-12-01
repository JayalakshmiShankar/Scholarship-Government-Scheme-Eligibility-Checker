import { asc, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  eligibilityCriteria,
  profilePreferences,
  savedSchemes,
  schemeCategories,
  schemes,
  userActivity,
  users,
} from './schema.ts';
import { SEED_CATEGORIES, SEED_SCHEMES } from './seedData.ts';
import type {
  PlatformStats,
  SchemeRecord,
  TrackingStatus,
} from '../types/scheme.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const existingCategories = await db.select().from(schemeCategories).limit(1);
        if (existingCategories.length === 0) {
          for (const cat of SEED_CATEGORIES) {
            await db
              .insert(schemeCategories)
              .values(cat)
              .onConflictDoNothing({ target: schemeCategories.slug });
          }
        }

        const existingSchemes = await db.select({ id: schemes.id }).from(schemes).limit(1);
        if (existingSchemes.length === 0) {
          const allCats = await db.select().from(schemeCategories);
          const catMap = new Map(allCats.map((c) => [c.categoryName, c.id]));

          for (const item of SEED_SCHEMES) {
            const [insertedScheme] = await db
              .insert(schemes)
              .values({
                slug: item.slug,
                schemeName: item.schemeName,
                schemeDescription: item.schemeDescription,
                schemeType: item.schemeType,
                governmentLevel: item.governmentLevel,
                state: item.state,
                department: item.department,
                categoryId: catMap.get(item.categoryName) ?? null,
                categoryName: item.categoryName,
                benefitDescription: item.benefitDescription,
                benefitAmount: item.benefitAmount,
                benefitType: item.benefitType,
                applicationStartDate: item.applicationStartDate,
                applicationDeadline: item.applicationDeadline,
                applicationStatus: item.applicationStatus,
                officialApplicationUrl: item.officialApplicationUrl,
                officialInformationUrl: item.officialInformationUrl,
                sourceName: item.sourceName,
                requiredDocuments: item.requiredDocuments,
                applicationProcess: item.applicationProcess,
                lastVerifiedDate: item.lastVerifiedDate,
                verificationStatus: item.verificationStatus,
                isFeatured: item.isFeatured,
              })
              .onConflictDoNothing({ target: schemes.slug })
              .returning();

            if (insertedScheme) {
              await db.insert(eligibilityCriteria).values({
                schemeId: insertedScheme.id,
                educationLevels: item.criteria.educationLevels,
                courses: item.criteria.courses,
                academicYears: item.criteria.academicYears,
                minimumMarks: item.criteria.minimumMarks,
                maximumIncome: item.criteria.maximumIncome,
                minimumIncome: item.criteria.minimumIncome,
                stateRequirement: item.criteria.stateRequirement,
                categoryRequirement: item.criteria.categoryRequirement,
                genderRequirement: item.criteria.genderRequirement,
                disabilityRequirement: item.criteria.disabilityRequirement,
                otherConditions: item.criteria.otherConditions,
                mandatoryOrOptional: item.criteria.mandatoryOrOptional,
              });
            }
          }
        }
      } catch (error) {
        seedPromise = null;
        console.error('Failed seeding database:', error);
        throw new Error('Failed to initialize scheme dataset.', { cause: error });
      }
    })();
  }
  return seedPromise;
}

export async function getAllSchemesWithCriteria(): Promise<SchemeRecord[]> {
  await ensureSeeded();
  try {
    const schemeRows = await db
      .select()
      .from(schemes)
      .orderBy(desc(schemes.isFeatured), asc(schemes.schemeName));
    const criteriaRows = await db.select().from(eligibilityCriteria);

    const criteriaByScheme = new Map<number, typeof criteriaRows>();
    for (const c of criteriaRows) {
      const list = criteriaByScheme.get(c.schemeId) ?? [];
      list.push(c);
      criteriaByScheme.set(c.schemeId, list);
    }

    return schemeRows.map((s) => ({
      ...s,
      createdAt: s.createdAt?.toISOString(),
      updatedAt: s.updatedAt?.toISOString(),
      criteria: criteriaByScheme.get(s.id) ?? [],
    }));
  } catch (error) {
    console.error('Database query failed in getAllSchemesWithCriteria:', error);
    throw new Error('Unable to load schemes from database.', { cause: error });
  }
}

export async function getSchemeBySlug(slug: string): Promise<SchemeRecord | null> {
  await ensureSeeded();
  try {
    const [scheme] = await db
      .select()
      .from(schemes)
      .where(eq(schemes.slug, slug))
      .limit(1);
    if (!scheme) return null;

    const crit = await db
      .select()
      .from(eligibilityCriteria)
      .where(eq(eligibilityCriteria.schemeId, scheme.id));

    return {
      ...scheme,
      createdAt: scheme.createdAt?.toISOString(),
      updatedAt: scheme.updatedAt?.toISOString(),
      criteria: crit,
    };
  } catch (error) {
    console.error('Database query failed in getSchemeBySlug:', error);
    throw new Error('Unable to load scheme details.', { cause: error });
  }
}

export async function getPlatformStats(): Promise<PlatformStats> {
  await ensureSeeded();
  try {
    const all = await db.select().from(schemes);
    const today = new Date().toISOString().slice(0, 10);

    return {
      totalSchemes: all.length,
      centralSchemes: all.filter((s) => s.governmentLevel === 'Central Government').length,
      stateSchemes: all.filter((s) => s.governmentLevel !== 'Central Government').length,
      karnatakaSchemes: all.filter((s) => s.governmentLevel === 'Karnataka Government').length,
      scholarshipSchemes: all.filter((s) => s.schemeType === 'Scholarship').length,
      welfareSchemes: all.filter((s) => s.schemeType === 'Welfare Scheme').length,
      verifiedSchemes: all.filter((s) => s.verificationStatus === 'Verified').length,
      upcomingDeadlinesCount: all.filter(
        (s) => s.applicationDeadline && s.applicationDeadline >= today
      ).length,
    };
  } catch (error) {
    console.error('Database query failed in getPlatformStats:', error);
    throw new Error('Unable to fetch platform statistics.', { cause: error });
  }
}

export async function getCategories() {
  await ensureSeeded();
  try {
    return await db
      .select()
      .from(schemeCategories)
      .orderBy(asc(schemeCategories.categoryName));
  } catch (error) {
    console.error('Database query failed in getCategories:', error);
    throw new Error('Unable to fetch categories.', { cause: error });
  }
}

export async function getUserSavedSchemes(userId: number) {
  await ensureSeeded();
  try {
    const savedRows = await db
      .select()
      .from(savedSchemes)
      .where(eq(savedSchemes.userId, userId))
      .orderBy(desc(savedSchemes.updatedAt));

    if (savedRows.length === 0) return [];

    const allSchemes = await getAllSchemesWithCriteria();
    const schemeMap = new Map(allSchemes.map((s) => [s.id, s]));

    return savedRows
      .map((row) => {
        const scheme = schemeMap.get(row.schemeId);
        if (!scheme) return null;
        return {
          id: row.id,
          userId: row.userId,
          schemeId: row.schemeId,
          trackingStatus: row.trackingStatus as TrackingStatus,
          checklistState: row.checklistState || {},
          savedAt: row.savedAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
          scheme,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  } catch (error) {
    console.error('Database query failed in getUserSavedSchemes:', error);
    throw new Error('Unable to fetch your saved schemes.', { cause: error });
  }
}

export async function getUserProfilePreference(userId: number) {
  try {
    const [pref] = await db
      .select()
      .from(profilePreferences)
      .where(eq(profilePreferences.userId, userId))
      .limit(1);
    return pref || null;
  } catch (error) {
    console.error('Database query failed in getUserProfilePreference:', error);
    throw new Error('Unable to fetch profile preferences.', { cause: error });
  }
}

export async function getUserRecentActivity(userId: number) {
  try {
    return await db
      .select()
      .from(userActivity)
      .where(eq(userActivity.userId, userId))
      .orderBy(desc(userActivity.createdAt))
      .limit(10);
  } catch (error) {
    console.error('Database query failed in getUserRecentActivity:', error);
    throw new Error('Unable to fetch recent activity.', { cause: error });
  }
}

export async function logUserActivity(
  userId: number,
  action: string,
  schemeId?: number | null
) {
  try {
    await db.insert(userActivity).values({
      userId,
      action,
      schemeId: schemeId ?? null,
    });
  } catch (error) {
    console.error('Failed to log user activity:', error);
  }
}

export async function deleteUserAccountData(userId: number) {
  try {
    await db.delete(users).where(eq(users.id, userId));
  } catch (error) {
    console.error('Failed to delete user record:', error);
    throw new Error('Failed to delete user data from database.', { cause: error });
  }
}

export async function getTableCounts() {
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schemes);
    return row?.count ?? 0;
  } catch (error) {
    console.error('Failed to count schemes:', error);
    throw new Error('Failed to count schemes.', { cause: error });
  }
}
