import type {
  EligibilityInput,
  EligibilityMatchClassification,
  EligibilityMatchResult,
  SchemeRecord,
} from '../types/scheme.ts';

export const INCOME_RANGES = [
  'Below ₹1,00,000',
  '₹1,00,000 – ₹2,50,000',
  '₹2,50,001 – ₹4,50,000',
  '₹4,50,001 – ₹6,00,000',
  '₹6,00,001 – ₹8,00,000',
  'Above ₹8,00,000',
] as const;

export const SCORE_RANGES = [
  'Below 50%',
  '50% – 59%',
  '60% – 74%',
  '75% – 84%',
  '85% and above',
  'Not Applicable / First-Time Applicant',
] as const;

export const EDUCATION_LEVELS = [
  'Class 1-8',
  'Class 9-10',
  'Class 11-12 / PUC',
  'Diploma / ITI',
  'Undergraduate',
  'Postgraduate',
  'PhD / Research',
  'Not Currently Enrolled / Citizen',
] as const;

export const COURSE_OPTIONS = [
  'Engineering / Technical',
  'Medical / Allied Health',
  'Arts / Science / Commerce',
  'Management / Law',
  'Vocational / Skill',
  'School / Pre-University',
  'Not Applicable',
] as const;

export const ACADEMIC_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year / Final',
  'School / Pre-University',
  'Not Applicable',
] as const;

