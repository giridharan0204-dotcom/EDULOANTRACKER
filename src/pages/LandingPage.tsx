import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  Landmark,
  Menu,
  Scale,
  ShieldCheck,
  TrendingUp,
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

  const processSteps = [
    {
      step: '01',
      title: 'Estimate & Submit',
      description:
        'Check illustrative eligibility, plan monthly EMIs, and submit a validated education loan application with an instant unique tracking ID.',
      icon: FileCheck2,
    },
    {
      step: '02',
      title: 'Officer Review',
      description:
        'Authorized bank officers inspect applicant income, institution details, and course duration directly inside the underwriting workspace.',
      icon: Landmark,
    },
    {
      step: '03',
      title: 'Live Decision Sync',
      description:
        'Every status move from Pending to Under Review, Approved, or Rejected reflects immediately in the student portal with clear remarks.',
      icon: CheckCircle2,
    },
  ];

  const benefits = [
    {
      title: 'Zero Blind Spots',
      description:
        'Real-time Firestore synchronization removes branch visits and guesswork across every stage of loan review.',
      icon: Clock,
    },
    {
      title: 'Upfront Affordability',
      description:
        'Standard reducing-balance EMI modeling including zero-interest subsidies helps families borrow responsibly.',
      icon: TrendingUp,
    },
    {
      title: 'Verified Security',
      description:
        'Role-based access ensures students view only their own records while every decision writes an immutable audit log.',
      icon: ShieldCheck,
    },
    {
      title: 'Structured Criteria',
      description:
        'Rule-based pre-checks account for annual family income, requested loan size, and academic program duration.',
      icon: Scale,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-navy-900 flex flex-col">
      {/* Top Bar Contract: Zone 1 Brand | Zone 2 4 Nav Links | Zone 3 1 Primary CTA */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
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
            <a href="#process" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Process
            </a>
            <a href="#benefits" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Benefits
            </a>
            <a href="#eligibility" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Eligibility
            </a>
            <a href="#calculators" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Calculators
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGetStarted}
              className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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
            <a href="#process" onClick={() => setMobileMenuOpen(false)}>
              Process
            </a>
            <a href="#benefits" onClick={() => setMobileMenuOpen(false)}>
              Benefits
            </a>
            <a href="#eligibility" onClick={() => setMobileMenuOpen(false)}>
              Eligibility
            </a>
            <a href="#calculators" onClick={() => setMobileMenuOpen(false)}>
              Calculators
            </a>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Deep Navy Fintech Hero */}
        <section className="fintech-hero-surface text-white">
          <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-teal-300 tracking-wide">
                  Education Lending Platform · Smart Banking for Brighter Futures
                </p>
                <h1
                  className="mt-4 font-display font-bold text-white tracking-tight leading-[1.06]"
                  style={{
                    fontSize: 'clamp(2.35rem, 4.1vw, 3.7rem)',
                    textWrap: 'balance',
                  }}
                >
                  Modern banking built for ambitious students
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
                  Apply for education loans online, model your monthly EMI upfront, and receive real-time review updates from authorized bank officers inside one secure platform.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onOpenStudentPortal}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-navy-950/30 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Student Portal</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenOfficerPortal}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white border border-white/25 text-sm font-semibold rounded-xl backdrop-blur-sm transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <Landmark className="w-4 h-4 shrink-0 text-teal-300" aria-hidden="true" />
                    <span>{isOfficer ? 'Bank Officer Dashboard' : 'Bank Officer Portal'}</span>
                  </button>
                </div>

                <p className="mt-7 text-xs text-slate-300/85">
                  Firebase Authentication · Cloud Firestore real-time sync · Role-based lending security
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full h-72 sm:h-96 lg:h-full min-h-[360px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-navy-950/40 bg-navy-800">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/15 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-teal-300">Connected Lending Flow</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        Pending → Under Review → Decision in real time
                      </p>
                    </div>
                    <div className="text-left sm:text-right font-mono tabular-nums text-xs text-slate-200/90">
                      <p>EMI · Eligibility · Tracking</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column institutional strip */}
          <div className="border-t border-white/10 bg-navy-950/35">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              <div className="py-5 sm:pr-6">
                <p className="font-mono tabular-nums text-base font-semibold text-white">Pending First</p>
                <p className="mt-1 text-xs text-slate-300/85">Every submission receives a tracked ID and Pending status.</p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-base font-semibold text-white">Live Sync</p>
                <p className="mt-1 text-xs text-slate-300/85">Firestore listeners push officer decisions instantaneously.</p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-base font-semibold text-white">Standard EMI</p>
                <p className="mt-1 text-xs text-slate-300/85">Exact reducing-balance formula with 0% subsidy support.</p>
              </div>
              <div className="py-5 sm:pl-6">
                <p className="font-mono tabular-nums text-base font-semibold text-white">Role Security</p>
                <p className="mt-1 text-xs text-slate-300/85">Students access only their own records and remarks.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Three-Step Loan Application Process */}
        <section id="process" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-teal-700">How It Works</p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              From application to approval in three clear steps
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              No duplicate forms or branch follow-ups. Every step runs inside one connected workflow backed by Cloud Firestore.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {processSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="fintech-card fintech-card-hover p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-xl bg-navy-900 text-teal-300 flex items-center justify-center shadow-sm">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono tabular-nums text-sm font-semibold text-slate-400">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">{item.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="bg-white border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-lg shadow-navy-950/5 bg-navy-900">
                  {!studentImgFailed ? (
                    <img
                      src={STUDENT_IMAGE}
                      alt="University student reviewing education financing details on a laptop in a sunlit campus library"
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
                <p className="text-xs font-semibold text-teal-700">Platform Benefits</p>
                <h2
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Built for student clarity and institutional rigor
                </h2>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {benefits.map((benefit) => {
                    const Icon = benefit.icon;
                    return (
                      <div key={benefit.title} className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mb-3.5">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <h3 className="text-sm font-bold text-navy-900">{benefit.title}</h3>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {benefit.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Eligibility Information Section */}
        <section id="eligibility" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <p className="text-xs font-semibold text-teal-700">Eligibility Guide</p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Transparent benchmarks before you formally apply
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                Our rule-based estimator provides an immediate illustrative indication based on your declared annual family income, requested loan amount, and course duration.
              </p>

              <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200">
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">Strong Benchmark</h3>
                    <p className="mt-0.5 text-sm text-slate-600">Requested amount is within 85% of the duration-adjusted income threshold.</p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-teal-700 shrink-0">≤ 85%</span>
                </div>
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">Moderate Benchmark</h3>
                    <p className="mt-0.5 text-sm text-slate-600">Within 85%–115% of the benchmark; co-applicant details help strengthen review.</p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-amber-700 shrink-0">85–115%</span>
                </div>
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">Detailed Review</h3>
                    <p className="mt-0.5 text-sm text-slate-600">Above 115% of the indicative threshold; officer assesses collateral or phased plans.</p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-600 shrink-0">&gt; 115%</span>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 leading-relaxed">
                All estimator bands are illustrative planning guides and do not represent an official bank sanction or credit guarantee.
              </p>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-lg shadow-navy-950/5 bg-navy-900">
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
        </section>

        {/* Interactive Calculators */}
        <section id="calculators" className="bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
              <div>
                <p className="text-xs font-semibold text-teal-700">Interactive Tools</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 tracking-tight">
                  Estimate eligibility and calculate EMIs
                </h2>
              </div>

              <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-xl shrink-0 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setActiveTool('eligibility')}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    activeTool === 'eligibility'
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Eligibility Estimator
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool('emi')}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    activeTool === 'emi'
                      ? 'bg-navy-900 text-white shadow-sm'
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
          </div>
        </section>

        {/* Conversion CTA Band */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="fintech-cta-surface rounded-2xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl shadow-navy-950/15">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-teal-300">Ready to Start</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Launch your education loan application today
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-200/90 leading-relaxed">
                Sign in securely to submit your loan details, monitor bank officer remarks, and track every milestone in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenStudentPortal}
                className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Student Portal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenOfficerPortal}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Bank Officer Portal</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
            <div className="sm:col-span-2">
              <EduFinLogo variant="dark" />
              <p className="mt-3 text-sm text-slate-600 max-w-sm leading-relaxed">
                Smart Banking for Brighter Futures. An integrated education loan platform connecting students and authorized bank officers with real-time decision tracking.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Portals
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li>
                  <button
                    type="button"
                    onClick={onOpenStudentPortal}
                    className="hover:text-teal-700 transition-colors"
                  >
                    Student Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenOfficerPortal}
                    className="hover:text-teal-700 transition-colors"
                  >
                    Bank Officer Portal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li>
                  <a href="#process" className="hover:text-teal-700 transition-colors">
                    Application Process
                  </a>
                </li>
                <li>
                  <a href="#eligibility" className="hover:text-teal-700 transition-colors">
                    Eligibility Guide
                  </a>
                </li>
                <li>
                  <a href="#calculators" className="hover:text-teal-700 transition-colors">
                    EMI Calculator
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} EduFin. All rights reserved.</span>
            <span>Secured with Firebase Authentication & Cloud Firestore</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
