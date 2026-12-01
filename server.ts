import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { and, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  eligibilityCriteria,
  profilePreferences,
  savedSchemes,
  schemeCategories,
  schemes,
  users,
} from './src/db/schema.ts';
import {
  deleteUserAccountData,
  getAllSchemesWithCriteria,
  getCategories,
  getPlatformStats,
  getSchemeBySlug,
  getUserProfilePreference,
  getUserRecentActivity,
  getUserSavedSchemes,
  logUserActivity,
} from './src/db/queries.ts';
import { runEligibilityBatch } from './src/lib/eligibilityEngine.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_TRACKING_STATUSES = new Set([
  'Interested',
  'Planning to Apply',
  'Application Started',
  'Applied',
  'Awaiting Result',
  'Awarded',
  'Not Selected',
]);

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 80);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Public health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Public dataset stats
  app.get('/api/stats', async (_req, res) => {
    try {
      const stats = await getPlatformStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load platform stats' });
    }
  });

  // Public categories
  app.get('/api/categories', async (_req, res) => {
    try {
      const rows = await getCategories();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load categories' });
    }
  });

  // Public schemes list
  app.get('/api/schemes', async (_req, res) => {
    try {
      const rows = await getAllSchemesWithCriteria();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load schemes' });
    }
  });

  // Public single scheme by slug
  app.get('/api/schemes/:slug', async (req, res) => {
    try {
      const scheme = await getSchemeBySlug(req.params.slug);
      if (!scheme) {
        return res.status(404).json({ error: 'Scheme not found' });
      }
      res.json(scheme);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load scheme' });
    }
  });

  // Stateless privacy-first eligibility checker (does not persist form data)
  app.post('/api/eligibility/check', async (req, res) => {
    try {
      const input = req.body;
      if (!input || typeof input !== 'object') {
        return res.status(400).json({ error: 'Invalid eligibility form payload' });
      }
      const allSchemes = await getAllSchemesWithCriteria();
      const results = runEligibilityBatch(allSchemes, {
        state: String(input.state || ''),
        educationLevel: String(input.educationLevel || ''),
        course: String(input.course || ''),
        academicYear: String(input.academicYear || ''),
        incomeRange: String(input.incomeRange || ''),
        academicScoreRange: String(input.academicScoreRange || ''),
        gender: String(input.gender || 'Prefer not to say'),
        socialCategory: String(input.socialCategory || 'Prefer not to say'),
        disabilityStatus: String(input.disabilityStatus || 'Prefer not to say'),
        specialConditions: Array.isArray(input.specialConditions)
          ? input.specialConditions.map(String)
          : [],
      });
      res.json({ results, stored: false });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to evaluate eligibility' });
    }
  });

  // Authenticated user profile + saved schemes + preferences + recent activity
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      const [saved, preference, activity] = await Promise.all([
        getUserSavedSchemes(user.id),
        getUserProfilePreference(user.id),
        getUserRecentActivity(user.id),
      ]);

      res.json({
        user: {
          id: user.id,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          reminderEnabled: user.reminderEnabled,
          reminderDaysBefore: user.reminderDaysBefore,
          createdAt: user.createdAt.toISOString(),
        },
        savedSchemes: saved,
        profilePreference: preference,
        recentActivity: activity.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        })),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load account dashboard' });
    }
  });

  // Update user settings & optional opt-in eligibility preferences
  app.patch('/api/me/preferences', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      const {
        displayName,
        reminderEnabled,
        reminderDaysBefore,
        profilePreference,
      } = req.body || {};

      if (
        typeof displayName === 'string' ||
        typeof reminderEnabled === 'boolean' ||
        typeof reminderDaysBefore === 'number'
      ) {
        await db
          .update(users)
          .set({
            ...(typeof displayName === 'string'
              ? { displayName: displayName.trim().slice(0, 100) }
              : {}),
            ...(typeof reminderEnabled === 'boolean' ? { reminderEnabled } : {}),
            ...(typeof reminderDaysBefore === 'number'
              ? { reminderDaysBefore: Math.min(60, Math.max(1, Math.round(reminderDaysBefore))) }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, user.id));
      }

      if (profilePreference && profilePreference.consentToSave === true) {
        await db
          .insert(profilePreferences)
          .values({
            userId: user.id,
            state: profilePreference.state || null,
            educationLevel: profilePreference.educationLevel || null,
            course: profilePreference.course || null,
            academicYear: profilePreference.academicYear || null,
            incomeRange: profilePreference.incomeRange || null,
            academicScoreRange: profilePreference.academicScoreRange || null,
            gender: profilePreference.gender || null,
            socialCategory: profilePreference.socialCategory || null,
            disabilityStatus: profilePreference.disabilityStatus || null,
            consentToSave: true,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: profilePreferences.userId,
            set: {
              state: profilePreference.state || null,
              educationLevel: profilePreference.educationLevel || null,
              course: profilePreference.course || null,
              academicYear: profilePreference.academicYear || null,
              incomeRange: profilePreference.incomeRange || null,
              academicScoreRange: profilePreference.academicScoreRange || null,
              gender: profilePreference.gender || null,
              socialCategory: profilePreference.socialCategory || null,
              disabilityStatus: profilePreference.disabilityStatus || null,
              consentToSave: true,
              updatedAt: new Date(),
            },
          });

        await logUserActivity(user.id, 'Saved optional eligibility preferences');
      }

      const [updatedUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      const updatedPref = await getUserProfilePreference(user.id);

      res.json({
        user: {
          ...updatedUser,
          createdAt: updatedUser.createdAt.toISOString(),
        },
        profilePreference: updatedPref,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update preferences' });
    }
  });

  // Delete saved profile preferences (privacy control)
  app.delete('/api/me/preferences', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      await db.delete(profilePreferences).where(eq(profilePreferences.userId, user.id));
      await logUserActivity(user.id, 'Deleted saved eligibility profile preferences');
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete saved profile' });
    }
  });

  // Saved schemes CRUD
  app.get('/api/saved-schemes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const items = await getUserSavedSchemes(req.dbUser!.id);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch saved schemes' });
    }
  });

  app.post('/api/saved-schemes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      const schemeId = Number(req.body?.schemeId);
      const trackingStatus = String(req.body?.trackingStatus || 'Interested');

      if (!Number.isInteger(schemeId) || schemeId <= 0) {
        return res.status(400).json({ error: 'Valid schemeId is required' });
      }
      if (!ALLOWED_TRACKING_STATUSES.has(trackingStatus)) {
        return res.status(400).json({ error: 'Invalid tracking status' });
      }

      const [targetScheme] = await db
        .select()
        .from(schemes)
        .where(eq(schemes.id, schemeId))
        .limit(1);

      if (!targetScheme) {
        return res.status(404).json({ error: 'Scheme not found' });
      }

      await db
        .insert(savedSchemes)
        .values({
          userId: user.id,
          schemeId,
          trackingStatus,
          checklistState: {},
        })
        .onConflictDoNothing({
          target: [savedSchemes.userId, savedSchemes.schemeId],
        });

      await logUserActivity(user.id, `Saved "${targetScheme.schemeName}"`, schemeId);
      const items = await getUserSavedSchemes(user.id);
      res.status(201).json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save scheme' });
    }
  });

  app.patch('/api/saved-schemes/:schemeId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      const schemeId = Number(req.params.schemeId);
      const { trackingStatus, checklistState } = req.body || {};

      if (!Number.isInteger(schemeId) || schemeId <= 0) {
        return res.status(400).json({ error: 'Valid schemeId is required' });
      }

      if (trackingStatus !== undefined && !ALLOWED_TRACKING_STATUSES.has(String(trackingStatus))) {
        return res.status(400).json({ error: 'Invalid tracking status' });
      }

      const updateValues: Partial<typeof savedSchemes.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (trackingStatus !== undefined) {
        updateValues.trackingStatus = String(trackingStatus);
      }
      if (checklistState !== undefined && typeof checklistState === 'object' && checklistState !== null) {
        const sanitizedChecklist: Record<string, boolean> = {};
        for (const [key, val] of Object.entries(checklistState)) {
          sanitizedChecklist[String(key).slice(0, 80)] = Boolean(val);
        }
        updateValues.checklistState = sanitizedChecklist;
      }

      const updated = await db
        .update(savedSchemes)
        .set(updateValues)
        .where(and(eq(savedSchemes.userId, user.id), eq(savedSchemes.schemeId, schemeId)))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: 'Saved scheme record not found' });
      }

      if (trackingStatus) {
        await logUserActivity(user.id, `Updated application status to "${trackingStatus}"`, schemeId);
      }

      const items = await getUserSavedSchemes(user.id);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update saved scheme' });
    }
  });

  app.delete('/api/saved-schemes/:schemeId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      const schemeId = Number(req.params.schemeId);
      if (!Number.isInteger(schemeId) || schemeId <= 0) {
        return res.status(400).json({ error: 'Valid schemeId is required' });
      }

      await db
        .delete(savedSchemes)
        .where(and(eq(savedSchemes.userId, user.id), eq(savedSchemes.schemeId, schemeId)));

      await logUserActivity(user.id, 'Removed a saved scheme');
      const items = await getUserSavedSchemes(user.id);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to remove saved scheme' });
    }
  });

  app.delete('/api/saved-schemes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      await db.delete(savedSchemes).where(eq(savedSchemes.userId, user.id));
      await logUserActivity(user.id, 'Cleared all saved schemes');
      res.json([]);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to clear saved schemes' });
    }
  });

  // Account deletion (deletes PostgreSQL data + Firebase Auth account)
  app.delete('/api/me/account', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.dbUser!;
      await deleteUserAccountData(user.id);
      try {
        await adminAuth.deleteUser(user.uid);
      } catch (fbErr) {
        console.warn('Firebase Auth deleteUser warning:', fbErr);
      }
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete user account' });
    }
  });

  // Admin: Create scheme
  app.post('/api/admin/schemes', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const body = req.body || {};
      if (!body.schemeName || !body.schemeDescription || !body.department || !body.officialApplicationUrl) {
        return res.status(400).json({
          error: 'Scheme name, description, department, and official application URL are required.',
        });
      }
      if (!isSafeHttpUrl(body.officialApplicationUrl)) {
        return res.status(400).json({ error: 'Official application URL must start with https:// or http://' });
      }
      const infoUrl = body.officialInformationUrl || body.officialApplicationUrl;
      if (!isSafeHttpUrl(infoUrl)) {
        return res.status(400).json({ error: 'Official information URL must start with https:// or http://' });
      }

      const baseSlug = slugify(String(body.schemeName));
      const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

      const [catRow] = body.categoryName
        ? await db
            .select()
            .from(schemeCategories)
            .where(eq(schemeCategories.categoryName, String(body.categoryName)))
            .limit(1)
        : [];

      const [inserted] = await db
        .insert(schemes)
        .values({
          slug,
          schemeName: String(body.schemeName).trim(),
          schemeDescription: String(body.schemeDescription).trim(),
          schemeType: String(body.schemeType || 'Scholarship'),
          governmentLevel: String(body.governmentLevel || 'Central Government'),
          state: String(body.state || 'All India'),
          department: String(body.department).trim(),
          categoryId: catRow?.id ?? null,
          categoryName: String(body.categoryName || 'Education and Scholarships'),
          benefitDescription: String(body.benefitDescription || 'Refer to official scheme guidelines.'),
          benefitAmount: body.benefitAmount ? String(body.benefitAmount).trim() : null,
          benefitType: String(body.benefitType || 'Financial Assistance'),
          applicationStartDate: body.applicationStartDate ? String(body.applicationStartDate).trim() : null,
          applicationDeadline: body.applicationDeadline ? String(body.applicationDeadline).trim() : null,
          applicationStatus: String(body.applicationStatus || 'Application status not verified'),
          officialApplicationUrl: String(body.officialApplicationUrl).trim(),
          officialInformationUrl: String(infoUrl).trim(),
          sourceName: String(body.sourceName || 'Official Government Portal').trim(),
          requiredDocuments: Array.isArray(body.requiredDocuments)
            ? body.requiredDocuments.map(String).filter(Boolean)
            : [],
          applicationProcess: Array.isArray(body.applicationProcess)
            ? body.applicationProcess.map(String).filter(Boolean)
            : [],
          lastVerifiedDate: String(body.lastVerifiedDate || new Date().toISOString().slice(0, 10)),
          verificationStatus: String(body.verificationStatus || 'Verification Required'),
          isFeatured: Boolean(body.isFeatured),
        })
        .returning();

      const crit = body.criteria || {};
      await db.insert(eligibilityCriteria).values({
        schemeId: inserted.id,
        educationLevels: Array.isArray(crit.educationLevels) && crit.educationLevels.length
          ? crit.educationLevels.map(String)
          : ['Any'],
        courses: Array.isArray(crit.courses) && crit.courses.length
          ? crit.courses.map(String)
          : ['Any'],
        academicYears: Array.isArray(crit.academicYears) && crit.academicYears.length
          ? crit.academicYears.map(String)
          : ['Any'],
        minimumMarks:
          crit.minimumMarks !== null && crit.minimumMarks !== undefined && crit.minimumMarks !== ''
            ? Number(crit.minimumMarks)
            : null,
        maximumIncome:
          crit.maximumIncome !== null && crit.maximumIncome !== undefined && crit.maximumIncome !== ''
            ? Number(crit.maximumIncome)
            : null,
        minimumIncome:
          crit.minimumIncome !== null && crit.minimumIncome !== undefined && crit.minimumIncome !== ''
            ? Number(crit.minimumIncome)
            : null,
        stateRequirement: String(crit.stateRequirement || body.state || 'All India'),
        categoryRequirement:
          Array.isArray(crit.categoryRequirement) && crit.categoryRequirement.length
            ? crit.categoryRequirement.map(String)
            : ['Any'],
        genderRequirement: String(crit.genderRequirement || 'Any'),
        disabilityRequirement: String(crit.disabilityRequirement || 'Any'),
        otherConditions: crit.otherConditions ? String(crit.otherConditions).trim() : null,
        mandatoryOrOptional: String(crit.mandatoryOrOptional || 'Mandatory'),
      });

      const all = await getAllSchemesWithCriteria();
      res.status(201).json(all);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create scheme' });
    }
  });

  // Admin: Update scheme + criteria
  app.put('/api/admin/schemes/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid scheme ID' });
      }
      const body = req.body || {};
      if (body.officialApplicationUrl && !isSafeHttpUrl(body.officialApplicationUrl)) {
        return res.status(400).json({ error: 'Invalid official application URL' });
      }
      if (body.officialInformationUrl && !isSafeHttpUrl(body.officialInformationUrl)) {
        return res.status(400).json({ error: 'Invalid official information URL' });
      }

      const [catRow] = body.categoryName
        ? await db
            .select()
            .from(schemeCategories)
            .where(eq(schemeCategories.categoryName, String(body.categoryName)))
            .limit(1)
        : [];

      const updated = await db
        .update(schemes)
        .set({
          schemeName: String(body.schemeName).trim(),
          schemeDescription: String(body.schemeDescription).trim(),
          schemeType: String(body.schemeType || 'Scholarship'),
          governmentLevel: String(body.governmentLevel || 'Central Government'),
          state: String(body.state || 'All India'),
          department: String(body.department).trim(),
          categoryId: catRow?.id ?? null,
          categoryName: String(body.categoryName || 'Education and Scholarships'),
          benefitDescription: String(body.benefitDescription || ''),
          benefitAmount: body.benefitAmount ? String(body.benefitAmount).trim() : null,
          benefitType: String(body.benefitType || 'Financial Assistance'),
          applicationStartDate: body.applicationStartDate ? String(body.applicationStartDate).trim() : null,
          applicationDeadline: body.applicationDeadline ? String(body.applicationDeadline).trim() : null,
          applicationStatus: String(body.applicationStatus || 'Application status not verified'),
          officialApplicationUrl: String(body.officialApplicationUrl).trim(),
          officialInformationUrl: String(
            body.officialInformationUrl || body.officialApplicationUrl
          ).trim(),
          sourceName: String(body.sourceName || 'Official Portal').trim(),
          requiredDocuments: Array.isArray(body.requiredDocuments)
            ? body.requiredDocuments.map(String).filter(Boolean)
            : [],
          applicationProcess: Array.isArray(body.applicationProcess)
            ? body.applicationProcess.map(String).filter(Boolean)
            : [],
          lastVerifiedDate: String(body.lastVerifiedDate || new Date().toISOString().slice(0, 10)),
          verificationStatus: String(body.verificationStatus || 'Verified'),
          isFeatured: Boolean(body.isFeatured),
          updatedAt: new Date(),
        })
        .where(eq(schemes.id, id))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: 'Scheme not found' });
      }

      if (body.criteria) {
        const crit = body.criteria;
        const existingCrit = await db
          .select()
          .from(eligibilityCriteria)
          .where(eq(eligibilityCriteria.schemeId, id))
          .limit(1);

        const critPayload = {
          educationLevels: Array.isArray(crit.educationLevels) && crit.educationLevels.length
            ? crit.educationLevels.map(String)
            : ['Any'],
          courses: Array.isArray(crit.courses) && crit.courses.length
            ? crit.courses.map(String)
            : ['Any'],
          academicYears: Array.isArray(crit.academicYears) && crit.academicYears.length
            ? crit.academicYears.map(String)
            : ['Any'],
          minimumMarks:
            crit.minimumMarks !== null && crit.minimumMarks !== undefined && crit.minimumMarks !== ''
              ? Number(crit.minimumMarks)
              : null,
          maximumIncome:
            crit.maximumIncome !== null && crit.maximumIncome !== undefined && crit.maximumIncome !== ''
              ? Number(crit.maximumIncome)
              : null,
          minimumIncome:
            crit.minimumIncome !== null && crit.minimumIncome !== undefined && crit.minimumIncome !== ''
              ? Number(crit.minimumIncome)
              : null,
          stateRequirement: String(crit.stateRequirement || body.state || 'All India'),
          categoryRequirement:
            Array.isArray(crit.categoryRequirement) && crit.categoryRequirement.length
              ? crit.categoryRequirement.map(String)
              : ['Any'],
          genderRequirement: String(crit.genderRequirement || 'Any'),
          disabilityRequirement: String(crit.disabilityRequirement || 'Any'),
          otherConditions: crit.otherConditions ? String(crit.otherConditions).trim() : null,
          mandatoryOrOptional: String(crit.mandatoryOrOptional || 'Mandatory'),
        };

        if (existingCrit.length > 0) {
          await db
            .update(eligibilityCriteria)
            .set(critPayload)
            .where(eq(eligibilityCriteria.id, existingCrit[0].id));
        } else {
          await db.insert(eligibilityCriteria).values({ schemeId: id, ...critPayload });
        }
      }

      const all = await getAllSchemesWithCriteria();
      res.json(all);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update scheme' });
    }
  });

  // Admin: Delete scheme
  app.delete('/api/admin/schemes/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid scheme ID' });
      }
      await db.delete(schemes).where(eq(schemes.id, id));
      const all = await getAllSchemesWithCriteria();
      res.json(all);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete scheme' });
    }
  });

  // Admin: Manage categories
  app.post('/api/admin/categories', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const name = String(req.body?.categoryName || '').trim();
      const description = String(req.body?.description || '').trim();
      if (!name || !description) {
        return res.status(400).json({ error: 'Category name and description are required' });
      }
      await db
        .insert(schemeCategories)
        .values({
          categoryName: name,
          slug: slugify(name),
          description,
        })
        .onConflictDoNothing({ target: schemeCategories.slug });
      const rows = await getCategories();
      res.status(201).json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create category' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid category ID' });
      }
      await db.delete(schemeCategories).where(eq(schemeCategories.id, id));
      const rows = await getCategories();
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete category' });
    }
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