export const INDIAN_STATES = [
  'Karnataka',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

const NORTH_EASTERN_STATES = new Set([
  'Arunachal Pradesh',
  'Assam',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Sikkim',
  'Tripura',
]);

export function parseIncomeUpperBound(range: string): { min: number; max: number } | null {
  switch (range) {
    case 'Below ₹1,00,000':
      return { min: 0, max: 100000 };
    case '₹1,00,000 – ₹2,50,000':
      return { min: 100000, max: 250000 };
    case '₹2,50,001 – ₹4,50,000':
      return { min: 250001, max: 450000 };
    case '₹4,50,001 – ₹6,00,000':
      return { min: 450001, max: 600000 };
    case '₹6,00,001 – ₹8,00,000':
      return { min: 600001, max: 800000 };
    case 'Above ₹8,00,000':
      return { min: 800001, max: 99999999 };
    default:
      return null;
  }
}

export function parseAcademicScoreBounds(range: string): { min: number; max: number } | null {
  switch (range) {
    case 'Below 50%':
      return { min: 0, max: 49 };
    case '50% – 59%':
      return { min: 50, max: 59 };
    case '60% – 74%':
      return { min: 60, max: 74 };
    case '75% – 84%':
      return { min: 75, max: 84 };
    case '85% and above':
      return { min: 85, max: 100 };
    default:
      return null;
  }
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function evaluateSchemeEligibility(
  scheme: SchemeRecord,
  input: EligibilityInput
): EligibilityMatchResult {
  const matchedCriteria: string[] = [];
  const unverifiedCriteria: string[] = [];
  const unmetCriteria: string[] = [];

  const criteriaList = scheme.criteria || [];
  if (criteriaList.length === 0) {
    return {
      scheme,
      classification: 'Possible Match – Verification Required',
      matchedCriteria: ['General scheme availability'],
      unverifiedCriteria: [
        'Detailed structured eligibility rules are not complete in the dataset. Verify directly on the official portal.',
      ],
      unmetCriteria: [],
      whyMatched:
        'Structured criteria require manual verification against the official department guidelines.',
      score: 40,
    };
  }

  const c = criteriaList[0];

  // 1. State / Domicile check
  if (c.stateRequirement === 'All India') {
    matchedCriteria.push('Domicile / Location: Open to residents across India');
  } else if (c.stateRequirement === 'North Eastern States') {
    if (!input.state) {
      unverifiedCriteria.push('Domicile: Requires North Eastern Region (NER) state domicile');
    } else if (NORTH_EASTERN_STATES.has(input.state)) {
      matchedCriteria.push(`Domicile: ${input.state} qualifies under North Eastern Region`);
    } else {
      unmetCriteria.push(`Domicile: Restricted to North Eastern Region states (selected ${input.state})`);
    }
  } else {
    if (!input.state) {
      unverifiedCriteria.push(`Domicile: Requires ${c.stateRequirement} residence/domicile`);
    } else if (input.state.toLowerCase() === c.stateRequirement.toLowerCase()) {
      matchedCriteria.push(`Domicile: Matches ${c.stateRequirement} state requirement`);
    } else {
      unmetCriteria.push(
        `Domicile: Restricted to ${c.stateRequirement} residents (selected ${input.state})`
      );
    }
  }

  // 2. Education Level check
  if (c.educationLevels.includes('Any')) {
    matchedCriteria.push('Education Level: Open across education levels');
  } else if (!input.educationLevel) {
    unverifiedCriteria.push(`Education Level: Requires ${c.educationLevels.join(' / ')}`);
  } else if (c.educationLevels.includes(input.educationLevel)) {
    matchedCriteria.push(`Education Level: ${input.educationLevel} is eligible`);
  } else {
    unmetCriteria.push(
      `Education Level: Requires ${c.educationLevels.join(', ')} (selected ${input.educationLevel})`
    );
  }

  // 3. Course / Stream check
  if (c.courses.includes('Any')) {
    matchedCriteria.push('Course / Field: Eligible across streams');
  } else if (!input.course || input.course === 'Not Applicable') {
    unverifiedCriteria.push(`Course Eligibility: Requires ${c.courses.join(' / ')}`);
  } else if (c.courses.includes(input.course)) {
    matchedCriteria.push(`Course Eligibility: ${input.course} aligns with scheme rules`);
  } else {
    unmetCriteria.push(
      `Course Eligibility: Applicable to ${c.courses.join(', ')} (selected ${input.course})`
    );
  }

  // 4. Academic Year check
  if (c.academicYears.includes('Any')) {
    matchedCriteria.push('Academic Year: Open to eligible years of study');
  } else if (!input.academicYear || input.academicYear === 'Not Applicable') {
    unverifiedCriteria.push(`Academic Year: Confirm enrollment in ${c.academicYears.join(' / ')}`);
  } else if (c.academicYears.includes(input.academicYear)) {
    matchedCriteria.push(`Academic Year: ${input.academicYear} matches`);
  } else {
    unmetCriteria.push(
      `Academic Year: Specified for ${c.academicYears.join(', ')} (selected ${input.academicYear})`
    );
  }

  // 5. Annual Family Income check
  if (c.maximumIncome !== null && c.maximumIncome !== undefined) {
    const income = parseIncomeUpperBound(input.incomeRange);
    if (!income) {
      unverifiedCriteria.push(
        `Family Income: Must not exceed ${formatRupees(c.maximumIncome)} per annum`
      );
    } else if (income.max <= c.maximumIncome) {
      matchedCriteria.push(
        `Family Income: ${input.incomeRange} is within the ${formatRupees(c.maximumIncome)} ceiling`
      );
    } else if (income.min <= c.maximumIncome && income.max > c.maximumIncome) {
      unverifiedCriteria.push(
        `Family Income: Selected range (${input.incomeRange}) overlaps the ${formatRupees(c.maximumIncome)} threshold; exact income certificate verification required`
      );
    } else {
      unmetCriteria.push(
        `Family Income: Exceeds maximum limit of ${formatRupees(c.maximumIncome)}/year`
      );
    }
  } else {
    matchedCriteria.push('Family Income: No fixed upper income cap specified in dataset');
  }

  // 6. Minimum Academic Marks check
  if (c.minimumMarks !== null && c.minimumMarks !== undefined) {
    const score = parseAcademicScoreBounds(input.academicScoreRange);
    if (!score) {
      unverifiedCriteria.push(
        `Academic Score: Minimum ${c.minimumMarks}% required; verify qualifying marks`
      );
    } else if (score.min >= c.minimumMarks) {
      matchedCriteria.push(
        `Academic Score: ${input.academicScoreRange} meets minimum ${c.minimumMarks}% requirement`
      );
    } else if (score.max >= c.minimumMarks && score.min < c.minimumMarks) {
      unverifiedCriteria.push(
        `Academic Score: Selected band (${input.academicScoreRange}) spans the ${c.minimumMarks}% cutoff`
      );
    } else {
      unmetCriteria.push(
        `Academic Score: Below minimum ${c.minimumMarks}% qualifying score`
      );
    }
  }

  // 7. Gender check
  if (c.genderRequirement !== 'Any') {
    if (!input.gender || input.gender === 'Prefer not to say') {
      unverifiedCriteria.push(`Gender Criterion: Restricted to ${c.genderRequirement} applicants`);
    } else if (input.gender === c.genderRequirement) {
      matchedCriteria.push(`Gender Criterion: Matches ${c.genderRequirement} eligibility`);
    } else {
      unmetCriteria.push(
        `Gender Criterion: Scheme is exclusively for ${c.genderRequirement} applicants`
      );
    }
  }

  // 8. Social Category check
  if (!c.categoryRequirement.includes('Any')) {
    if (!input.socialCategory || input.socialCategory === 'Prefer not to say') {
      unverifiedCriteria.push(
        `Social Category: Applicable to ${c.categoryRequirement.join(' / ')} category`
      );
    } else if (c.categoryRequirement.includes(input.socialCategory)) {
      matchedCriteria.push(
        `Social Category: ${input.socialCategory} is covered under ${c.categoryRequirement.join(' / ')}`
      );
    } else {
      unmetCriteria.push(
        `Social Category: Restricted to ${c.categoryRequirement.join(', ')} (selected ${input.socialCategory})`
      );
    }
  }

  // 9. Disability Status check
  if (c.disabilityRequirement !== 'Any') {
    if (!input.disabilityStatus || input.disabilityStatus === 'Prefer not to say') {
      unverifiedCriteria.push(
        `Disability Criterion: ${c.disabilityRequirement} (requires valid UDID / disability assessment)`
      );
    } else if (input.disabilityStatus === 'Benchmark Disability (40% or more)') {
      matchedCriteria.push('Disability Criterion: Benchmark disability (40%+) status matches');
    } else {
      unmetCriteria.push(
        `Disability Criterion: Requires ${c.disabilityRequirement}`
      );
    }
  }

  // 10. Other Special Conditions
  if (c.otherConditions) {
    const lowerCond = c.otherConditions.toLowerCase();
    const userConds = new Set(input.specialConditions);

    if (lowerCond.includes('orphan') || lowerCond.includes('armed forces') || lowerCond.includes('paramilitary')) {
      if (
        userConds.has('Orphan / Lost parents') ||
        userConds.has('Ward of CAPF / Assam Rifles / Armed Forces')
      ) {
        matchedCriteria.push(`Special Condition: Selected special category matches (${c.otherConditions})`);
      } else {
        unverifiedCriteria.push(`Special Condition Required: ${c.otherConditions}`);
      }
    } else if (lowerCond.includes('construction') || lowerCond.includes('labour')) {
      if (userConds.has('Registered Construction / Labour Worker Ward')) {
        matchedCriteria.push(`Special Condition: Matches registered labour welfare worker requirement`);
      } else {
        unverifiedCriteria.push(`Special Condition Required: ${c.otherConditions}`);
      }
    } else if (lowerCond.includes('farmer') || lowerCond.includes('cultivable land')) {
      if (userConds.has('Farmer / Agricultural Household')) {
        matchedCriteria.push('Special Condition: Agricultural / landholding household indicated');
      } else {
        unverifiedCriteria.push(`Special Condition Required: ${c.otherConditions}`);
      }
    } else {
      unverifiedCriteria.push(`Additional Condition to Verify: ${c.otherConditions}`);
    }
  }

  if (scheme.verificationStatus === 'Verification Required') {
    unverifiedCriteria.push(
      'Scheme record is marked "Verification Required" — confirm current cycle guidelines on the official portal'
    );
  }

  let classification: EligibilityMatchClassification;
  let score = 0;

  if (unmetCriteria.length > 0) {
    classification = 'Not Matched';
    score = Math.max(0, matchedCriteria.length * 5 - unmetCriteria.length * 25);
  } else if (unverifiedCriteria.length > 0) {
    classification = 'Possible Match – Verification Required';
    score = 60 + matchedCriteria.length * 5 - unverifiedCriteria.length * 2;
  } else {
    classification = 'Potentially Eligible';
    score = 100 + matchedCriteria.length * 5;
  }

  const whyMatched =
    classification === 'Potentially Eligible'
      ? `Your profile aligns with all ${matchedCriteria.length} checked requirements in our dataset. Confirm final eligibility and cycle availability on the official portal.`
      : classification === 'Possible Match – Verification Required'
      ? `Matches ${matchedCriteria.length} criteria, with ${unverifiedCriteria.length} condition(s) needing additional detail or official verification.`
      : `${unmetCriteria.length} mandatory condition(s) in our dataset do not align with the entered details.`;

  return {
    scheme,
    classification,
    matchedCriteria,
    unverifiedCriteria,
    unmetCriteria,
    whyMatched,
    score,
  };
}

export function runEligibilityBatch(
  schemes: SchemeRecord[],
  input: EligibilityInput
): EligibilityMatchResult[] {
  return schemes
    .map((scheme) => evaluateSchemeEligibility(scheme, input))
    .sort((a, b) => b.score - a.score);
}
