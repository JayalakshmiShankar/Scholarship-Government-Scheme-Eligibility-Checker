import { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeCard } from '../components/SchemeCard';
import { EDUCATION_LEVELS } from '../lib/eligibilityEngine';

interface DiscoveryPageProps {
  presetMode: 'all' | 'scholarships' | 'welfare' | 'central' | 'karnataka';
}

export function DiscoveryPage({ presetMode }: DiscoveryPageProps) {
  const { schemes, categories, savedSchemes, loadingPublic, publicError } =
    useApp();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedGovLevel, setSelectedGovLevel] = useState(
    presetMode === 'central'
      ? 'Central Government'
      : presetMode === 'karnataka'
      ? 'Karnataka Government'
      : 'All'
  );
  const [selectedType, setSelectedType] = useState(
    presetMode === 'scholarships'
      ? 'Scholarship'
      : presetMode === 'welfare'
      ? 'Welfare Scheme'
      : 'All'
  );
  const [selectedEducation, setSelectedEducation] = useState('All');
  const [selectedBenefitType, setSelectedBenefitType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [eligibilityFocus, setEligibilityFocus] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const pageMeta = {
    all: {
      title: 'Government Schemes & Welfare Discovery',
      subtitle:
        'Browse Central and State welfare schemes alongside educational assistance across 10+ categories.',
    },
    scholarships: {
      title: 'Scholarships Discovery',
      subtitle:
        'Central NSP and Karnataka SSP scholarships for school, diploma, undergraduate, postgraduate, and technical students.',
    },
    welfare: {
      title: 'Government Welfare Schemes',
      subtitle:
        'Discover verified Central and State schemes for employment, skill development, health, housing, agriculture, and entrepreneurship.',
    },
    central: {
      title: 'Central Government Schemes & Scholarships',
      subtitle:
        'Schemes administered by Central Government ministries, AICTE, UGC, and national portals such as NSP and myScheme.',
    },
    karnataka: {
      title: 'Karnataka State Government Schemes & Scholarships',
      subtitle:
        'Scholarships and welfare programs administered by Karnataka departments through SSP, SSP Post-Matric, and Seva Sindhu.',
    },
  }[presetMode];

  const savedSet = useMemo(
    () => new Set(savedSchemes.map((s) => s.schemeId)),
    [savedSchemes]
  );

  const today = new Date().toISOString().slice(0, 10);

  const filteredSchemes = useMemo(() => {
    return schemes.filter((s) => {
      // Preset constraints
      if (presetMode === 'scholarships' && s.schemeType !== 'Scholarship') {
        return false;
      }
      if (presetMode === 'central' && s.governmentLevel !== 'Central Government') {
        return false;
      }
      if (presetMode === 'karnataka' && s.governmentLevel !== 'Karnataka Government') {
        return false;
      }

      // User filter constraints
      if (selectedGovLevel !== 'All') {
        if (selectedGovLevel === 'State Government') {
          if (s.governmentLevel === 'Central Government') return false;
        } else if (s.governmentLevel !== selectedGovLevel) {
          return false;
        }
      }
      if (selectedType !== 'All' && s.schemeType !== selectedType) {
        return false;
      }
      if (selectedCategory !== 'All' && s.categoryName !== selectedCategory) {
        return false;
      }
      if (selectedBenefitType !== 'All' && s.benefitType !== selectedBenefitType) {
        return false;
      }
      if (selectedStatus !== 'All') {
        if (selectedStatus === 'Deadline Approaching') {
          if (!s.applicationDeadline || s.applicationDeadline < today) {
            return false;
          }
        } else if (s.applicationStatus !== selectedStatus) {
          return false;
        }
      }
      if (savedOnly && !savedSet.has(s.id)) {
        return false;
      }

      const crit = s.criteria?.[0];
      if (selectedEducation !== 'All' && crit) {
        if (
          !crit.educationLevels.includes('Any') &&
          !crit.educationLevels.includes(selectedEducation)
        ) {
          return false;
        }
      }

      if (eligibilityFocus !== 'All' && crit) {
        if (eligibilityFocus === 'Income-based' && !crit.maximumIncome) {
          return false;
        }
        if (eligibilityFocus === 'Merit-based' && !crit.minimumMarks) {
          return false;
        }
        if (
          eligibilityFocus === 'Girl students' &&
          crit.genderRequirement !== 'Female'
        ) {
          return false;
        }
        if (
          eligibilityFocus === 'Disability-related' &&
          crit.disabilityRequirement === 'Any'
        ) {
          return false;
        }
      }

      if (query.trim()) {
        const q = query.toLowerCase();
        const haystack = [
          s.schemeName,
          s.department,
          s.categoryName,
          s.state,
          s.schemeDescription,
          s.benefitDescription,
          s.sourceName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    schemes,
    presetMode,
    selectedGovLevel,
    selectedType,
    selectedCategory,
    selectedBenefitType,
    selectedStatus,
    selectedEducation,
    eligibilityFocus,
    savedOnly,
    savedSet,
    query,
    today,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedGovLevel(
      presetMode === 'central'
        ? 'Central Government'
        : presetMode === 'karnataka'
        ? 'Karnataka Government'
        : 'All'
    );
    setSelectedType(
      presetMode === 'scholarships'
        ? 'Scholarship'
        : presetMode === 'welfare'
        ? 'Welfare Scheme'
        : 'All'
    );
    setSelectedEducation('All');
    setSelectedBenefitType('All');
    setSelectedStatus('All');
    setEligibilityFocus('All');
    setSavedOnly(false);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          {pageMeta.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          {pageMeta.subtitle}
        </p>
      </div>

      {/* Search & Filter Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by scheme name, department, state, or keyword..."
              aria-label="Search schemes"
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.categoryName}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
          </div>

          {presetMode !== 'central' && presetMode !== 'karnataka' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Government Level
              </label>
              <select
                value={selectedGovLevel}
                onChange={(e) => setSelectedGovLevel(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
              >
                <option value="All">All Governments</option>
                <option value="Central Government">Central Government</option>
                <option value="State Government">All State Governments</option>
                <option value="Karnataka Government">Karnataka Government</option>
              </select>
            </div>
          )}

          {presetMode !== 'scholarships' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Scheme Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
              >
                <option value="All">Scholarships &amp; Welfare</option>
                <option value="Scholarship">Scholarship</option>
                <option value="Welfare Scheme">Welfare Scheme</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Education Level
            </label>
            <select
              value={selectedEducation}
              onChange={(e) => setSelectedEducation(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
            >
              <option value="All">All Education Levels</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Eligibility Focus
            </label>
            <select
              value={eligibilityFocus}
              onChange={(e) => setEligibilityFocus(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
            >
              <option value="All">All Eligibility Types</option>
              <option value="Income-based">Income-based</option>
              <option value="Merit-based">Merit-based</option>
              <option value="Girl students">Girl students / Women</option>
              <option value="Disability-related">Disability-related</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Benefit Type
            </label>
            <select
              value={selectedBenefitType}
              onChange={(e) => setSelectedBenefitType(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
            >
              <option value="All">All Benefit Types</option>
              <option value="Cash / Stipend">Cash / Stipend</option>
              <option value="Fee Reimbursement">Fee Reimbursement</option>
              <option value="Financial Assistance">Financial Assistance</option>
              <option value="Training / Certification">Training / Certification</option>
              <option value="Subsidy / Loan">Subsidy / Loan</option>
              <option value="Health / Insurance">Health / Insurance</option>
              <option value="Housing Support">Housing Support</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Application Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
              <option value="Application status not verified">
                Application status not verified
              </option>
              <option value="Deadline Approaching">Deadline Approaching</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
              <span>Saved schemes only</span>
            </label>
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Filter className="h-3.5 w-3.5" />
          <span className="tabular-nums">
            Showing {filteredSchemes.length} of {schemes.length} scheme(s)
          </span>
        </span>
      </div>

      {/* Results Grid */}
      {publicError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {publicError}
        </div>
      ) : loadingPublic ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : filteredSchemes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No schemes match the current filters
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing one or more filters or broadening your search keyword.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-medium text-white"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredSchemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
