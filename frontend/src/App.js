import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import EmergencyScan from "./pages/EmergencyScan";
import DashboardRouter from "./pages/DashboardRouter";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

const Landing = () => (
  <div className="min-h-screen bg-slate-950/95 text-slate-100">
    {/* Top navigation */}
    <header className="bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-transparent sticky top-0 z-20 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-md shadow-brand-500/40">
            <span className="text-white text-lg font-bold">M</span>
          </div>
          <div className="flex flex-col">
            <span className="text-white text-xl font-semibold tracking-tight leading-none">
              MediResQ
            </span>
            <span className="text-[11px] text-slate-400 tracking-wide uppercase">
              Emergency QR Platform
            </span>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-200/90">
          <a href="#how-it-works" className="hover:text-white transition-colors">
            How it works
          </a>
          <a href="#roles" className="hover:text-white transition-colors">
            For teams
          </a>
          <a href="#security" className="hover:text-white transition-colors">
            Security
          </a>
          <a href="#why-now" className="hover:text-white transition-colors">
            Why now
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden sm:inline-flex btn-secondary text-slate-100 border-slate-600 hover:border-brand-400 hover:text-white hover:bg-slate-900/40"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="btn-primary bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-sm"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>

    {/* Hero section */}
    <section className="bg-landing-pattern">
      <div className="flex items-center justify-center px-4 pb-16 pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] max-w-6xl w-full items-center">
          <div>
            <span className="pill-badge bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 mb-4">
              <span className="mr-1.5 text-base">●</span> Built for real-world emergencies
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white mb-4">
              First scan.
              <br />
              <span className="text-brand-300">First action.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200/90 max-w-xl mb-6 leading-relaxed">
              MediResQ turns a simple QR code into a live, role-aware emergency record — giving
              patients, families, doctors, hospitals, and ambulances exactly what they need in the
              first critical minutes.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              <Link
                to="/signup"
                className="btn-primary bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-sm sm:text-base"
              >
                Create free account
              </Link>
              <Link
                to="/e/TnQ5Q4h7sC-eF9ir8Jwi89__Sw4qANpR3olzdX9Olrc"
                className="btn-secondary border-slate-600/70 bg-slate-900/40 text-slate-100 hover:bg-slate-900/70 text-sm sm:text-base"
              >
                View emergency scan demo
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-300/80">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-300 text-xs">
                  ✓
                </span>
                <span>HIPAA-inspired data handling</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-brand-400/10 flex items-center justify-center text-brand-200 text-xs">
                  🔐
                </span>
                <span>Role-based access for patients, family, doctors &amp; responders</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-sky-400/10 flex items-center justify-center text-sky-200 text-xs">
                  ⏱
                </span>
                <span>Designed for sub-10 second decision-making</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-5 max-w-md text-xs sm:text-sm">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                <p className="text-slate-400 mb-1">Coverage</p>
                <p className="text-lg font-semibold text-white">4+</p>
                <p className="text-slate-400 text-[11px] mt-1">
                  Roles supported out of the box (patients, family, doctors, responders)
                </p>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                <p className="text-slate-400 mb-1">Time saved</p>
                <p className="text-lg font-semibold text-white">5x</p>
                <p className="text-slate-400 text-[11px] mt-1">
                  Faster access to critical medical data vs. manual intake
                </p>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                <p className="text-slate-400 mb-1">Ready for</p>
                <p className="text-lg font-semibold text-white">Production</p>
                <p className="text-slate-400 text-[11px] mt-1">
                  Built as a real-world system, not a slideware prototype
                </p>
              </div>
            </div>
          </div>

          {/* Hero preview card */}
          <div className="card bg-slate-900/90 border-slate-800/80 text-slate-100 shadow-soft">
            <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
                  Live emergency view
                </p>
                <p className="text-base font-semibold">What responders see on first scan</p>
              </div>
              <span className="pill-badge bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
                5s to critical info
              </span>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/80 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-1">Blood group</p>
                  <p className="text-lg font-semibold text-red-300">O+</p>
                </div>
                <div className="bg-slate-800/80 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-1">Allergies</p>
                  <p className="text-sm font-medium">Penicillin, Peanuts</p>
                </div>
              </div>
              <div className="bg-slate-800/80 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">Chronic conditions</p>
                <p className="text-sm">Type 1 Diabetes, Hypertension</p>
              </div>
              <div className="bg-slate-800/80 rounded-xl p-3 border border-red-500/40">
                <p className="text-xs text-red-300 mb-1 font-semibold">Critical notes</p>
                <p className="text-sm text-red-100">
                  Carries insulin pump. Loss of consciousness likely when blood sugar &lt; 60
                  mg/dL. Check bracelet ID.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <div className="text-[11px] text-slate-400 max-w-[70%]">
                  Securely share full profile with verified hospitals and doctors only. QR link can
                  be revoked or rotated at any time.
                </div>
                <div className="flex -space-x-2">
                  <span className="h-7 w-7 rounded-full bg-emerald-500/80 border border-slate-900/90 flex items-center justify-center text-xs">
                    ER
                  </span>
                  <span className="h-7 w-7 rounded-full bg-brand-500/80 border border-slate-900/90 flex items-center justify-center text-xs">
                    MD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* How it works */}
    <section id="how-it-works" className="bg-slate-950 border-t border-slate-800/70">
      <div className="max-w-6xl mx-auto px-4 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">
            From QR to action in three steps
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            MediResQ is built to work in the chaos of real emergencies — QR on a bracelet, phone
            lock screen, card, or helmet, all resolving to the same role-aware view.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3 text-sm">
          <div className="bg-slate-900/70 rounded-2xl border border-slate-800 p-5 relative">
            <span className="pill-badge bg-brand-500/10 text-brand-200 border border-brand-500/40 mb-3">
              1 · Setup
            </span>
            <h3 className="font-semibold text-white mb-2">Patient creates a secure profile</h3>
            <p className="text-slate-300 mb-3">
              Add medical history, allergies, medications, and emergency contacts. Everything stays
              encrypted server-side.
            </p>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li>• Granular control over what is visible on first scan</li>
              <li>• Separate “quick info” and deeper clinical view</li>
            </ul>
          </div>
          <div className="bg-slate-900/70 rounded-2xl border border-slate-800 p-5 relative">
            <span className="pill-badge bg-emerald-500/10 text-emerald-200 border border-emerald-500/40 mb-3">
              2 · Scan
            </span>
            <h3 className="font-semibold text-white mb-2">Responder scans the QR code</h3>
            <p className="text-slate-300 mb-3">
              A fast, mobile-friendly view surfaces only what that role is allowed to see, without
              requiring an app install.
            </p>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li>• Street-level quick view for bystanders</li>
              <li>• Deeper access for verified doctors and hospitals</li>
            </ul>
          </div>
          <div className="bg-slate-900/70 rounded-2xl border border-slate-800 p-5 relative">
            <span className="pill-badge bg-sky-500/10 text-sky-200 border border-sky-500/40 mb-3">
              3 · Response
            </span>
            <h3 className="font-semibold text-white mb-2">Teams coordinate in real time</h3>
            <p className="text-slate-300 mb-3">
              Ambulance, hospital, and family dashboards give everyone a live, contextual feed of
              what is happening.
            </p>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li>• Track emergency events from creation to resolution</li>
              <li>• Log access, scans, and notifications for auditability</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* Role-based overview */}
    <section id="roles" className="bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-2">
              One platform, four perspectives
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl">
              MediResQ is designed for the messy reality of healthcare: patients, families,
              hospitals, ambulance partners, and administrators all see just the slice they need.
            </p>
          </div>
          <div className="text-xs sm:text-sm text-slate-400">
            Role-aware dashboards are already built into the product — not just on the roadmap.
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 text-sm">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
            <div className="pill-badge bg-brand-500/10 text-brand-200 border border-brand-500/40 mb-3">
              Patient
            </div>
            <h3 className="font-semibold text-white mb-1">Own your emergency profile</h3>
            <p className="text-slate-300 mb-3 text-xs">
              Safely manage the data responders see first — and rotate your QR link any time.
            </p>
            <ul className="text-slate-400 text-xs space-y-1.5 flex-1">
              <li>• Medical profile &amp; allergies</li>
              <li>• Emergency contacts &amp; scan history</li>
              <li>• QR generation for bracelets, cards, and lock screens</li>
            </ul>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
            <div className="pill-badge bg-emerald-500/10 text-emerald-200 border border-emerald-500/40 mb-3">
              Family
            </div>
            <h3 className="font-semibold text-white mb-1">Never be the last to know</h3>
            <p className="text-slate-300 mb-3 text-xs">
              Link to loved ones and see when their QR was scanned or an emergency was opened.
            </p>
            <ul className="text-slate-400 text-xs space-y-1.5 flex-1">
              <li>• Linked patient directory</li>
              <li>• Scan &amp; emergency history</li>
              <li>• Context on ambulance and hospital actions</li>
            </ul>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
            <div className="pill-badge bg-sky-500/10 text-sky-200 border border-sky-500/40 mb-3">
              Doctors &amp; Hospitals
            </div>
            <h3 className="font-semibold text-white mb-1">Clinical signal, not noise</h3>
            <p className="text-slate-300 mb-3 text-xs">
              See structured medical data when seconds matter, with audit-friendly access logs.
            </p>
            <ul className="text-slate-400 text-xs space-y-1.5 flex-1">
              <li>• Active emergencies overview</li>
              <li>• Medical history, medications, and allergies</li>
              <li>• Status updates and event resolution</li>
            </ul>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
            <div className="pill-badge bg-red-500/10 text-red-200 border border-red-500/40 mb-3">
              Ambulance &amp; Responders
            </div>
            <h3 className="font-semibold text-white mb-1">Turn location into coordination</h3>
            <p className="text-slate-300 mb-3 text-xs">
              See where an emergency started, what’s critical, and where the patient is headed.
            </p>
            <ul className="text-slate-400 text-xs space-y-1.5 flex-1">
              <li>• Live request list</li>
              <li>• Location and route context</li>
              <li>• Status tracking from “en route” to “arrived”</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* Security & trust */}
    <section id="security" className="bg-slate-950 border-y border-slate-800/70">
      <div className="max-w-6xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">
            Security-first by design
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mb-5">
            MediResQ is inspired by healthcare-grade security practices, while remaining practical
            enough to deploy in real environments today.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
                Role-based access
              </p>
              <p className="text-slate-200 text-xs">
                Patients, family, doctors, ambulance, and admins each see a different, scoped view
                of the same underlying record.
              </p>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
                Audit-friendly logging
              </p>
              <p className="text-slate-200 text-xs">
                Every scan, unlock attempt, and emergency event can be tracked for compliance and
                post-incident review.
              </p>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
                Revocable QR links
              </p>
              <p className="text-slate-200 text-xs">
                QR codes are not permanent identifiers — they can be rotated or disabled if lost,
                shared, or compromised.
              </p>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
                Built for teams
              </p>
              <p className="text-slate-200 text-xs">
                Admin controls, approvals, and user status management are built into the platform
                from day one.
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-slate-900/80 border-slate-800 p-6 text-sm space-y-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase mb-1">
              Why now
            </p>
            <p className="text-slate-200">
              Emergency data is still trapped in paper forms, local hospital systems, and
              unstructured phone calls. MediResQ offers a modern, API-friendly layer that can sit on
              top of today’s reality and tomorrow’s integrations.
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2">
            <p className="font-semibold text-slate-100">What we believe</p>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>Emergency tech should be simple enough to use with shaking hands.</li>
              <li>Patients should never have to repeat “I’m allergic to…” three times in a crisis.</li>
              <li>Families deserve real-time, structured visibility — not rumors.</li>
            </ul>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
            <span>MediResQ is a production-ready starting point, not a theoretical prototype.</span>
            <Link
              to="/signup"
              className="text-brand-300 hover:text-brand-200 font-semibold whitespace-nowrap"
            >
              Start in minutes →
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Call to action */}
    <section id="why-now" className="bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-14">
        <div className="card bg-gradient-to-r from-brand-600 to-brand-500 border-none text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3">
              Ready to ship a real emergency QR experience?
            </h2>
            <p className="text-sm sm:text-base text-brand-50/90 mb-3">
              MediResQ is already wired with login, dashboards, QR generation, scan logging, and
              emergency events. Bring your brand, your workflows, and your partners — not a blank
              page.
            </p>
            <p className="text-xs sm:text-sm text-brand-50/80">
              Deploy for pilot teams in days, not quarters. No mobile app requirement. Works with
              the devices you already carry.
            </p>
          </div>
          <div className="flex flex-col gap-3 min-w-[230px]">
            <Link
              to="/signup"
              className="btn-primary bg-white text-brand-700 hover:bg-brand-50 hover:text-brand-800 shadow-none text-sm"
            >
              Create your MediResQ account
            </Link>
            <Link
              to="/login"
              className="btn-secondary bg-brand-600/20 border-brand-300/40 text-brand-50 hover:bg-brand-600/40 text-sm"
            >
              Already have access? Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-slate-950 border-t border-slate-800/70">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="text-slate-200 font-semibold">MediResQ</span>
          <span className="hidden sm:inline">•</span>
          <span>Emergency medical QR &amp; response platform</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Built for pilots, hospitals, and response teams.</span>
      </div>
    </div>
    </footer>
  </div>
);

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/e/:token" element={<EmergencyScan />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
      </Routes>
    </Router>
  );
}
