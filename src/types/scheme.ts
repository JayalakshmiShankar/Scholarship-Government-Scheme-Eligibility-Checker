export type SchemeType = 'Scholarship' | 'Welfare Scheme';
export type GovernmentLevel =
  | 'Central Government'
  | 'Karnataka Government'
  | 'Other State Government';
export type ApplicationStatus = 'Open' | 'Closed' | 'Application status not verified';
export type VerificationStatus = 'Verified' | 'Verification Required';
export type TrackingStatus =
  | 'Interested'
  | 'Planning to Apply'
  | 'Application Started'
  | 'Applied'
  | 'Awaiting Result'
  | 'Awarded'
  | 'Not Selected';

export interface EligibilityCriteriaItem {
  id?: number;
  schemeId?: number;
  educationLevels: string[];
  courses: string[];
  academicYears: string[];
  minimumMarks: number | null;
  maximumIncome: number | null;
  minimumIncome: number | null;
  stateRequirement: string;
  categoryRequirement: string[];
  genderRequirement: string;
  disabilityRequirement: string;
  otherConditions: string | null;
  mandatoryOrOptional: string;
}

export interface SchemeRecord {
  id: number;
  slug: string;
  schemeName: string;
  schemeDescription: string;
  schemeType: SchemeType | string;
  governmentLevel: GovernmentLevel | string;
  state: string;
  department: string;
  categoryId: number | null;
  categoryName: string;
  benefitDescription: string;
  benefitAmount: string | null;
  benefitType: string;
  applicationStartDate: string | null;
  applicationDeadline: string | null;
  applicationStatus: ApplicationStatus | string;
  officialApplicationUrl: string;
  officialInformationUrl: string;
  sourceName: string;
  requiredDocuments: string[];
  applicationProcess: string[];
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus | string;
  isFeatured: boolean;
  createdAt?: string;
  updatedAt?: string;
  criteria?: EligibilityCriteriaItem[];
}

export interface SavedSchemeRecord {
  id: number;
  userId: number;
  schemeId: number;
  trackingStatus: TrackingStatus;
  checklistState: Record<string, boolean>;
  savedAt: string;
  updatedAt: string;
  scheme: SchemeRecord;
}

export interface UserProfileRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: 'user' | 'admin';
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  createdAt: string;
}

export interface ProfilePreferenceRecord {
  id?: number;
  state: string;
  educationLevel: string;
  course: string;
  academicYear: string;
  incomeRange: string;
  academicScoreRange: string;
  gender: string;
  socialCategory: string;
  disabilityStatus: string;
  consentToSave: boolean;
  updatedAt?: string;
}

export interface EligibilityInput {
  state: string;
  educationLevel: string;
  course: string;
  academicYear: string;
  incomeRange: string;
  academicScoreRange: string;
  gender: string;
  socialCategory: string;
  disabilityStatus: string;
  specialConditions: string[];
}

export type EligibilityMatchClassification =
  | 'Potentially Eligible'
  | 'Possible Match – Verification Required'
  | 'Not Matched';

export interface EligibilityMatchResult {
  scheme: SchemeRecord;
  classification: EligibilityMatchClassification;
  matchedCriteria: string[];
  unverifiedCriteria: string[];
  unmetCriteria: string[];
  whyMatched: string;
  score: number;
}

export interface PlatformStats {
  totalSchemes: number;
  centralSchemes: number;
  stateSchemes: number;
  karnatakaSchemes: number;
  scholarshipSchemes: number;
  welfareSchemes: number;
  verifiedSchemes: number;
  upcomingDeadlinesCount: number;
}
