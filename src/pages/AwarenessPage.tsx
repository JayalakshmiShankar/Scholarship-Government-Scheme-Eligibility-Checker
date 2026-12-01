import { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';

const AWARENESS_TOPICS = [
  {
    id: 'how-scholarships-work',
    title: 'How Government Scholarships Work',
    summary:
      'Understanding eligibility screening, institutional verification, and Direct Benefit Transfer (DBT).',
    content:
      'Government scholarships are funded by Central Ministries or State Welfare Departments to reduce education costs. After you apply on an official portal (such as NSP or Karnataka SSP), your school or college nodal officer verifies your enrollment and documents, followed by state/department scrutiny and direct bank transfer (DBT) to an Aadhaar-seeded bank account.',
  },
  {
    id: 'central-vs-state',
    title: 'Difference Between Central and State Scholarships',
    summary:
      'Comparing National Scholarship Portal (NSP) schemes with State portals like Karnataka SSP.',
    content:
      'Central Government scholarships are open nationwide (or to specific regional clusters like Ishan Uday for North Eastern states) and are hosted primarily on scholarships.gov.in. State Government scholarships—such as Karnataka Post-Matric and Vidyasiri on ssp.karnataka.gov.in—require domicile in that specific state and are managed by state welfare departments. Many students cannot hold two full maintenance scholarships simultaneously; always check double-benefit rules.',
  },
  {
    id: 'identify-official-portals',
    title: 'How to Identify Official Scholarship Portals',
    summary:
      'Verifying authentic .gov.in and .nic.in domains before entering any information.',
    content:
      'Genuine Indian government portals end in .gov.in or .nic.in (or officially notified domains like aicte-india.org or ugc.gov.in). Always check the browser address bar for HTTPS and exact spelling—for example, https://scholarships.gov.in/ for NSP and https://ssp.karnataka.gov.in/ for Karnataka SSP.',
  },
  {
    id: 'avoid-scholarship-fraud',
    title: 'How to Avoid Scholarship Fraud',
    summary:
      'Red flags of fake scholarship SMS messages, fee demands, and credential phishing.',
    content:
      'Official government scholarships NEVER charge a processing fee, NEVER ask for your bank PIN or OTP over phone calls, and NEVER request your NSP or SSP login password on third-party sites. Ignore WhatsApp forwards or private websites promising "guaranteed scholarship approval."',
  },
  {
    id: 'common-application-mistakes',
    title: 'Common Scholarship Application Mistakes',
    summary:
      'Avoiding mismatches in bank seeding, income certificate validity, and college codes.',
    content:
      'Frequent causes of rejection include mismatched student names across marks cards and bank records, expired income certificates, selecting the wrong academic year or course type, forgetting to complete institutional e-attestation, and missing renewal applications in subsequent years.',
  },
  {
    id: 'prepare-documents',
    title: 'How to Prepare Scholarship Documents',
    summary:
      'Standard certificates to organize before the official portal opens.',
    content:
      'Keep clear, legible copies of your previous qualifying mark sheets, bonafide/admission letter, valid annual family income certificate (with RD number in Karnataka), caste/disability certificate where applicable, and an active bank account seeded with Aadhaar via NPCI.',
  },
  {
    id: 'income-eligibility',
    title: 'Understanding Income Eligibility',
    summary:
      'How annual family income ceilings and income slabs work across departments.',
    content:
      'Means-tested scholarships define a maximum annual parental/family income ceiling (commonly ₹2.5 lakh, ₹4.5 lakh, ₹6 lakh, or ₹8 lakh depending on the scheme). You must hold a valid Income Certificate issued by a Tahsildar or competent revenue authority—not a self-estimated figure.',
  },
  {
    id: 'merit-based-scholarships',
    title: 'Understanding Merit-Based Scholarships',
    summary:
      'How percentage cutoffs, board percentiles, and renewal marks work.',
    content:
      'Merit scholarships (such as PM-USP Central Sector Scheme) look at qualifying board percentiles (e.g., top 20th percentile in Class 12) or minimum percentage cutoffs (50%, 60%, or 75%). Most merit schemes also require minimum marks and attendance (often 50%+ and 75% attendance) for annual renewal.',
  },
  {
    id: 'category-eligibility',
    title: 'Understanding Category-Specific Eligibility',
    summary:
      'SC, ST, OBC, Minority, EWS, and Disability-specific scheme rules.',
    content:
      'Many welfare departments operate dedicated schemes for SC, ST, OBC (Cat-1, 2A, 3A, 3B in Karnataka), Minority communities, EWS, or students with 40%+ benchmark disability (UDID). Category certificates must match the state/central format required by that portal.',
  },
  {
    id: 'check-deadlines',
    title: 'How to Check Application Deadlines',
    summary:
      'Tracking fresh and renewal schedules on NSP and State portals.',
    content:
      'Scholarship windows usually open between July and November each academic year, and departments frequently issue extension notices. Always verify both the student submission deadline and the separate institutional verification deadline on the official portal notice board.',
  },
  {
    id: 'portal-unavailable',
    title: 'What to Do If a Scholarship Portal Is Unavailable',
    summary:
      'Handling peak-traffic slowdowns and scheduled maintenance safely.',
    content:
      'Official portals often experience heavy traffic near closing dates. Apply early in the cycle, try accessing during off-peak morning hours, clear browser cache, avoid submitting multiple duplicate registrations, and contact your college scholarship nodal officer or the official portal helpdesk if an error persists.',
  },
  {
    id: 'verify-information',
    title: 'How to Verify Scholarship Information',
    summary:
      'Cross-checking scheme guidelines before relying on third-party summaries.',
    content:
      'Always read the official PDF scheme guidelines published on scholarships.gov.in, ssp.karnataka.gov.in, myscheme.gov.in, or the administering ministry website. Third-party discovery tools like this platform provide preliminary guidance only.',
  },
];

export function AwarenessPage() {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>('how-scholarships-work');

  const filtered = AWARENESS_TOPICS.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.summary.toLowerCase().includes(search.toLowerCase()) ||
      t.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Student Awareness &amp; Frequently Asked Questions
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Plain-language guides to help students and families understand how
          official scholarships operate, avoid fraud, and verify requirements.
          These guides are informational and do not replace official ministry
          notifications.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search awareness guides & FAQs..."
          aria-label="Search awareness topics"
          className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((topic, index) => {
          const isOpen = openId === topic.id;
          return (
            <article
              key={topic.id}
              className="rounded-xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : topic.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div>
                  <span className="font-mono text-xs text-teal-700">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <h2 className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{topic.summary}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-700">
                  {topic.content}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
