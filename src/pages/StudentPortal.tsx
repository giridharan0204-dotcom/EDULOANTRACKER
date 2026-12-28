import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Calculator,
  FilePlus2,
  FileText,
  Home,
  LayoutDashboard,
  Landmark,
  Loader2,
  LogOut,
  Menu,
  Scale,
  Search,
  X,
} from 'lucide-react';
import {
  LoanStatus,
  type LoanApplication,
  type UserProfile,
} from '../types';
import {
  formatCompactCurrency,
  formatCurrency,
  formatTimestamp,
} from '../lib/validation';
import { subscribeToStudentApplications } from '../services/firestoreService';
import { getFriendlyErrorMessage } from '../firebase/config';
import { EduFinLogo } from '../components/EduFinLogo';
import { EligibilityLabel, StatusBadge } from '../components/StatusBadge';
import { LoanApplicationForm } from '../components/LoanApplicationForm';
import { EligibilityEstimator } from '../components/EligibilityEstimator';
import { EmiCalculator } from '../components/EmiCalculator';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';

type StudentTab = 'overview' | 'apply' | 'track' | 'eligibility' | 'emi';

interface StudentPortalProps {
  user: User;
  profile: UserProfile;
  isOfficer: boolean;
  onGoHome: () => void;
  onSwitchToOfficer: () => void;
  onRequestLogout: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  user,
  profile,
  isOfficer,
  onGoHome,
  onSwitchToOfficer,
  onRequestLogout,
  onNotify,
}) => {
  const [tab, setTab] = useState<StudentTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LoanStatus>('All');
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [formPrefill, setFormPrefill] = useState<{
    familyIncome?: string;
    loanAmount?: string;
    courseDuration?: string;
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    const unsubscribe = subscribeToStudentApplications(
      user.uid,
      (items) => {
        setApplications(items);
        setLoading(false);
        setSelectedApp((prev) =>
          prev ? items.find((item) => item.applicationId === prev.applicationId) || prev : null
        );
      },
      (err) => {
        setLoadError(getFriendlyErrorMessage(err));
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user.uid]);

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter(
      (a) => a.status === LoanStatus.PENDING || a.status === LoanStatus.UNDER_REVIEW
    ).length;
    const approved = applications.filter((a) => a.status === LoanStatus.APPROVED).length;
    const totalRequested = applications.reduce((sum, a) => sum + (a.loanAmount || 0), 0);
    return { total, pending, approved, totalRequested };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.applicationId.toLowerCase().includes(q) ||
        app.college.toLowerCase().includes(q) ||
        app.course.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchTerm, statusFilter]);

  const navItems: Array<{ id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'apply', label: 'Apply for Loan', icon: FilePlus2 },
    { id: 'track', label: 'Track Applications', icon: FileText },
    { id: 'eligibility', label: 'Eligibility Estimator', icon: Scale },
    { id: 'emi', label: 'EMI Calculator', icon: Calculator },
  ];

  const handleSelectTab = (next: StudentTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy-900 text-white flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded"
          >
            <EduFinLogo variant="light" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-navy-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Student Portal navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Student Portal
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {isOfficer && (
            <div className="pt-5 mt-5 border-t border-navy-800">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Authorized Switch
              </p>
              <button
                type="button"
                onClick={onSwitchToOfficer}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-teal-300 hover:bg-navy-800 transition-colors whitespace-nowrap"
              >
                <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bank Officer Portal</span>
              </button>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-navy-800 space-y-2 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={onRequestLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 truncate">
                Student Portal /{' '}
                <span className="text-navy-900 font-semibold">
                  {navItems.find((i) => i.id === tab)?.label}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs font-semibold text-navy-900 truncate max-w-[180px]">
                {profile.name}
              </p>
              <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                {profile.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab('apply')}
              className="px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Apply Now
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loadError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {loadError}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-navy-900">
                    Welcome back, {profile.name.split(' ')[0]}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Track your education loan applications, read bank officer remarks, and plan repayments.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectTab('eligibility')}
                    className="px-4 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Check Eligibility
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('apply')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap"
                  >
                    Apply for Loan
                  </button>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Total Applications</p>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-navy-900">
                    {loading ? '—' : stats.total}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Pending Review</p>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-amber-700">
                    {loading ? '—' : stats.pending}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Approved</p>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700">
                    {loading ? '—' : stats.approved}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Total Requested</p>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-navy-900">
                    {loading ? '—' : formatCompactCurrency(stats.totalRequested)}
                  </p>
                </div>
              </div>

              {/* Recent Applications Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-navy-900">Your Recent Applications</h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('track')}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
                  >
                    Track All
                  </button>
                </div>

                {loading ? (
                  <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading your applications...</span>
                  </div>
                ) : applications.length === 0 ? (
                  <div className="p-10 text-center">
                    <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-navy-900">No applications submitted yet</p>
                    <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                      Submit your first education loan application to receive a tracking ID and real-time review updates.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('apply')}
                      className="mt-5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      Apply for Loan
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-6 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Institution & Course</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Loan Amount</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-6 text-right whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {applications.slice(0, 5).map((app) => (
                          <tr key={app.applicationId} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3.5 px-6 font-mono tabular-nums text-xs font-medium text-navy-900 whitespace-nowrap">
                              {app.applicationId}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-slate-900">{app.college}</p>
                              <p className="text-xs text-slate-500">{app.course}</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedApp(app)}
                                className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* APPLY */}
          {tab === 'apply' && (
            <LoanApplicationForm
              user={user}
              profile={profile}
              initialPrefill={formPrefill}
              onCancel={() => handleSelectTab('overview')}
              onSubmitted={() => {
                setFormPrefill(null);
                handleSelectTab('track');
              }}
              onNotify={(type, title, desc) => onNotify(type, title, desc)}
            />
          )}

          {/* TRACK */}
          {tab === 'track' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-navy-900">Track Applications</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Real-time view of all education loan applications submitted under your account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('apply')}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  Apply Now
                </button>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by application ID, college, or course..."
                    className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', LoanStatus.PENDING, LoanStatus.UNDER_REVIEW, LoanStatus.APPROVED, LoanStatus.REJECTED] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          statusFilter === st
                            ? 'bg-white text-navy-900 shadow-sm'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                  <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Syncing applications...</span>
                  </div>
                ) : filteredApplications.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      {applications.length === 0
                        ? 'You have not submitted any loan applications yet.'
                        : 'No applications match your current search or filter.'}
                    </p>
                    {applications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('All');
                        }}
                        className="mt-3 text-xs font-semibold text-teal-700 hover:text-teal-900"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-5 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">College & Course</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                          <th className="py-3 px-4 whitespace-nowrap">Pre-Check</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-4 whitespace-nowrap">Officer Remarks</th>
                          <th className="py-3 px-5 text-right whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredApplications.map((app) => (
                          <tr key={app.applicationId} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3.5 px-5 font-mono tabular-nums text-xs font-medium text-navy-900 whitespace-nowrap">
                              <p>{app.applicationId}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {formatTimestamp(app.createdAt)}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-slate-900">{app.college}</p>
                              <p className="text-xs text-slate-500">{app.course} · {app.courseDuration} yrs</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <EligibilityLabel band={app.eligibilityBand} />
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                              {app.remarks || 'Pending officer review'}
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedApp(app)}
                                className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ELIGIBILITY */}
          {tab === 'eligibility' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-navy-900">Loan Eligibility Estimator</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Run a rule-based pre-check before submitting your official loan application.
                </p>
              </div>
              <EligibilityEstimator
                onApplyPrefill={(prefill) => {
                  setFormPrefill(prefill);
                  handleSelectTab('apply');
                }}
              />
            </div>
          )}

          {/* EMI */}
          {tab === 'emi' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-navy-900">EMI Repayment Calculator</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Model your monthly installment, total interest burden, and yearly repayment split.
                </p>
              </div>
              <EmiCalculator />
            </div>
          )}
        </main>
      </div>

      <ApplicationDetailModal
        application={selectedApp}
        currentUser={user}
        currentUserName={profile.name}
        mode="student"
        onClose={() => setSelectedApp(null)}
        onNotify={(type, title, desc) => onNotify(type, title, desc)}
      />
    </div>
  );
};
