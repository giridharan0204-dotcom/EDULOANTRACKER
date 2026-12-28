import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Landmark,
  Menu,
  X,
} from 'lucide-react';
import { EduFinLogo } from '../components/EduFinLogo';
import { EmiCalculator } from '../components/EmiCalculator';
import { EligibilityEstimator } from '../components/EligibilityEstimator';

const HERO_IMAGE = '/src/assets/images/hero_campus_finance_1798447144469.jpg';
const STUDENT_IMAGE = '/src/assets/images/portal_student_study_1798447145713.jpg';
const BANKING_IMAGE = '/src/assets/images/portal_banking_review_1798447145756.jpg';

interface LandingPageProps {
  isSignedIn: boolean;
  isOfficer: boolean;
  onOpenStudentPortal: () => void;
  onOpenOfficerPortal: () => void;
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isSignedIn,
  isOfficer,
  onOpenStudentPortal,
  onOpenOfficerPortal,
  onGetStarted,
}) => {
  const [activeTool, setActiveTool] = useState<'eligibility' | 'emi'>('eligibility');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [studentImgFailed, setStudentImgFailed] = useState(false);
  const [bankingImgFailed, setBankingImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Zone 1 Brand | Zone 2 Nav Links | Zone 3 1 Primary CTA */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
          >
            <EduFinLogo variant="dark" />
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600"
            aria-label="Primary navigation"
          >
            <a
              href="#problem"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
            >
              Problem
            </a>
            <a
              href="#solution"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
            >
              Solution
            </a>
            <a
              href="#tools"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
            >
              Calculators
            </a>
            <a
              href="#features"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGetStarted}
              className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {isSignedIn ? 'Open Dashboard' : 'Get Started'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-slate-700">
            <a href="#problem" onClick={() => setMobileMenuOpen(false)}>
              Problem
            </a>
            <a href="#solution" onClick={() => setMobileMenuOpen(false)}>
              Solution
            </a>
            <a href="#tools" onClick={() => setMobileMenuOpen(false)}>
              Calculators
            </a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-teal-700 tracking-wide">
                  Banking & Education · Smart Banking for Brighter Futures
                </p>
                <h1
                  className="mt-4 font-display font-bold text-navy-900 tracking-tight leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  Transparent education loans from application to approval
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  EduFin connects students and bank officers inside one real-time platform. Estimate eligibility, calculate monthly EMIs, submit verified applications, and track every decision with complete audit history.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onOpenStudentPortal}
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Student Portal</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenOfficerPortal}
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-white hover:bg-slate-50 text-navy-900 border border-slate-300 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                  >
                    <Landmark className="w-4 h-4 shrink-0 text-navy-800" aria-hidden="true" />
                    <span>{isOfficer ? 'Bank Officer Dashboard' : 'Bank Officer Portal'}</span>
                  </button>
                </div>

                <p className="mt-6 text-xs text-slate-500">
                  Built on Firebase Firestore & Authentication · Role-based access control · Server-timestamped status history
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-navy-900 via-navy-800 to-teal-900">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Students collaborating inside a sunlit modern university atrium with navy steel architecture"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white">
                      <Building2 className="w-12 h-12 text-teal-300 mb-3" />
                      <p className="font-display font-bold text-lg">EduFin Campus Banking</p>
                      <p className="text-sm text-slate-300 mt-1">
                        Connecting students and lending teams directly.
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-xs font-medium text-teal-200">Unified Lending Workflow</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      Student submits · Bank officer reviews · Real-time status sync
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column full-width capability strip */}
          <div className="border-t border-slate-200 bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="py-5 sm:pr-6">
                <p className="font-mono tabular-nums text-lg font-semibold text-navy-900">Live Sync</p>
                <p className="mt-1 text-xs text-slate-600">Firestore listeners update portals instantly on every review action.</p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-lg font-semibold text-navy-900">Standard EMI</p>
                <p className="mt-1 text-xs text-slate-600">Accurate reducing-balance formula including zero-interest plans.</p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-lg font-semibold text-navy-900">Pre-Check</p>
                <p className="mt-1 text-xs text-slate-600">Rule-based eligibility guide grounded in income and duration.</p>
              </div>
              <div className="py-5 sm:pl-6">
                <p className="font-mono tabular-nums text-lg font-semibold text-navy-900">Audit Trail</p>
                <p className="mt-1 text-xs text-slate-600">Immutable statusHistory records every officer remark and change.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Statement */}
        <section id="problem" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-navy-900 to-slate-800">
                {!studentImgFailed ? (
                  <img
                    src={STUDENT_IMAGE}
                    alt="University student reviewing education financing details on a laptop in a quiet library"
                    referrerPolicy="no-referrer"
                    onError={() => setStudentImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <GraduationCap className="w-12 h-12 text-teal-300" />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-teal-700">The Problem</p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Education financing shouldn’t stall behind paperwork and silence
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                Students preparing for tuition deadlines routinely deal with fragmented spreadsheets, unclear eligibility criteria, and zero visibility after dropping off physical forms at a branch. Bank officers, meanwhile, spend hours sorting incomplete applications instead of assessing financial readiness.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">01. Opaque Status Updates</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Applicants cannot see whether a file is waiting for review, under verification, or missing a co-applicant document.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">02. Unclear Affordability</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Families submit requests without knowing how loan tenure, family income, and interest affect post-study EMIs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Solution Overview */}
        <section id="solution" className="bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <p className="text-xs font-semibold text-teal-700">The Solution</p>
                <h2
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Two role-specific portals backed by a single live database
                </h2>
                <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                  EduFin eliminates handoff delays by giving students and authorized bank officers dedicated workspaces synchronized directly with Firebase Firestore.
                </p>

                <div className="mt-8 space-y-5">
                  <div className="pb-5 border-b border-slate-200">
                    <h3 className="text-base font-bold text-navy-900">Student Portal</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Submit validated loan applications with instant unique IDs, estimate eligibility before applying, plan monthly repayments with the EMI calculator, and read officer remarks the moment they are posted.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-navy-900">Bank Officer Portal</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Monitor portfolio totals, status distributions, and requested loan volume calculated dynamically from Firestore. Search, filter, inspect full applicant profiles, post remarks, and record approvals or rejections cleanly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 order-1 lg:order-2">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-navy-900 to-teal-900">
                  {!bankingImgFailed ? (
                    <img
                      src={BANKING_IMAGE}
                      alt="Minimalist banking advisory meeting room with navy chairs and teal glass partitions"
                      referrerPolicy="no-referrer"
                      onError={() => setBankingImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <Landmark className="w-12 h-12 text-teal-300" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Calculators Section */}
        <section id="tools" className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold text-teal-700">Interactive Tools</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 tracking-tight">
                Estimate eligibility and plan EMIs before you apply
              </h2>
            </div>

            <div className="inline-flex p-1 bg-slate-200/80 rounded-lg shrink-0 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setActiveTool('eligibility')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTool === 'eligibility'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Eligibility Estimator
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('emi')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTool === 'emi'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                EMI Calculator
              </button>
            </div>
          </div>

          {activeTool === 'eligibility' ? (
            <EligibilityEstimator onApplyPrefill={() => onOpenStudentPortal()} />
          ) : (
            <EmiCalculator />
          )}
        </section>

        {/* Key Features (Asymmetric Editorial Bento) */}
        <section id="features" className="bg-navy-900 text-white">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-teal-300">Platform Architecture</p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Engineered for real banking workflows and role security
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-navy-800/80 border border-navy-700 rounded-xl p-7">
                <p className="text-xs font-mono text-teal-300">01</p>
                <h3 className="mt-3 text-xl font-bold text-white">
                  End-to-End Firestore Workflow with Atomic Audit History
                </h3>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed max-w-xl">
                  Every loan submission generates a unique application ID and commits both the application document and its initial statusHistory entry in a single atomic batch with server timestamps. Officer approvals, rejections, and remarks sync instantly to the student’s tracking screen.
                </p>
              </div>

              <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-7">
                <p className="text-xs font-mono text-teal-300">02</p>
                <h3 className="mt-3 text-lg font-bold text-white">Strict Role Isolation</h3>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                  Students can strictly read only their own applications and timelines. Officer dashboard actions require verified authorization enforced directly by Firestore security rules.
                </p>
              </div>

              <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-7">
                <p className="text-xs font-mono text-teal-300">03</p>
                <h3 className="mt-3 text-lg font-bold text-white">Dynamic Portfolio Analytics</h3>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                  Total requested loan volume, pending queues, approval rates, and interactive distribution charts are calculated live from Firestore records—never hardcoded numbers.
                </p>
              </div>

              <div className="md:col-span-2 bg-navy-800/80 border border-navy-700 rounded-xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <p className="text-xs font-mono text-teal-300">04</p>
                  <h3 className="mt-3 text-xl font-bold text-white">Ready to test the full workflow?</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-lg">
                    Sign in to submit an education loan application, review it from the Bank Officer Portal, and watch status updates appear in real time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <EduFinLogo variant="dark" />
            <p className="mt-2 text-xs text-slate-500">
              Smart Banking for Brighter Futures · Education Loan & Assistance Platform
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button type="button" onClick={onOpenStudentPortal} className="hover:text-navy-900 transition-colors">
              Student Portal
            </button>
            <button type="button" onClick={onOpenOfficerPortal} className="hover:text-navy-900 transition-colors">
              Bank Officer Portal
            </button>
            <a href="#tools" className="hover:text-navy-900 transition-colors">
              EMI Calculator
            </a>
            <span className="text-slate-400">© {new Date().getFullYear()} EduFin</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
