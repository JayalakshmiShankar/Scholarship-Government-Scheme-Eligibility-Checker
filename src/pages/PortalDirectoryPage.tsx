import { Link } from 'react-router-dom';
import { Building2, Compass, ExternalLink, Landmark, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

const KARNATAKA_DEPARTMENTS = [
  'Social Welfare Department',
  'Tribal Welfare Department',
  'Backward Classes Welfare Department',
  'Minority Welfare Department',
  'Disability Welfare Department',
  'Labour Welfare Department',
  'Department of Collegiate Education',
  'Karnataka State Brahmin Development Board',
];

export function PortalDirectoryPage() {
  const { schemes } = useApp();

  const centralSchemes = schemes
    .filter((s) => s.governmentLevel === 'Central Government' && s.schemeType === 'Scholarship')
    .slice(0, 8);

  const karnatakaSchemes = schemes
    .filter((s) => s.governmentLevel === 'Karnataka Government')
    .slice(0, 8);

  return (
    <div className="space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Official Scholarship &amp; Government Portal Directory
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Verified official government websites organized into Central
          Government, Karnataka State Government, and National Scheme Discovery
          portals. Always submit applications exclusively on official{' '}
          <span className="font-mono text-xs">.gov.in</span> domains.
        </p>
      </div>

      {/* Section A: Central Government Scholarship Portals */}
      <section aria-labelledby="central-portals-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-[#0F2440]" />
          <h2
            id="central-portals-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            A. Central Government Scholarship Portals
          </h2>
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-start">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Central Government · Ministry of Electronics &amp; IT / Education
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                National Scholarship Portal (NSP)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Official portal for scholarship schemes offered through
                participating central government ministries, departments and
                other scheme providers.
              </p>
              <p className="mt-2 font-mono text-xs text-slate-500">
                Official URL: https://scholarships.gov.in/ · Last verified:
                2026-10-15
              </p>
            </div>
            <a
              href="https://scholarships.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F2440] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#19365E] whitespace-nowrap shrink-0"
            >
              <span>Visit Official Website</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-800">
              Example Schemes Listed on NSP (Verify current academic cycle
              availability directly on NSP):
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {centralSchemes.map((s) => (
                <Link
                  key={s.id}
                  to={`/guidance/${s.slug}`}
                  className="rounded-lg border border-slate-200 p-3 text-xs transition-colors hover:border-teal-600/50 hover:bg-slate-50"
                >
                  <p className="font-semibold text-slate-900">{s.schemeName}</p>
                  <p className="mt-0.5 text-slate-500">{s.department}</p>
                </Link>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* Section B: Karnataka State Government Scholarship Portals */}
      <section aria-labelledby="karnataka-portals-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-5 w-5 text-teal-700" />
          <h2
            id="karnataka-portals-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            B. Karnataka State Government Scholarship Portals
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Karnataka Government · Centre for e-Governance
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                Karnataka State Scholarship Portal (SSP)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Unified Karnataka state portal connecting Pre-Matric and
                Post-Matric educational assistance across state welfare
                departments.
              </p>
              <p className="mt-3 font-mono text-xs text-slate-500">
                Official URL: https://ssp.karnataka.gov.in/ · Last verified:
                2026-10-15
              </p>
            </div>
            <div className="mt-5">
              <a
                href="https://ssp.karnataka.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Karnataka Government · Post-Matric Welfare Portal
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                Karnataka SSP Post-Matric Portal
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Dedicated application portal for Karnataka Post-Matric
                scholarships, Vidyasiri, and department fee reimbursements.
              </p>
              <p className="mt-3 break-all font-mono text-xs text-slate-500">
                Official URL: https://ssp.postmatric.karnataka.gov.in/homepage.aspx ·
                Last verified: 2026-10-15
              </p>
            </div>
            <div className="mt-5">
              <a
                href="https://ssp.postmatric.karnataka.gov.in/homepage.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-bold text-slate-900">
            Participating Karnataka Departments &amp; Documented Schemes
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Each department enforces distinct category, domicile, and income
            rules. Confirm your eligibility before applying.
          </p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {KARNATAKA_DEPARTMENTS.map((dept) => (
              <div
                key={dept}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800"
              >
                {dept}
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {karnatakaSchemes.map((s) => (
              <Link
                key={s.id}
                to={`/guidance/${s.slug}`}
                className="rounded-lg border border-slate-200 p-3 text-xs transition-colors hover:border-teal-600/50 hover:bg-slate-50"
              >
                <p className="font-semibold text-slate-900">{s.schemeName}</p>
                <p className="mt-0.5 text-slate-500">{s.department}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Government Scheme Discovery Portal */}
      <section aria-labelledby="myscheme-portal-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-teal-700" />
          <h2
            id="myscheme-portal-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            C. Government Scheme Discovery Portal
          </h2>
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Government of India · National e-Governance Division (NeGD)
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                myScheme Portal
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                A Government of India scheme discovery platform that helps
                citizens discover government schemes from central and state
                governments based on eligibility.
              </p>
              <p className="mt-2 font-mono text-xs text-slate-500">
                Official URL: https://www.myscheme.gov.in/ · Last verified:
                2026-10-15
              </p>
            </div>
            <a
              href="https://www.myscheme.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <span>Visit Official Website</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </article>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
          <div className="flex items-start gap-2.5">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <p>
              Additional verified citizen service portals linked in our dataset
              include{' '}
              <a
                href="https://sevasindhu.karnataka.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal-700 hover:underline"
              >
                Seva Sindhu Karnataka
              </a>
              ,{' '}
              <a
                href="https://www.skillindiadigital.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal-700 hover:underline"
              >
                Skill India Digital Hub
              </a>
              , and{' '}
              <a
                href="https://www.jansamarth.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal-700 hover:underline"
              >
                JanSamarth National Portal
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
