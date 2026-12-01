import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SchemeRecord } from '../types/scheme';
import { EDUCATION_LEVELS } from '../lib/eligibilityEngine';

interface SchemeFormState {
  schemeName: string;
  schemeDescription: string;
  schemeType: string;
  governmentLevel: string;
  state: string;
  department: string;
  categoryName: string;
  benefitDescription: string;
  benefitAmount: string;
  benefitType: string;
  applicationStartDate: string;
  applicationDeadline: string;
  applicationStatus: string;
  officialApplicationUrl: string;
  officialInformationUrl: string;
  sourceName: string;
  lastVerifiedDate: string;
  verificationStatus: string;
  isFeatured: boolean;
  requiredDocumentsText: string;
  applicationProcessText: string;
  stateRequirement: string;
  educationLevels: string[];
  minimumMarks: string;
  maximumIncome: string;
  categoryRequirementText: string;
  genderRequirement: string;
  disabilityRequirement: string;
  otherConditions: string;
}

function emptyFormState(defaultCat: string): SchemeFormState {
  return {
    schemeName: '',
    schemeDescription: '',
    schemeType: 'Scholarship',
    governmentLevel: 'Central Government',
    state: 'All India',
    department: '',
    categoryName: defaultCat || 'Education and Scholarships',
    benefitDescription: '',
    benefitAmount: '',
    benefitType: 'Cash / Stipend',
    applicationStartDate: '',
    applicationDeadline: '',
    applicationStatus: 'Application status not verified',
    officialApplicationUrl: 'https://scholarships.gov.in/',
    officialInformationUrl: 'https://scholarships.gov.in/',
    sourceName: 'National Scholarship Portal (NSP)',
    lastVerifiedDate: new Date().toISOString().slice(0, 10),
    verificationStatus: 'Verified',
    isFeatured: false,
    requiredDocumentsText: '',
    applicationProcessText: '',
    stateRequirement: 'All India',
    educationLevels: ['Undergraduate'],
    minimumMarks: '',
    maximumIncome: '',
    categoryRequirementText: 'Any',
    genderRequirement: 'Any',
    disabilityRequirement: 'Any',
    otherConditions: '',
  };
}

function schemeToForm(s: SchemeRecord): SchemeFormState {
  const c = s.criteria?.[0];
  return {
    schemeName: s.schemeName,
    schemeDescription: s.schemeDescription,
    schemeType: s.schemeType,
    governmentLevel: s.governmentLevel,
    state: s.state,
    department: s.department,
    categoryName: s.categoryName,
    benefitDescription: s.benefitDescription,
    benefitAmount: s.benefitAmount || '',
    benefitType: s.benefitType,
    applicationStartDate: s.applicationStartDate || '',
    applicationDeadline: s.applicationDeadline || '',
    applicationStatus: s.applicationStatus,
    officialApplicationUrl: s.officialApplicationUrl,
    officialInformationUrl: s.officialInformationUrl,
    sourceName: s.sourceName,
    lastVerifiedDate: s.lastVerifiedDate,
    verificationStatus: s.verificationStatus,
    isFeatured: s.isFeatured,
    requiredDocumentsText: (s.requiredDocuments || []).join('\n'),
    applicationProcessText: (s.applicationProcess || []).join('\n'),
    stateRequirement: c?.stateRequirement || s.state,
    educationLevels: c?.educationLevels || ['Any'],
    minimumMarks: c?.minimumMarks !== null && c?.minimumMarks !== undefined ? String(c.minimumMarks) : '',
    maximumIncome: c?.maximumIncome !== null && c?.maximumIncome !== undefined ? String(c.maximumIncome) : '',
    categoryRequirementText: (c?.categoryRequirement || ['Any']).join(', '),
    genderRequirement: c?.genderRequirement || 'Any',
    disabilityRequirement: c?.disabilityRequirement || 'Any',
    otherConditions: c?.otherConditions || '',
  };
}

