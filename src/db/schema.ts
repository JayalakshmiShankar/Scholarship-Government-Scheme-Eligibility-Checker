import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('user'),
  reminderEnabled: boolean('reminder_enabled').notNull().default(false),
  reminderDaysBefore: integer('reminder_days_before').notNull().default(14),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const schemeCategories = pgTable('scheme_categories', {
  id: serial('id').primaryKey(),
  categoryName: text('category_name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
});

export const schemes = pgTable('schemes', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  schemeName: text('scheme_name').notNull(),
  schemeDescription: text('scheme_description').notNull(),
  schemeType: text('scheme_type').notNull(), // 'Scholarship' | 'Welfare Scheme'
  governmentLevel: text('government_level').notNull(), // 'Central Government' | 'Karnataka Government' | 'Other State Government'
  state: text('state').notNull(),
  department: text('department').notNull(),
  categoryId: integer('category_id').references(() => schemeCategories.id, {
    onDelete: 'set null',
  }),
  categoryName: text('category_name').notNull(),
  benefitDescription: text('benefit_description').notNull(),
  benefitAmount: text('benefit_amount'),
  benefitType: text('benefit_type').notNull().default('Financial Assistance'), // 'Cash / Stipend' | 'Fee Reimbursement' | 'Subsidy / Loan' | 'Training / Certification' | 'Health / Insurance' | 'Housing Support' | 'Financial Assistance'
  applicationStartDate: text('application_start_date'),
  applicationDeadline: text('application_deadline'),
  applicationStatus: text('application_status').notNull().default('Application status not verified'), // 'Open' | 'Closed' | 'Application status not verified'
  officialApplicationUrl: text('official_application_url').notNull(),
  officialInformationUrl: text('official_information_url').notNull(),
  sourceName: text('source_name').notNull(),
  requiredDocuments: jsonb('required_documents').$type<string[]>().notNull().default([]),
  applicationProcess: jsonb('application_process').$type<string[]>().notNull().default([]),
  lastVerifiedDate: text('last_verified_date').notNull(),
  verificationStatus: text('verification_status').notNull().default('Verified'), // 'Verified' | 'Verification Required'
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const eligibilityCriteria = pgTable('eligibility_criteria', {
  id: serial('id').primaryKey(),
  schemeId: integer('scheme_id')
    .references(() => schemes.id, { onDelete: 'cascade' })
    .notNull(),
  educationLevels: jsonb('education_levels').$type<string[]>().notNull().default(['Any']),
  courses: jsonb('courses').$type<string[]>().notNull().default(['Any']),
  academicYears: jsonb('academic_years').$type<string[]>().notNull().default(['Any']),
  minimumMarks: integer('minimum_marks'),
  maximumIncome: integer('maximum_income'),
  minimumIncome: integer('minimum_income'),
  stateRequirement: text('state_requirement').notNull().default('All India'),
  categoryRequirement: jsonb('category_requirement').$type<string[]>().notNull().default(['Any']),
  genderRequirement: text('gender_requirement').notNull().default('Any'),
  disabilityRequirement: text('disability_requirement').notNull().default('Any'),
  otherConditions: text('other_conditions'),
  mandatoryOrOptional: text('mandatory_or_optional').notNull().default('Mandatory'),
});

export const savedSchemes = pgTable(
  'saved_schemes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    schemeId: integer('scheme_id')
      .references(() => schemes.id, { onDelete: 'cascade' })
      .notNull(),
    trackingStatus: text('tracking_status').notNull().default('Interested'),
    checklistState: jsonb('checklist_state').$type<Record<string, boolean>>().notNull().default({}),
    savedAt: timestamp('saved_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('saved_schemes_user_scheme_idx').on(table.userId, table.schemeId)]
);

export const profilePreferences = pgTable('profile_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  state: text('state'),
  educationLevel: text('education_level'),
  course: text('course'),
  academicYear: text('academic_year'),
  incomeRange: text('income_range'),
  academicScoreRange: text('academic_score_range'),
  gender: text('gender'),
  socialCategory: text('social_category'),
  disabilityStatus: text('disability_status'),
  consentToSave: boolean('consent_to_save').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const userActivity = pgTable('user_activity', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  action: text('action').notNull(),
  schemeId: integer('scheme_id').references(() => schemes.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const schemesRelations = relations(schemes, ({ one, many }) => ({
  category: one(schemeCategories, {
    fields: [schemes.categoryId],
    references: [schemeCategories.id],
  }),
  criteria: many(eligibilityCriteria),
  savedBy: many(savedSchemes),
}));

export const eligibilityCriteriaRelations = relations(eligibilityCriteria, ({ one }) => ({
  scheme: one(schemes, {
    fields: [eligibilityCriteria.schemeId],
    references: [schemes.id],
  }),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  savedSchemes: many(savedSchemes),
  profilePreference: one(profilePreferences),
  activities: many(userActivity),
}));

export const savedSchemesRelations = relations(savedSchemes, ({ one }) => ({
  user: one(users, {
    fields: [savedSchemes.userId],
    references: [users.id],
  }),
  scheme: one(schemes, {
    fields: [savedSchemes.schemeId],
    references: [schemes.id],
  }),
}));

export const profilePreferencesRelations = relations(profilePreferences, ({ one }) => ({
  user: one(users, {
    fields: [profilePreferences.userId],
    references: [users.id],
  }),
}));
