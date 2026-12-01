import { Link } from 'react-router-dom';
import { ExternalLink, Info, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          About Us
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-700">
          Scholarship &amp; Government Scheme Eligibility Checker is an
          educational and informational platform designed to help users discover
          government scholarships and welfare schemes through a simplified
          eligibility-based search process.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The platform aims to reduce the effort required to search multiple
          government portals, provide structured scheme information and guide
          users toward official application websites.
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <p className="font-medium">
            This platform is not a government website and is not affiliated with
            any government department unless officially authorized.
          </p>
        </div>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            01. Project Objectives
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>
              Simplify discovery of Central and State scholarships and welfare
              schemes using a structured rule-based eligibility matcher.
            </li>
            <li>
              Explain scheme eligibility, required documents, and application
              steps in clear student-friendly language.
            </li>
            <li>
              Direct applicants strictly to verified official portals such as
              NSP, Karnataka SSP, and myScheme.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            02. Privacy-First Approach
          </h2>
          <div className="mt-3 flex items-start gap-2.5 text-sm text-slate-600">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
            <p className="leading-relaxed">
              Eligibility checks work anonymously without registration and use
              broad ranges rather than sensitive identifiers. We never collect
              Aadhaar numbers, OTPs, bank account numbers, portal passwords, or
              uploaded certificates.
            </p>
          </div>
          <Link
            to="/privacy"
            className="mt-4 inline-block text-xs font-semibold text-teal-700 hover:underline"
          >
            Read Full Privacy Policy &amp; Controls →
          </Link>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          03. Primary Information Sources
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Scheme metadata in our curated database is cross-referenced against
          official public portals:
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            {
              name: 'National Scholarship Portal (NSP)',
              url: 'https://scholarships.gov.in/',
            },
            {
              name: 'Karnataka State Scholarship Portal (SSP)',
              url: 'https://ssp.karnataka.gov.in/',
            },
            {
              name: 'Karnataka SSP Post-Matric Portal',
              url: 'https://ssp.postmatric.karnataka.gov.in/homepage.aspx',
            },
            {
              name: 'myScheme Government of India Portal',
              url: 'https://www.myscheme.gov.in/',
            },
          ].map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>{src.name}</span>
              <ExternalLink className="h-3.5 w-3.5 text-teal-700" />
            </a>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          04. Scope &amp; Limitations
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li>
            Eligibility results are preliminary guidance based on rules stored
            in our database and never constitute a guarantee of approval or
            funding.
          </li>
          <li>
            Academic cycle open/close dates and benefit amounts are subject to
            change by respective ministries and state departments. Where dates
            are not verified, the platform explicitly states{' '}
            <em>&ldquo;Deadline not verified&rdquo;</em>.
          </li>
          <li>
            Applications must always be completed directly on the official
            government portal.
          </li>
        </ul>
      </section>
    </div>
  );
}
