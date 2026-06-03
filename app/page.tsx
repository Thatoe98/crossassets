"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useInView, useScroll, useTransform } from "framer-motion"
import { MapPin, TrendingUp, Shield, ChevronRight, Building2, Globe, BarChart3, Users, ArrowRight, Lock, CheckCircle2 } from "lucide-react"

const STATS = [
  { value: 93, label: "Properties Tracked", suffix: "+" },
  { value: 8,  label: "Bangkok Zones",       suffix: "" },
  { value: 9,  label: "Buyer Profiles",      suffix: "" },
  { value: 100, label: "Data Points/Property", suffix: "+" },
]

const SERVICES = [
  {
    icon: MapPin,
    title: "Property Sourcing",
    description: "We identify and vet properties across Bangkok's highest-yield corridors — from Sukhumvit to Bang Na — so you only see the ones worth your time.",
  },
  {
    icon: BarChart3,
    title: "Investment Intelligence",
    description: "Every listing comes pre-analysed: gross yield, liquidity rating, foreign quota status, best-hold period, and a full risk breakdown.",
  },
  {
    icon: Users,
    title: "Buyer Profile Matching",
    description: "We score each property across nine buyer archetypes — rental investor, working professional, family, luxury — and match clients to their ideal fit.",
  },
  {
    icon: Shield,
    title: "Due Diligence & Advisory",
    description: "We dig into legal structure, developer track record, completion timelines, and market trends before presenting any recommendation.",
  },
]

const ZONES = [
  { name: "Sukhumvit", desc: "High-end expat corridor, strong rental demand" },
  { name: "CBD / Silom", desc: "Business district, premium yields" },
  { name: "Rama 9 / RCA", desc: "Emerging hub, rapid capital growth" },
  { name: "Bang Na", desc: "Affordable entry, infrastructure upside" },
  { name: "Thonburi", desc: "Riverside living, undervalued pockets" },
  { name: "Lat Phrao", desc: "Local demand, long-hold potential" },
  { name: "Upcountry", desc: "Resort markets, lifestyle properties" },
  { name: "Outer Bangkok", desc: "Commuter zones, price-to-yield play" },
]

const WHY_US = [
  "Independent — we work for buyers, not developers",
  "Bilingual advisory (Thai, English, Myanmar)",
  "Full scorecard on every property, no exceptions",
  "Direct access to off-market and pre-launch deals",
  "Ongoing post-purchase support and market updates",
]

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = Math.ceil(target / 60)
    const timer = setInterval(() => {
      start = Math.min(start + step, target)
      setCount(start)
      if (start >= target) clearInterval(timer)
    }, 18)
    return () => clearInterval(timer)
  }, [inView, target])

  return <span ref={ref}>{count}{suffix}</span>
}

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-60px" })
  const Icon = service.icon
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative bg-white/5 hover:bg-white/8 border border-white/10 hover:border-[#C9A84C]/40 rounded-2xl p-7 transition-all duration-300"
    >
      <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center mb-5">
        <Icon className="w-5 h-5 text-[#C9A84C]" />
      </div>
      <h3 className="text-lg font-bold text-white mb-3">{service.title}</h3>
      <p className="text-white/55 text-sm leading-relaxed">{service.description}</p>
    </motion.div>
  )
}