export function AdminPage() {
  const {
    dbUser,
    schemes,
    categories,
    stats,
    getToken,
    refreshPublicData,
    showToast,
  } = useApp();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<SchemeFormState>(() =>
    emptyFormState(categories[0]?.categoryName || 'Education and Scholarships')
  );
  const [saving, setSaving] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  if (!dbUser || dbUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-700" />
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
          Administrator Access Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Scheme database management is restricted strictly to authorized
          administrators. Sign in with an administrator account to manage
          schemes.
        </p>
        <Link
          to="/auth"
          className="mt-5 inline-flex min-h-[42px] items-center rounded-lg bg-[#0F2440] px-5 text-xs font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyFormState(categories[0]?.categoryName || 'Education and Scholarships'));
    setShowModal(true);
  };

  const openEdit = (s: SchemeRecord) => {
    setEditingId(s.id);
    setForm(schemeToForm(s));
    setShowModal(true);
  };

  const toggleEduLevel = (lvl: string) => {
    setForm((prev) => {
      const exists = prev.educationLevels.includes(lvl);
      const next = exists
        ? prev.educationLevels.filter((x) => x !== lvl)
        : [...prev.educationLevels, lvl];
      return { ...prev, educationLevels: next.length ? next : ['Any'] };
    });
  };

  const handleSaveScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expired');

      const payload = {
        schemeName: form.schemeName,
        schemeDescription: form.schemeDescription,
        schemeType: form.schemeType,
        governmentLevel: form.governmentLevel,
        state: form.state,
        department: form.department,
        categoryName: form.categoryName,
        benefitDescription: form.benefitDescription,
        benefitAmount: form.benefitAmount || null,
        benefitType: form.benefitType,
        applicationStartDate: form.applicationStartDate || null,
        applicationDeadline: form.applicationDeadline || null,
        applicationStatus: form.applicationStatus,
        officialApplicationUrl: form.officialApplicationUrl,
        officialInformationUrl: form.officialInformationUrl,
        sourceName: form.sourceName,
        lastVerifiedDate: form.lastVerifiedDate,
        verificationStatus: form.verificationStatus,
        isFeatured: form.isFeatured,
        requiredDocuments: form.requiredDocumentsText
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
        applicationProcess: form.applicationProcessText
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
        criteria: {
          stateRequirement: form.stateRequirement,
          educationLevels: form.educationLevels,
          courses: ['Any'],
          academicYears: ['Any'],
          minimumMarks: form.minimumMarks ? Number(form.minimumMarks) : null,
          maximumIncome: form.maximumIncome ? Number(form.maximumIncome) : null,
          minimumIncome: null,
          categoryRequirement: form.categoryRequirementText
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          genderRequirement: form.genderRequirement,
          disabilityRequirement: form.disabilityRequirement,
          otherConditions: form.otherConditions || null,
          mandatoryOrOptional: 'Mandatory',
        },
      };

      const url = editingId
        ? `/api/admin/schemes/${editingId}`
        : '/api/admin/schemes';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save scheme');
      }

      await refreshPublicData();
      setShowModal(false);
      showToast(
        'success',
        editingId ? 'Scheme record updated.' : 'New scheme added to database.'
      );
    } catch (error: any) {
      showToast('error', error.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkVerified = async (s: SchemeRecord) => {
    try {
      const token = await getToken();
      if (!token) return;
      const today = new Date().toISOString().slice(0, 10);
      const res = await fetch(`/api/admin/schemes/${s.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...s,
          verificationStatus: 'Verified',
          lastVerifiedDate: today,
          criteria: s.criteria?.[0],
        }),
      });
      if (!res.ok) throw new Error('Failed to verify scheme');
      await refreshPublicData();
      showToast('success', `Marked "${s.schemeName}" as verified (${today}).`);
    } catch (error: any) {
      showToast('error', error.message);
    }
  };

  const handleDeleteScheme = async (id: number, name: string) => {
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`/api/admin/schemes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete scheme');
      await refreshPublicData();
      showToast('info', `Deleted "${name}".`);
    } catch (error: any) {
      showToast('error', error.message);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          categoryName: newCatName,
          description: newCatDesc,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to add category');
      }
      setNewCatName('');
      setNewCatDesc('');
      await refreshPublicData();
      showToast('success', 'Category added.');
    } catch (error: any) {
      showToast('error', error.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-teal-700">
            Admin Control Panel · {dbUser.email}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Scheme Database Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Scheme</span>
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Schemes</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats?.totalSchemes ?? schemes.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Verified Schemes</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {stats?.verifiedSchemes ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Categories</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {categories.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Verified Deadlines</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {stats?.upcomingDeadlinesCount ?? 0}
          </p>
        </div>
      </div>

      {/* Schemes Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-semibold">Scheme Name</th>
                <th className="px-4 py-3 font-semibold">Level / Type</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Deadline</th>
                <th className="px-4 py-3 font-semibold">Verification</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schemes.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="max-w-xs px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.schemeName}</p>
                    <p className="truncate text-slate-500">{s.department}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {s.governmentLevel} · {s.schemeType}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {s.applicationStatus}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700 tabular-nums">
                    {s.applicationDeadline || 'Not verified'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        s.verificationStatus === 'Verified'
                          ? 'font-medium text-emerald-700'
                          : 'font-medium text-amber-700'
                      }
                    >
                      {s.verificationStatus}
                    </span>
                    <span className="block font-mono text-[11px] text-slate-400 tabular-nums">
                      {s.lastVerifiedDate}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {s.verificationStatus !== 'Verified' && (
                        <button
                          type="button"
                          title="Mark Verified"
                          onClick={() => handleMarkVerified(s)}
                          className="rounded border border-emerald-200 px-2 py-1 text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Edit Scheme"
                        onClick={() => openEdit(s)}
                        className="rounded border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Scheme"
                        onClick={() => handleDeleteScheme(s.id, s.schemeName)}
                        className="rounded border border-rose-200 px-2 py-1 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Manage Categories */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Manage Scheme Categories
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-lg border border-slate-200 p-3 text-xs"
            >
              <p className="font-semibold text-slate-900">{cat.categoryName}</p>
              <p className="mt-1 text-slate-500">{cat.description}</p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddCategory}
          className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row"
        >
          <input
            type="text"
            required
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name"
            className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs sm:w-56"
          />
          <input
            type="text"
            required
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short description"
            className="min-h-[40px] flex-1 rounded-lg border border-slate-300 px-3 text-xs"
          />
          <button
            type="submit"
            className="min-h-[40px] rounded-lg bg-[#0F2440] px-4 text-xs font-semibold text-white"
          >
            Add Category
          </button>
        </form>
      </section>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {editingId ? 'Edit Scheme Record' : 'Add New Scheme Record'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveScheme} className="mt-5 space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700">
                    Scheme Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.schemeName}
                    onChange={(e) =>
                      setForm({ ...form, schemeName: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Scheme Type
                  </label>
                  <select
                    value={form.schemeType}
                    onChange={(e) =>
                      setForm({ ...form, schemeType: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  >
                    <option value="Scholarship">Scholarship</option>
                    <option value="Welfare Scheme">Welfare Scheme</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Government Level
                  </label>
                  <select
                    value={form.governmentLevel}
                    onChange={(e) =>
                      setForm({ ...form, governmentLevel: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  >
                    <option value="Central Government">
                      Central Government
                    </option>
                    <option value="Karnataka Government">
                      Karnataka Government
                    </option>
                    <option value="Other State Government">
                      Other State Government
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.categoryName}
                    onChange={(e) =>
                      setForm({ ...form, categoryName: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.categoryName}>
                        {c.categoryName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700">
                    Scheme Description *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={form.schemeDescription}
                    onChange={(e) =>
                      setForm({ ...form, schemeDescription: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700">
                    Benefit Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.benefitDescription}
                    onChange={(e) =>
                      setForm({ ...form, benefitDescription: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Benefit Amount (Leave blank if unverified)
                  </label>
                  <input
                    type="text"
                    value={form.benefitAmount}
                    onChange={(e) =>
                      setForm({ ...form, benefitAmount: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Application Status
                  </label>
                  <select
                    value={form.applicationStatus}
                    onChange={(e) =>
                      setForm({ ...form, applicationStatus: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                    <option value="Application status not verified">
                      Application status not verified
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Verified Deadline (YYYY-MM-DD, optional)
                  </label>
                  <input
                    type="date"
                    value={form.applicationDeadline}
                    onChange={(e) =>
                      setForm({ ...form, applicationDeadline: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Verification Status
                  </label>
                  <select
                    value={form.verificationStatus}
                    onChange={(e) =>
                      setForm({ ...form, verificationStatus: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Verification Required">
                      Verification Required
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Official Application URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={form.officialApplicationUrl}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        officialApplicationUrl: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Official Information URL
                  </label>
                  <input
                    type="url"
                    value={form.officialInformationUrl}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        officialInformationUrl: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Source Name
                  </label>
                  <input
                    type="text"
                    value={form.sourceName}
                    onChange={(e) =>
                      setForm({ ...form, sourceName: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Last Verified Date
                  </label>
                  <input
                    type="date"
                    value={form.lastVerifiedDate}
                    onChange={(e) =>
                      setForm({ ...form, lastVerifiedDate: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="font-semibold text-slate-900">
                  Eligibility Criteria Rules
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-semibold text-slate-700">
                      State Requirement
                    </label>
                    <input
                      type="text"
                      value={form.stateRequirement}
                      onChange={(e) =>
                        setForm({ ...form, stateRequirement: e.target.value })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700">
                      Max Annual Income (INR)
                    </label>
                    <input
                      type="number"
                      value={form.maximumIncome}
                      onChange={(e) =>
                        setForm({ ...form, maximumIncome: e.target.value })
                      }
                      placeholder="e.g., 250000"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700">
                      Minimum Marks (%)
                    </label>
                    <input
                      type="number"
                      value={form.minimumMarks}
                      onChange={(e) =>
                        setForm({ ...form, minimumMarks: e.target.value })
                      }
                      placeholder="e.g., 50"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700">
                      Category (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.categoryRequirementText}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          categoryRequirementText: e.target.value,
                        })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700">
                      Gender Requirement
                    </label>
                    <select
                      value={form.genderRequirement}
                      onChange={(e) =>
                        setForm({ ...form, genderRequirement: e.target.value })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    >
                      <option value="Any">Any</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700">
                      Disability Requirement
                    </label>
                    <select
                      value={form.disabilityRequirement}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          disabilityRequirement: e.target.value,
                        })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3"
                    >
                      <option value="Any">Any</option>
                      <option value="40% or more benchmark disability">
                        40% or more benchmark disability
                      </option>
                    </select>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="font-semibold text-slate-700">
                    Education Levels
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {['Any', ...EDUCATION_LEVELS].map((lvl) => (
                      <label
                        key={lvl}
                        className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1"
                      >
                        <input
                          type="checkbox"
                          checked={form.educationLevels.includes(lvl)}
                          onChange={() => toggleEduLevel(lvl)}
                        />
                        <span>{lvl}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] rounded-lg bg-[#0F2440] px-5 font-semibold text-white disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Scheme'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
