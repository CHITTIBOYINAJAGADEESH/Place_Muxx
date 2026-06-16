import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../hooks/useRedux";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  TrendingUp,
  Network,
  Target,
  GraduationCap,
  Briefcase,
  Building,
  Users,
  ArrowRight,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import studentsHero from "../../assets/students_hero.png";
import "./HomePage.css";

const HomePage = () => {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-light-gradient font-sans text-slate-800 flex flex-col relative overflow-x-hidden">
      {/* Soft blue gradient blobs */}
      <div className="absolute top-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full bg-blue-100/40 filter blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-[30%] right-[-10%] w-[600px] h-[600px] rounded-full bg-sky-100/35 filter blur-3xl pointer-events-none -z-10" />

      {/* 1. Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-100/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 8C10.6863 8 8 10.6863 8 14V22C8 25.3137 10.6863 28 14 28H15V8H14Z" fill="#2563EB" />
              <path d="M15 8H20C24.4183 8 28 11.5817 28 16C28 20.4183 24.4183 24 20 24H15V8Z" fill="#3B82F6" />
              <circle cx="20" cy="16" r="3" fill="#EFF6FF" />
            </svg>
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">PlaceMux</span>
          </Link>

          {/* Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#about"
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              About Us
            </a>
            <a
              href="#contact"
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              Contact
            </a>
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Login
              </Link>
            )}
          </nav>

          {/* Action Button (Desktop) */}
          <div className="hidden md:block">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/15 hover:shadow-lg hover:shadow-blue-500/25 transition-all text-sm cursor-pointer"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/15 hover:shadow-lg hover:shadow-blue-500/25 transition-all text-sm cursor-pointer"
              >
                Get Started
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-4"
            >
              <div className="flex flex-col gap-3">
                <a
                  href="#about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 py-1.5"
                >
                  About Us
                </a>
                <a
                  href="#contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 py-1.5"
                >
                  Contact
                </a>
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-semibold text-slate-700 py-1.5"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-semibold text-slate-700 py-1.5"
                  >
                    Login
                  </Link>
                )}
              </div>
              <div className="border-t border-slate-100 pt-4">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold text-center hover:bg-blue-700 shadow-md shadow-blue-500/10"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold text-center hover:bg-blue-700 shadow-md shadow-blue-500/10"
                  >
                    Get Started
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10 flex-1 w-full">
        {/* Left Column (Text & CTAs) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 flex flex-col items-start text-left space-y-6"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100/40 text-xs font-semibold text-blue-600 tracking-wide">
            <Sparkles className="w-3.5 h-3.5 fill-blue-600/10" />
            <span>Empowering Careers, Building Futures</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Your Journey.
            <br />
            <span className="text-blue-600">Our Platform.</span>
          </h1>

          {/* Paragraph */}
          <p className="text-sm md:text-base text-slate-500 leading-relaxed max-w-xl">
            PlaceMux is a leading placement and assessment platform that connects students, colleges, and companies. Assess skills, discover opportunities, and build successful careers together.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 transition-all text-sm flex items-center gap-2 cursor-pointer"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 transition-all text-sm flex items-center gap-2 cursor-pointer"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <a
              href="#features"
              className="px-6 py-3.5 bg-white border border-slate-200 text-slate-700 hover:text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition-all text-sm flex items-center gap-2 shadow-sm"
            >
              Learn More <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>

        {/* Right Column (Student Image with floating badges & connector lines) */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 flex items-center justify-center relative py-6"
        >
          <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center">
            {/* Organic light blue background blob */}
            <div className="absolute inset-4 bg-sky-50/80 rounded-[40%_60%_70%_30%_/_40%_50%_60%_50%] filter blur-sm -z-10" />

            {/* SVG Dotted Curved Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none -z-5" viewBox="0 0 100 100" fill="none">
              {/* Path to top-left (Graduation Cap) */}
              <path d="M 38 42 Q 22 35, 12 25" stroke="#93c5fd" strokeWidth="0.75" strokeDasharray="3 3" className="animate-dash-path" />
              {/* Path to top-right (Briefcase) */}
              <path d="M 62 42 Q 78 35, 88 25" stroke="#c084fc" strokeWidth="0.75" strokeDasharray="3 3" className="animate-dash-path" />
              {/* Path to bottom-left (College) */}
              <path d="M 38 58 Q 22 65, 12 75" stroke="#86efac" strokeWidth="0.75" strokeDasharray="3 3" className="animate-dash-path" />
              {/* Path to bottom-right (Users) */}
              <path d="M 62 58 Q 78 65, 88 75" stroke="#fde047" strokeWidth="0.75" strokeDasharray="3 3" className="animate-dash-path" />
            </svg>

            {/* Main students image */}
            <div className="w-[78%] h-[78%] rounded-[30%_70%_70%_30%_/_30%_30%_70%_70%] overflow-hidden border-4 border-white shadow-xl bg-white flex items-center justify-center">
              <img
                src={studentsHero}
                alt="PlaceMux Students"
                className="w-full h-full object-cover scale-105"
              />
            </div>

            {/* Floating Badges */}
            {/* Top-Left: Graduation Cap */}
            <div className="absolute top-[8%] left-[2%] animate-float-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 p-0.5 shadow-md flex items-center justify-center border border-white">
                <div className="w-full h-full rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                  <GraduationCap className="w-5.5 h-5.5" />
                </div>
              </div>
            </div>

            {/* Top-Right: Briefcase */}
            <div className="absolute top-[8%] right-[2%] animate-float-2">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 p-0.5 shadow-md flex items-center justify-center border border-white">
                <div className="w-full h-full rounded-2xl bg-purple-600 flex items-center justify-center text-white">
                  <Briefcase className="w-5.5 h-5.5" />
                </div>
              </div>
            </div>

            {/* Bottom-Left: College/School */}
            <div className="absolute bottom-[8%] left-[2%] animate-float-3">
              <div className="w-12 h-12 rounded-2xl bg-green-50 p-0.5 shadow-md flex items-center justify-center border border-white">
                <div className="w-full h-full rounded-2xl bg-green-600 flex items-center justify-center text-white">
                  <Building className="w-5.5 h-5.5" />
                </div>
              </div>
            </div>

            {/* Bottom-Right: Users */}
            <div className="absolute bottom-[8%] right-[2%] animate-float-4">
              <div className="w-12 h-12 rounded-2xl bg-yellow-50 p-0.5 shadow-md flex items-center justify-center border border-white">
                <div className="w-full h-full rounded-2xl bg-yellow-600 flex items-center justify-center text-white">
                  <Users className="w-5.5 h-5.5" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. Feature Row (Below Hero) */}
      <section className="bg-white/40 border-y border-slate-100/80 backdrop-blur-sm relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* Card 1: Secure & Reliable */}
            <div className="flex items-center gap-5 py-4 md:py-0 md:px-6 first:pl-0">
              <div className="w-16 h-16 rounded-2xl bg-blue-50/70 border border-blue-100/40 flex items-center justify-center text-blue-600 shrink-0">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Secure & Reliable</h3>
                <p className="text-sm text-slate-500 mt-1 leading-normal">Your data and privacy are our top priority.</p>
              </div>
            </div>

            {/* Card 2: Smart Assessments */}
            <div className="flex items-center gap-5 py-4 md:py-0 md:px-6">
              <div className="w-16 h-16 rounded-2xl bg-green-50/70 border border-green-100/40 flex items-center justify-center text-green-600 shrink-0">
                <TrendingUp className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Smart Assessments</h3>
                <p className="text-sm text-slate-500 mt-1 leading-normal">AI-powered assessments for accurate insights.</p>
              </div>
            </div>

            {/* Card 3: Stronger Connections */}
            <div className="flex items-center gap-5 py-4 md:py-0 md:px-6">
              <div className="w-16 h-16 rounded-2xl bg-purple-50/70 border border-purple-100/40 flex items-center justify-center text-purple-600 shrink-0">
                <Network className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Stronger Connections</h3>
                <p className="text-sm text-slate-500 mt-1 leading-normal">Bringing students, colleges, and companies together.</p>
              </div>
            </div>

            {/* Card 4: Better Opportunities */}
            <div className="flex items-center gap-5 py-4 md:py-0 md:px-6 last:pr-0">
              <div className="w-16 h-16 rounded-2xl bg-yellow-50/70 border border-yellow-100/40 flex items-center justify-center text-yellow-600 shrink-0">
                <Target className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Better Opportunities</h3>
                <p className="text-sm text-slate-500 mt-1 leading-normal">Discover the right opportunities to grow your career.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3.5 About PlaceMux Section */}
      <section className="py-20 max-w-7xl mx-auto px-6 w-full relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100/50 text-blue-600 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" /> About PlaceMux
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
              Bridging the Gap Between <span className="text-blue-600">Talent</span> and <span className="text-blue-600">Opportunity</span>
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              PlaceMux is a state-of-the-art placement and assessment platform built to transform how students start their careers, how colleges run recruitment cycles, and how companies hire top candidates.
            </p>
            <p className="text-base text-slate-600 leading-relaxed">
              By combining AI-driven proctoring, secure credential verification, and granular DPDP-compliant consent systems, we create a transparent ecosystem where skill meets demand.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-white/85 border border-slate-100 p-6 rounded-2xl shadow-sm text-center space-y-2 hover:translate-y-[-2px] transition-transform">
              <span className="block text-4xl font-extrabold text-blue-600">98%</span>
              <span className="text-sm font-semibold text-slate-800">Placement Rate</span>
              <p className="text-xs text-slate-500">Accelerating campus placement workflows globally.</p>
            </div>
            <div className="bg-white/85 border border-slate-100 p-6 rounded-2xl shadow-sm text-center space-y-2 hover:translate-y-[-2px] transition-transform">
              <span className="block text-4xl font-extrabold text-green-600">10k+</span>
              <span className="text-sm font-semibold text-slate-800">Verified Offers</span>
              <p className="text-xs text-slate-500">Connecting genuine jobs with vetted skills.</p>
            </div>
            <div className="bg-white/85 border border-slate-100 p-6 rounded-2xl shadow-sm text-center space-y-2 hover:translate-y-[-2px] transition-transform">
              <span className="block text-4xl font-extrabold text-purple-600">250+</span>
              <span className="text-sm font-semibold text-slate-800">Top Corporates</span>
              <p className="text-xs text-slate-500">Hiring partners actively seeking fresh talent.</p>
            </div>
            <div className="bg-white/85 border border-slate-100 p-6 rounded-2xl shadow-sm text-center space-y-2 hover:translate-y-[-2px] transition-transform">
              <span className="block text-4xl font-extrabold text-yellow-600">100%</span>
              <span className="text-sm font-semibold text-slate-800">DPDP Compliant</span>
              <p className="text-xs text-slate-500">Full candidate control over profile visibility.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Placement Features Section */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-6 w-full">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Placement Features</h2>
          <p className="text-slate-500 text-base mt-3 max-w-2xl mx-auto">
            Our platform provides enterprise-grade, highly specialized tools optimized for every stage of your campus recruitment campaign.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: <Shield className="w-6 h-6 text-blue-600" />,
              title: "DPDP Compliance",
              desc: "Granular consent controls enabling students to manage exactly who sees their academic and personal details.",
            },
            {
              icon: <Sparkles className="w-6 h-6 text-green-600" />,
              title: "AI Evaluations",
              desc: "Proctored assessments with automated face tracking, sound detection, and instant performance metrics.",
            },
            {
              icon: <Network className="w-6 h-6 text-purple-600" />,
              title: "Unified Sync",
              desc: "Seamless connectivity linking college placement departments, corporate HR desks, and student portals.",
            },
            {
              icon: <GraduationCap className="w-6 h-6 text-sky-600" />,
              title: "Targeted Matches",
              desc: "Intelligent role recommendation engines mapping student skill matrices directly to job specifications.",
            },
          ].map((f, i) => (
            <div
              key={i}
              className="bg-white/80 border border-slate-100/70 p-8 rounded-2xl shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all flex flex-col items-start gap-5"
            >
              <div className="w-12 h-12 bg-white rounded-xl border border-slate-100 flex items-center justify-center shadow-sm shrink-0">
                {f.icon}
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-lg">{f.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Simple 3-Step Workflows Section */}
      <section id="how-it-works" className="py-20 bg-white/30 border-y border-slate-100/60 max-w-7xl mx-auto px-6 rounded-3xl mb-20 w-full">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Simple 3-Step Workflows</h2>
          <p className="text-slate-500 text-base mt-3 max-w-2xl mx-auto">
            Our streamlined flow makes it easy for candidates to go from verification to assessment and successful hiring.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Create & Verify",
              desc: "Build your student or company profile. Credentials and college degrees are authenticated directly by the campus placement cell for immediate verification.",
            },
            {
              step: "02",
              title: "Smart Assessment",
              desc: "Take adaptive cognitive, coding, and verbal communication assessments with built-in AI proctoring to generate your verified skills badge.",
            },
            {
              step: "03",
              title: "Match & Hire",
              desc: "Get discovered by verified corporate recruiters who query specific student skills and shortlist matching candidates instantly.",
            },
          ].map((step, idx) => (
            <div
              key={idx}
              className="relative bg-white/75 border border-slate-100/60 p-8 rounded-2xl shadow-sm flex flex-col items-start gap-4 hover:translate-y-[-2px] transition-transform"
            >
              <span className="text-5xl font-black text-blue-600/10 leading-none">{step.step}</span>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-lg">{step.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Contact & About scroll anchors (Optional target destinations) */}
      <div id="about" className="h-0 w-0" />
      <div id="contact" className="h-0 w-0" />

      {/* 7. Footer */}
      <footer className="bg-slate-50 border-t border-slate-100 mt-auto w-full">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <svg className="w-8 h-8" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 8C10.6863 8 8 10.6863 8 14V22C8 25.3137 10.6863 28 14 28H15V8H14Z" fill="#2563EB" />
                <path d="M15 8H20C24.4183 8 28 11.5817 28 16C28 20.4183 24.4183 24 20 24H15V8Z" fill="#3B82F6" />
                <circle cx="20" cy="16" r="3" fill="#EFF6FF" />
              </svg>
              <span className="text-xl font-bold text-slate-900 tracking-tight">PlaceMux</span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Empowering talent. Connecting opportunities. PlaceMux brings students, colleges, and companies together to build a brighter future.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-blue-600 transition-colors"
                aria-label="LinkedIn"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-blue-500 transition-colors"
                aria-label="Twitter"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-pink-600 transition-colors"
                aria-label="Instagram"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-red-600 transition-colors"
                aria-label="YouTube"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li>
                <Link to="/login" className="hover:text-blue-600 transition-colors">
                  For Students
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600 transition-colors">
                  For Colleges
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600 transition-colors">
                  For Companies
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li>
                <a href="#about" className="hover:text-blue-600 transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-blue-600 transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4">Support</h4>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li>
                <a href="#" className="hover:text-blue-600 transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600 transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-6 py-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2025 PlaceMux. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
