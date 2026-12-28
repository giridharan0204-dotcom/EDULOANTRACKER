import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Home,
  LayoutDashboard,
  Landmark,
  LogOut,
  Menu,
  MessageSquare,
  Scale,
  Search,
  Wallet,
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
import { ApplicationProgressTracker } from '../components/ApplicationProgressTracker';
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

  const primaryApp = applications[0] || null;
  const initials = (profile.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fintech Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 fintech-sidebar-surface text-white flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded"
          >
            <EduFinLogo variant="light" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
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
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {isOfficer && (
            <div className="pt-5 mt-5 border-t border-white/10">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Authorized Switch
              </p>
              <button
                type="button"
                onClick={onSwitchToOfficer}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-teal-300 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bank Officer Portal</span>
              </button>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/5 border border-white/10">
            <div className="w-8 h-8 rounded-lg bg-teal-600/30 border border-teal-400/30 text-teal-200 font-display text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{profile.email}</p>
            </div>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={onGoHome}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={onRequestLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-slate-500 truncate">
              Student Portal /{' '}
              <span className="text-navy-900 font-semibold">
                {navItems.find((i) => i.id === tab)?.label}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSelectTab('apply')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Apply Now</span>
          </button>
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
                  <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                    Welcome back, {profile.name.split(' ')[0]}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Monitor application progress, read officer remarks, and manage your financing plan.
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
                    New Application
                  </button>
                </div>
              </div>

              {/* KPI Status Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Applications</p>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-navy-800 flex items-center justify-center">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-navy-900">
                    {loading ? '—' : stats.total}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Submitted under your account</p>
                </div>

                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">In Progress</p>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-amber-700">
                    {loading ? '—' : stats.pending}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Pending or Under Review</p>
                </div>

                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Approved</p>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-emerald-700">
                    {loading ? '—' : stats.approved}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Approved by bank officer</p>
                </div>

                <div className="rounded-[14px] fintech-hero-surface text-white p-5 shadow-md shadow-navy-950/15">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-300">Total Requested</p>
                    <div className="w-8 h-8 rounded-lg bg-white/10 text-teal-300 flex items-center justify-center">
                      <Wallet className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-white">
                    {loading ? '—' : formatCompactCurrency(stats.totalRequested)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-teal-200/90">Combined loan requests</p>
                </div>
              </div>

              {/* Latest Application Visual Progress Card */}
              {loading ? (
                <div className="fintech-card p-6 space-y-4 animate-pulse">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
                  <div className="h-3 w-72 bg-slate-100 rounded" />
                  <div className="h-12 w-full bg-slate-100 rounded-lg" />
                </div>
              ) : primaryApp ? (
                <div className="fintech-card p-6 sm:p-7 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-navy-900">
                          {primaryApp.college}
                        </h2>
                        <StatusBadge status={primaryApp.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {primaryApp.course} ·{' '}
                        <span className="font-mono tabular-nums">{primaryApp.applicationId}</span> ·{' '}
                        Applied {primaryApp.applicationDate || formatTimestamp(primaryApp.createdAt)}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-xs text-slate-500">Requested Loan Amount</p>
                      <p className="font-mono tabular-nums text-xl font-bold text-navy-900">
                        {formatCurrency(primaryApp.loanAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Visual 3-Step Progress Tracker */}
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-4">
                      Application Progress
                    </p>
                    <ApplicationProgressTracker status={primaryApp.status} />
                  </div>

                  {/* Officer Remarks Callout */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <MessageSquare className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-navy-900">Bank Officer Remarks</p>
                        <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">
                          {primaryApp.remarks ||
                            'Your application is waiting for bank officer review. Remarks will appear here automatically.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(primaryApp)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="fintech-card p-10 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3.5">
                    <FilePlus2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-bold text-navy-900">No loan applications yet</h2>
                  <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
                    Start your first education loan application to receive a unique tracking ID and live progress updates from a bank officer.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('apply')}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-xl transition-colors"
                  >
                    <span>Apply for Loan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* All Recent Applications List */}
              {applications.length > 1 && (
                <div className="fintech-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                    <h2 className="text-base font-bold text-navy-900">All Applications</h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('track')}
                      className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
                    >
                      Open Tracker
                    </button>
                  </div>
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
                </div>
              )}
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
                  <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                    Track Applications
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Real-time view of every education loan submitted under your account.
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

              {/* Search & Segmented Filter */}
              <div className="fintech-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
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

              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="fintech-card p-6 animate-pulse space-y-3">
                      <div className="h-4 w-52 bg-slate-200 rounded" />
                      <div className="h-10 w-full bg-slate-100 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : filteredApplications.length === 0 ? (
                <div className="fintech-card p-12 text-center">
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
                <div className="space-y-4">
                  {filteredApplications.map((app) => (
                    <div key={app.applicationId} className="fintech-card fintech-card-hover p-6 space-y-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-base font-bold text-navy-900">{app.college}</h2>
                            <StatusBadge status={app.status} />
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {app.course} · {app.courseDuration} yrs ·{' '}
                            <span className="font-mono tabular-nums text-navy-800 font-medium">
                              {app.applicationId}
                            </span>
                            {' · '}
                            Pre-check: <EligibilityLabel band={app.eligibilityBand} />
                          </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="md:text-right">
                            <p className="text-[11px] text-slate-500">Requested Amount</p>
                            <p className="font-mono tabular-nums text-lg font-bold text-navy-900">
                              {formatCurrency(app.loanAmount)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap"
                          >
                            View Details
                          </button>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100">
                        <ApplicationProgressTracker status={app.status} compact />
                      </div>

                      {app.remarks && (
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-700 flex items-start gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong className="text-navy-900">Officer remarks:</strong> {app.remarks}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ELIGIBILITY */}
          {tab === 'eligibility' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                  Loan Eligibility Estimator
                </h1>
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
                <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                  EMI Repayment Calculator
                </h1>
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