export default function LandingPage() {
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef })
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"])

  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <div className="min-h-screen bg-[#080C14] overflow-x-hidden text-white">

      {/* Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#080C14]/95 backdrop-blur border-b border-white/8" : ""}`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#C9A84C] rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#080C14]" />
            </div>
            <span className="font-bold text-lg tracking-tight">Cross Assets</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {[["#services","Services"],["#coverage","Coverage"],["#why-us","Why Us"]].map(([href, label]) => (
              <a key={href} href={href} className="text-sm text-white/60 hover:text-white transition-colors duration-200">
                {label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/map"
              className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#D4B55A] text-[#080C14] px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <MapPin className="w-3.5 h-3.5" />
              Property Map
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "64px 64px" }}
        />
        {/* Gold glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#C9A84C] opacity-[0.06] blur-[120px] rounded-full pointer-events-none" />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-[#C9A84C]/10 border border-[#C9A84C]/25 rounded-full px-4 py-1.5 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-10"
          >
            Bangkok Real Estate Intelligence
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black leading-[1.08] tracking-tight mb-7"
          >
            We Find the
            <br />
            <span className="text-[#C9A84C]">Right Property.</span>
            <br />
            Every Time.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/50 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            Cross Assets is Bangkok&apos;s independent property intelligence agency — helping investors, expats, and international buyers make confident decisions in Thailand&apos;s most competitive market.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/map"
              className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#D4B55A] text-[#080C14] px-8 py-4 rounded-xl text-base font-bold transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <MapPin className="w-5 h-5" />
              Explore Our Listings
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
            <a
              href="#services"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/15 text-white px-8 py-4 rounded-xl text-base font-semibold transition-all duration-200"
            >
              Our Services
              <ChevronRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-px border border-white/8 rounded-2xl overflow-hidden bg-white/8"
          >
            {STATS.map((s) => (
              <div key={s.label} className="bg-[#080C14] px-6 py-6 text-center">
                <div className="text-3xl font-black text-[#C9A84C] mb-1.5">
                  <Counter target={s.value} suffix={s.suffix} />
                </div>
                <div className="text-white/40 text-xs font-medium tracking-wide">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* About / Mission */}
      <section className="py-28 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-5">
              <div className="w-6 h-px bg-[#C9A84C]" />
              Who We Are
            </div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight mb-6">
              Intelligence-First
              <br />
              <span className="text-[#C9A84C]">Property Agency</span>
            </h2>
            <p className="text-white/55 text-base leading-relaxed mb-5">
              Most agents show you what&apos;s available. We show you what&apos;s worth buying. Every property in our database is researched, scored, and stress-tested — before it ever reaches you.
            </p>
            <p className="text-white/55 text-base leading-relaxed">
              We cover Bangkok&apos;s full investment landscape: from high-yield Sukhumvit condos to emerging Rama 9 towers, Bang Na commuter plays, and Thonburi riverside gems. Our advisory spans rental, resale, and lifestyle — tailored to your specific goal.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              { icon: TrendingUp, title: "Yield-First",    desc: "Every property scored on gross yield, liquidity and rental upside" },
              { icon: Globe,      title: "International",  desc: "Serving buyers from Myanmar, Singapore, Europe and beyond" },
              { icon: Shield,     title: "Independent",    desc: "No developer tie-ups — our loyalty is always to the buyer" },
              { icon: Building2,  title: "Full Coverage",  desc: "93+ properties tracked across all major Bangkok corridors" },
            ].map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="bg-white/5 border border-white/8 rounded-xl p-5"
              >
                <Icon className="w-5 h-5 text-[#C9A84C] mb-3" />
                <div className="text-sm font-bold text-white mb-1">{title}</div>
                <div className="text-xs text-white/45 leading-relaxed">{desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 px-6 bg-white/[0.02] border-y border-white/6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-5">
              <div className="w-6 h-px bg-[#C9A84C]" />
              What We Do
              <div className="w-6 h-px bg-[#C9A84C]" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              Full-Spectrum
              <br />
              <span className="text-[#C9A84C]">Property Services</span>
            </h2>
            <p className="text-white/45 text-lg max-w-xl mx-auto">
              From first search to final signature — we cover every stage of the property journey.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SERVICES.map((s, i) => <ServiceCard key={s.title} service={s} index={i} />)}
          </div>
        </div>
      </section>

      {/* Zone Coverage */}
      <section id="coverage" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-14"
          >
            <div className="inline-flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-5">
              <div className="w-6 h-px bg-[#C9A84C]" />
              Coverage
            </div>
            <h2 className="text-4xl md:text-5xl font-black">
              Bangkok, Cover to Cover
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ZONES.map((z, i) => (
              <motion.div
                key={z.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="group border border-white/8 hover:border-[#C9A84C]/30 rounded-xl p-5 transition-all duration-250"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
                  <span className="text-sm font-bold text-white">{z.name}</span>
                </div>
                <p className="text-xs text-white/40 leading-relaxed">{z.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Cross Assets */}
      <section id="why-us" className="py-24 px-6 bg-white/[0.02] border-y border-white/6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-5">
              <div className="w-6 h-px bg-[#C9A84C]" />
              Why Us
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-8">
              The difference
              <br />
              <span className="text-[#C9A84C]">is in the detail</span>
            </h2>
            <div className="space-y-4">
              {WHY_US.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#C9A84C] shrink-0 mt-0.5" />
                  <span className="text-white/70 text-sm leading-relaxed">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative bg-gradient-to-br from-[#C9A84C]/10 to-transparent border border-[#C9A84C]/20 rounded-3xl p-10"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#C9A84C] opacity-[0.04] blur-3xl rounded-full" />
            <blockquote className="relative">
              <div className="text-5xl text-[#C9A84C]/30 font-black leading-none mb-4">&ldquo;</div>
              <p className="text-white/80 text-lg leading-relaxed font-medium mb-6">
                In Bangkok&apos;s fast-moving market, most buyers are working with incomplete information. We fix that — before you commit a single baht.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C]/20 border border-[#C9A84C]/30 flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Cross Assets Team</div>
                  <div className="text-xs text-white/40">Bangkok Property Intelligence</div>
                </div>
              </div>
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest uppercase mb-7">
              <div className="w-6 h-px bg-[#C9A84C]" />
              Start Here
              <div className="w-6 h-px bg-[#C9A84C]" />
            </div>
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              Ready to find your
              <br />
              <span className="text-[#C9A84C]">next Bangkok property?</span>
            </h2>
            <p className="text-white/45 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Browse 93+ pre-analysed properties on our live intelligence map. Every pin carries full yield data, risk notes, and buyer fit scores.
            </p>
            <Link
              href="/map"
              className="inline-flex items-center gap-3 bg-[#C9A84C] hover:bg-[#D4B55A] text-[#080C14] px-10 py-5 rounded-xl text-base font-bold transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <MapPin className="w-5 h-5" />
              Open Property Map
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#C9A84C] rounded-lg flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5 text-[#080C14]" />
            </div>
            <span className="font-bold text-white">Cross Assets</span>
            <span className="text-white/25 text-sm ml-1">Bangkok Real Estate Intelligence</span>
          </div>
          <p className="text-white/25 text-sm text-center">
            Verify all data independently before transacting. Property market data is for advisory purposes only.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/map" className="text-sm text-white/40 hover:text-white transition-colors">Map</Link>
            <Link href="/admin" className="text-sm text-white/40 hover:text-white transition-colors flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
