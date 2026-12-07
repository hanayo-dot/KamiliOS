'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Lock, 
  Database, 
  CheckCircle2, 
  ChevronRight, 
  Zap, 
  Users, 
  MapPin, 
  DollarSign, 
  FileText, 
  Radio, 
  BarChart3, 
  KeyRound,
  Flame,
  ArrowRight
} from 'lucide-react';

function RevealSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`${className} transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {children}
    </section>
  );
}

export default function LandingPage() {
  const [billingCycle] = useState<'monthly' | 'campaign'>('campaign');

  return (
    <div className="min-h-screen bg-[#f5f6f3] text-stone-900 selection:bg-teal-700 selection:text-white font-sans">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/85 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 flex items-center justify-center shadow-md shadow-teal-700/20 shrink-0 transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap">
                Kamili<span className="text-teal-700">OS</span>
              </span>
              <span className="hidden xl:inline-block text-[11px] text-stone-500 font-medium border-l border-stone-200 pl-2 whitespace-nowrap">
                Political Campaign Operating System
              </span>
            </div>
          </div>

          {/* Adaptive Navigation */}
          <nav className="hidden sm:flex items-center gap-1.5 md:gap-2 lg:gap-8 text-sm font-medium text-stone-600">
            <a 
              href="#features" 
              title="Capabilities & Features"
              className="flex items-center gap-1.5 p-2 lg:p-0 rounded-lg hover:text-teal-700 hover:bg-teal-50/70 lg:hover:bg-transparent transition-colors"
            >
              <Zap className="w-4 h-4 text-teal-600" />
              <span className="hidden lg:inline">Capabilities</span>
            </a>
            <a 
              href="#security" 
              title="Air-Gap Security Architecture"
              className="flex items-center gap-1.5 p-2 lg:p-0 rounded-lg hover:text-teal-700 hover:bg-teal-50/70 lg:hover:bg-transparent transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden lg:inline">Air-Gap Security</span>
            </a>
            <a 
              href="#pricing" 
              title="Pricing & Campaign Tiers"
              className="flex items-center gap-1.5 p-2 lg:p-0 rounded-lg hover:text-teal-700 hover:bg-teal-50/70 lg:hover:bg-transparent transition-colors"
            >
              <DollarSign className="w-4 h-4 text-amber-600" />
              <span className="hidden lg:inline">Pricing & Tiers</span>
            </a>
            <a 
              href="#compliance" 
              title="ODPC Data Privacy Compliance"
              className="flex items-center gap-1.5 p-2 lg:p-0 rounded-lg hover:text-teal-700 hover:bg-teal-50/70 lg:hover:bg-transparent transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="hidden lg:inline">Data Privacy</span>
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/app"
              title="Sign In to Command Portal"
              className="hidden xs:inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-teal-800 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-stone-200 bg-white hover:border-teal-300 hover:bg-teal-50/50 btn-tactile whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-teal-700" />
              <span className="hidden md:inline">Sign In</span>
            </Link>
            <Link
              href="/app"
              title="Launch Live Command Demo"
              className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 text-xs font-bold bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg btn-tactile shadow-md shadow-teal-700/20 whitespace-nowrap"
            >
              <span className="hidden sm:inline">Launch Live Demo</span>
              <span className="sm:hidden">Live Demo</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32 overflow-hidden">
        {/* Sunlit Nairobi Civic Skyline Background with Subtle Ken Burns Motion */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <img
            src="/hero-bg.jpg"
            alt="Sunlit Nairobi Civic Skyline & Parklands"
            className="w-full h-full object-cover object-[center_65%] opacity-65 animate-ken-burns will-change-transform"
          />
          {/* Light Edge Fade & Subtle Center Readability Halo */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#f5f6f3]/45 via-[#f5f6f3]/15 to-[#f5f6f3]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_50%_34%,rgba(245,246,243,0.58),transparent_78%)]" />

          {/* Subtle Architectural Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.14] bg-[linear-gradient(to_right,#a8a29e_1px,transparent_1px),linear-gradient(to_bottom,#a8a29e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_55%,transparent_100%)]"
          />
        </div>

        {/* Gentle Ambient Floating Orbs */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[300px] bg-teal-400/10 blur-[110px] pointer-events-none rounded-full animate-float-slow" />
        <div className="absolute top-1/3 left-[18%] w-[320px] h-[240px] bg-amber-300/12 blur-[110px] pointer-events-none rounded-full animate-float-reverse" />
        <div className="absolute top-1/4 right-[15%] w-[280px] h-[220px] bg-emerald-300/10 blur-[110px] pointer-events-none rounded-full animate-float-slow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-teal-200 bg-white/90 text-teal-800 text-xs font-semibold mb-8 backdrop-blur-sm shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
            </span>
            Zero-Leak Guarantee: Dedicated Private Encrypted Campaign Vault
          </div>

          <h1 className="animate-fade-up stagger-1 text-4xl sm:text-6xl lg:text-7xl font-extrabold text-stone-900 tracking-tight leading-[1.08] max-w-4xl mx-auto">
            One Campaign. One Command Centre.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-800 via-teal-600 to-emerald-600">
              Complete Visibility.
            </span>
          </h1>

          <p className="animate-fade-up stagger-2 mt-6 text-lg sm:text-xl text-stone-700 font-medium max-w-3xl mx-auto leading-relaxed">
            Eliminate WhatsApp chaos, phantom field expenses, and lost intelligence. 
            KamiliOS gives candidates, campaign directors, and field coordinators a single, cryptographic digital operating system to run winning campaigns.
          </p>

          <div className="animate-fade-up stagger-3 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/app"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-base btn-tactile shadow-lg shadow-teal-700/25"
            >
              Enter Executive Portal
              <ChevronRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#security"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-stone-200 bg-white/90 hover:bg-white hover:border-teal-300 text-stone-700 hover:text-teal-800 font-semibold text-base btn-tactile shadow-sm"
            >
              <Database className="w-4 h-4 text-teal-700" />
              Review Data Isolation Model
            </a>
          </div>

          {/* Trust stats */}
          <div className="animate-fade-up stagger-4 mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto pt-4 text-left">
            <div className="p-4 rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/80 shadow-sm card-interactive">
              <div className="text-xl sm:text-2xl font-extrabold text-stone-900">100% Private</div>
              <div className="text-xs text-stone-500 mt-1">Dedicated sovereign vault &amp; private encryption keys</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/80 shadow-sm card-interactive">
              <div className="text-xl sm:text-2xl font-extrabold text-teal-700">&lt; 30 Seconds</div>
              <div className="text-xs text-stone-500 mt-1">Candidate morning situational overview</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/80 shadow-sm card-interactive">
              <div className="text-xl sm:text-2xl font-extrabold text-stone-900">Full Offline Sync</div>
              <div className="text-xs text-stone-500 mt-1">Field reports queue without cellular coverage</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/80 shadow-sm card-interactive">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600">ODPC Compliant</div>
              <div className="text-xs text-stone-500 mt-1">Kenya Data Protection Act 2019 Certified</div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Architecture & Anti-Mixing Guarantee */}
      <RevealSection id="security" className="py-24 bg-white border-y border-stone-200/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200/80 px-3 py-1 rounded-full mb-4">
              <ShieldCheck className="w-4 h-4" />
              Rigorous Separation of Powers & Data
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Dedicated Sovereign Infrastructure. Zero Compromise.
            </h2>
            <p className="mt-4 text-stone-600 text-base">
              Political espionage, unauthorized leaks, and accidental exposure are unacceptable risks. 
              Every KamiliOS campaign runs inside its own dedicated, military-grade encrypted environment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group p-8 rounded-2xl bg-[#f8f9f7] border border-stone-200/90 hover:border-teal-300 card-interactive">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <Database className="w-6 h-6 text-teal-700" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">Private Database Boundary &amp; Access Isolation</h3>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Your campaign intelligence, donor ledger, and field reports live inside a dedicated private environment enforced at the database kernel level with strict role-based clearance.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  Isolated database schemas for gubernatorial & presidential tiers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  Subdomain and custom domain DNS partitioning
                </li>
              </ul>
            </div>

            <div className="group p-8 rounded-2xl bg-[#f8f9f7] border border-stone-200/90 hover:border-amber-300 card-interactive">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <KeyRound className="w-6 h-6 text-amber-700" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">Client-Owned Encryption Keys (KMS)</h3>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Strategy documents, manifesto drafts, and financial receipts are encrypted at rest and in transit using a dedicated private KMS key ring owned exclusively by your campaign.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  AES-256 GCM encryption at rest
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  Dynamic watermarking on all exported PDF battle orders
                </li>
              </ul>
            </div>

            <div className="group p-8 rounded-2xl bg-[#f8f9f7] border border-stone-200/90 hover:border-rose-300 card-interactive">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <Flame className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">The Defection &quot;Burn Switch&quot;</h3>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Political coordinators switch camps overnight. If an operative resigns or defects, the Campaign Manager can instantly revoke their sessions, clear cached local data, and lock document access in one click.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  Sub-second JWT invalidation across all devices
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  Full forensic audit trail of every record viewed or exported
                </li>
              </ul>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Core Capabilities */}
      <RevealSection id="features" className="py-24 bg-[#f5f6f3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Built for the Political Battlefield
            </h2>
            <p className="mt-4 text-stone-600 text-base">
              Every tool in KamiliOS was designed to solve real operational bottlenecks faced by candidates, directors, and ward agents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart3,
                title: 'Executive Command Centre',
                desc: 'Answers the candidate\'s core morning question: "What is happening across my campaign right now?" Active teams, pending expenditures, urgent decisions, and geographic activity feeds.',
              },
              {
                icon: MapPin,
                title: 'Field Operations & Offline Sync',
                desc: 'Grassroots teams file door-to-door, market, and town hall reports with geo-tagged photos even when data signals drop. Syncs effortlessly when cellular connectivity returns.',
              },
              {
                icon: DollarSign,
                title: 'Petty Cash Floats & Multi-tier Approvals',
                desc: 'Stop budget drain. Coordinators request field mobilization allowances; finance vets receipts, and the candidate signs off directly from their phone before M-Pesa disbursement.',
              },
              {
                icon: Users,
                title: 'Hierarchy & Ward Team Rostering',
                desc: 'Manage County → Constituency → Ward → Polling Station agents. Every coordinator has defined boundaries, clear reporting lines, and isolated visibility.',
              },
              {
                icon: Radio,
                title: 'Incident & Security Escalations',
                desc: 'Sound system failure? Rival youth group confrontation? Police permit delays? Field leaders report high-priority incidents with target resolution deadlines.',
              },
              {
                icon: FileText,
                title: 'IEBC Compliance & Audit Exports',
                desc: 'Generate clean, auditable campaign financial returns compliant with statutory campaign financing laws and internal audit inquiries at the touch of a button.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group p-6 rounded-2xl bg-white border border-stone-200/80 hover:border-teal-300 shadow-sm card-interactive"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:bg-teal-700 group-hover:text-white">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-lg font-bold text-stone-900">{feature.title}</h4>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </RevealSection>

      {/* Subscription Pricing */}
      <RevealSection id="pricing" className="py-24 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Transparent, Tiered Campaign Subscriptions
            </h2>
            <p className="mt-4 text-stone-600 text-base">
              Choose the tier matched to your elective seat. Scale seamlessly as your campaign apparatus expands toward election day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Ward / MCA */}
            <div className="p-8 rounded-2xl bg-[#f8f9f7] border border-stone-200 hover:border-teal-300 flex flex-col justify-between card-interactive">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">Ward Level</span>
                <h3 className="text-2xl font-bold text-stone-900 mt-1">MCA Aspirant</h3>
                <p className="text-xs text-stone-500 mt-2">Essential command setup for single-ward campaigns.</p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-stone-900">KES 35,000</span>
                  <span className="text-xs text-stone-500">/ {billingCycle === 'campaign' ? 'campaign month' : 'month'}</span>
                </div>

                <ul className="mt-8 space-y-3 text-sm text-stone-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Up to 25 Registered Field Personnel
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Executive Dashboard & Daily Reports
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Mobile Expense Approvals & Floats
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Dedicated Encrypted Campaign Vault
                  </li>
                </ul>
              </div>

              <Link
                href="/app"
                className="mt-8 w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-800 text-center font-semibold text-sm btn-tactile"
              >
                Start Ward Trial
              </Link>
            </div>

            {/* Constituency / MP / Woman Rep */}
            <div className="p-8 rounded-2xl bg-white border-2 border-teal-600 relative flex flex-col justify-between brand-shadow-glow card-interactive">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-teal-700 to-emerald-600 text-white font-bold text-xs uppercase tracking-wide px-4 py-1 rounded-full shadow-md shadow-teal-700/20">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Constituency Level</span>
                <h3 className="text-2xl font-bold text-stone-900 mt-1">MP / Woman Rep</h3>
                <p className="text-xs text-stone-500 mt-2">Complete multi-ward coordination across 4–10 wards.</p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-stone-900">KES 95,000</span>
                  <span className="text-xs text-stone-500">/ campaign month</span>
                </div>

                <ul className="mt-8 space-y-3 text-sm text-stone-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Up to 150 Registered Campaign Agents
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Full Ward Hierarchy & Polling Agents
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    M-Pesa B2C Stipend Integration Ready
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Interactive Geographic Activity Map
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Subdomain Isolation (e.g. yourname.kamiliapp.com)
                  </li>
                </ul>
              </div>

              <Link
                href="/app"
                className="mt-8 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white text-center font-bold text-sm btn-tactile shadow-md shadow-teal-700/20"
              >
                Provision MP Command Hub
              </Link>
            </div>

            {/* County / Gubernatorial / Presidential */}
            <div className="p-8 rounded-2xl bg-[#f8f9f7] border border-stone-200 hover:border-teal-300 flex flex-col justify-between card-interactive">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">County / National</span>
                <h3 className="text-2xl font-bold text-stone-900 mt-1">Governor / Senator</h3>
                <p className="text-xs text-stone-500 mt-2">Dedicated sovereign cloud schema with 24/7 war room support.</p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-stone-900">KES 280,000</span>
                  <span className="text-xs text-stone-500">/ campaign month</span>
                </div>

                <ul className="mt-8 space-y-3 text-sm text-stone-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Unlimited Personnel & Field Marshals
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Dedicated Isolated PostgreSQL Schema
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Custom KMS Encryption Key (Client Owned)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Election Day Parallel Tallying & Form 34A Vault
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    Dedicated 24/7 Technical War Room Liaison
                  </li>
                </ul>
              </div>

              <Link
                href="/app"
                className="mt-8 w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-800 text-center font-semibold text-sm btn-tactile"
              >
                Contact Enterprise Desk
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Footer / Compliance Anchor */}
      <footer id="compliance" className="border-t border-stone-200 bg-[#eeefe9] py-12 text-xs text-stone-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-teal-700" />
            <span className="text-stone-900 font-semibold text-sm">KamiliOS Campaign Operating System</span>
          </div>
          <div className="text-center md:text-left">
            Complies with the Republic of Kenya Data Protection Act, 2019. Non-partisan technology infrastructure.
          </div>
          <div className="flex items-center gap-6 text-stone-600 font-medium">
            <Link href="/app" className="hover:text-teal-700 transition-colors">Portal</Link>
            <a href="#security" className="hover:text-teal-700 transition-colors">Air-Gap Policy</a>
            <a href="#pricing" className="hover:text-teal-700 transition-colors">Tiers</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
