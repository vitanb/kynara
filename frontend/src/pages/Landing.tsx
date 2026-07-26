import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import {
  ShieldCheck, GitBranch, Eye, Zap, ArrowRight, Check, X, Send,
  Lock, LineChart, Network,
} from "lucide-react";

const features = [
  { icon: ShieldCheck, tint: "#6D5EF6", title: "Real-time authorization", desc: "Every tool call is evaluated against your policy tree in <5 ms before the agent acts — allow, deny, or escalate to a human.", span: "lg:col-span-2 lg:row-span-1" },
  { icon: GitBranch, tint: "#1D9E75", title: "Fine-grained RBAC + ABAC", desc: "Least-privilege scopes by org, role, environment, and argument — with JIT grants for elevation.", span: "" },
  { icon: Eye, tint: "#B9770B", title: "Tamper-evident audit", desc: "A SHA-256 hash-chained log of every decision, actor, and outcome — replayable and audit-ready.", span: "" },
  { icon: Network, tint: "#6D5EF6", title: "MCP Gateway", desc: "Front any MCP server and authorize every tool call per agent, with least-privilege discovery — no agent code changes.", span: "lg:col-span-2" },
  { icon: Zap, tint: "#C4377E", title: "Guardrails & auto-revoke", desc: "Spend limits, rate caps, and behavioral thresholds that revoke a runaway agent automatically.", span: "" },
  { icon: Lock, tint: "#334155", title: "SSO & agent identity", desc: "SAML 2.0, OIDC, SCIM, and Okta agent-identity sync out of the box.", span: "" },
  { icon: LineChart, tint: "#5A4FD1", title: "Live observability", desc: "Decision dashboards, per-agent risk scores, and cost attribution.", span: "lg:col-span-2" },
];

const stats = [
  { value: "<5ms", label: "Median policy decision" },
  { value: "99.99%", label: "Uptime SLA" },
  { value: "10M+", label: "Decisions / month" },
];

const stack = ["LangChain", "LangGraph", "CrewAI", "AutoGen", "OpenAI", "Anthropic", "MCP"];

const steps = [
  { n: "01", title: "Register agents", desc: "Give each AI agent an identity, supervision mode, and scoped role." },
  { n: "02", title: "Author policies", desc: "Allow / deny / require-approval on any action, argument, or context." },
  { n: "03", title: "Enforce & audit", desc: "Every call is checked at the tool boundary and hash-chained for evidence." },
];

export default function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [contactState, setContactState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  function openContact() {
    setContactOpen(true);
    setContactState("idle");
    setForm({ name: "", email: "", company: "", message: "" });
  }

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    setContactState("sending");
    try {
      await api.post("/api/v1/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        message: `Company: ${form.company.trim()}\n\n${form.message.trim()}`,
      });
      setContactState("sent");
    } catch {
      setContactState("error");
    }
  }

  const navLink = "text-sm font-medium text-ink-300 hover:text-ink-50 transition-colors";

  return (
    <div className="min-h-screen overflow-x-hidden font-sans" style={{ background: "var(--s0-page)", color: "var(--s0-text)" }}>
      {/* ── Nav ─────────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-40 backdrop-blur-md" style={{ background: "rgba(247,247,251,0.8)", borderBottom: "1px solid var(--s0-border)" }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" className="w-8 h-8 rounded-lg" alt="Kynara" />
            <span className="font-extrabold text-ink-50 text-lg tracking-tight">Kynara</span>
          </div>
          <div className="hidden md:flex items-center gap-7">
            <a href="#features" className={navLink}>Features</a>
            <a href="/solutions/financial-services" className={navLink}>Solutions</a>
            <a href="/design-partners" className={navLink}>Design partners</a>
            <Link to="/docs" className={navLink}>Docs</Link>
            <a href="/security" className={navLink}>Security</a>
            <a href="/blog/" className={navLink}>Blog</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-ink-300 hover:text-ink-50 transition-colors hidden sm:block">Sign in</Link>
            <button onClick={openContact}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white px-4 py-2 rounded-xl transition-all hover:opacity-90"
              style={{ background: "var(--s0-accent)", boxShadow: "var(--s0-btn-hover)" }}>
              Book a demo
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero (asymmetric) ───────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-10 lg:pt-24 lg:pb-16 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: "var(--s0-accent-subtle)", color: "var(--s0-accent-text)", border: "1px solid var(--s0-accent-ring)" }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--s0-accent)" }} />
            The permission control plane for AI agents
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-ink-50 leading-[1.05] tracking-tight mb-6">
            Control what your<br />AI agents are<br />
            <span style={{ background: "linear-gradient(120deg,#6D5EF6,#9B8CFF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>allowed to do.</span>
          </h1>
          <p className="text-lg text-ink-300 leading-relaxed mb-8 max-w-md">
            Kynara decides — in real time, before an agent acts — what it can do, on whose behalf, and under what conditions. RBAC + ABAC policies, human approval, and a tamper-evident audit log.
          </p>
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <button onClick={openContact}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ background: "var(--s0-accent)", boxShadow: "var(--s0-btn-hover)" }}>
              Book a demo <ArrowRight className="w-4 h-4" />
            </button>
            <Link to="/signup"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold transition-all hover:border-accent-500"
              style={{ background: "var(--s0-card)", color: "var(--s0-text)", border: "1px solid var(--s0-border-card)" }}>
              Start free
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ink-400">
            {["Fail-closed by default", "Non-escalation guarantee", "SOC 2 · EU AI Act ready"].map((t) => (
              <span key={t} className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5" style={{ color: "#1D9E75" }} /> {t}</span>
            ))}
          </div>
        </div>

        {/* Hero visual — a live decision card */}
        <div className="relative">
          <div className="absolute -inset-6 rounded-[2rem] opacity-60" style={{ background: "radial-gradient(60% 60% at 70% 20%, rgba(109,94,246,0.18), transparent 70%)" }} />
          <div className="relative card p-5" style={{ boxShadow: "var(--s0-shadow-hover)" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-50">
                <span className="w-2 h-2 rounded-full" style={{ background: "var(--s0-accent)" }} /> Decision engine
              </div>
              <span className="text-[10px] font-mono text-ink-400">hash-chained</span>
            </div>
            <div className="rounded-xl p-3 mb-3 font-mono text-xs" style={{ background: "var(--s0-card-elevated)" }}>
              <div className="text-ink-400">POST <span style={{ color: "var(--s0-accent-text)" }}>/decisions/check</span></div>
              <div className="pl-3 mt-1 text-ink-300">"action": <span style={{ color: "#1D9E75" }}>"payments.refund.issue"</span></div>
              <div className="pl-3 text-ink-300">"amount_usd": <span style={{ color: "#B9770B" }}>89.00</span></div>
            </div>
            {[
              { a: "crm.contacts.read", who: "crm-assistant", v: "allow", c: "#1D9E75", bg: "rgba(29,158,117,0.12)" },
              { a: "payments.refund.issue", who: "slack-support-agent", v: "require approval", c: "#5A4FD1", bg: "var(--s0-accent-subtle)" },
              { a: "infra.deploy.prod", who: "ci-agent", v: "deny", c: "#C4377E", bg: "rgba(196,55,126,0.12)" },
            ].map((r) => (
              <div key={r.a} className="flex items-center justify-between py-2.5 text-xs" style={{ borderTop: "1px solid var(--s0-border)" }}>
                <div className="min-w-0">
                  <div className="font-mono text-ink-100 truncate">{r.a}</div>
                  <div className="text-ink-400 text-[10px] mt-0.5">{r.who}</div>
                </div>
                <span className="font-bold px-2.5 py-1 rounded-full shrink-0 ml-2" style={{ color: r.c, background: r.bg }}>{r.v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stack strip ─────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pb-14">
        <div className="text-center text-xs font-semibold uppercase tracking-widest text-ink-400 mb-4">Works with your agent stack</div>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {stack.map((s) => (
            <span key={s} className="text-sm font-bold text-ink-300">{s}</span>
          ))}
        </div>
      </section>

      {/* ── Bento features ──────────────────────────────────────────────────── */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-ink-50 tracking-tight mb-3">Everything a control plane needs</h2>
          <p className="text-ink-300">Identity tells you who an agent is. Kynara decides what it's allowed to do — and proves it.</p>
        </div>
        <div className="grid lg:grid-cols-3 gap-4 auto-rows-fr">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className={`card-hover p-6 ${f.span}`}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.tint}1a`, border: `1px solid ${f.tint}33` }}>
                  <Icon className="w-5 h-5" style={{ color: f.tint }} />
                </div>
                <h3 className="text-ink-50 font-bold text-base mb-1.5">{f.title}</h3>
                <p className="text-sm text-ink-300 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="rounded-3xl p-8 lg:p-12" style={{ background: "var(--s0-card)", border: "1px solid var(--s0-border-card)" }}>
          <h2 className="text-3xl font-extrabold text-ink-50 tracking-tight mb-2">Up and running in an hour</h2>
          <p className="text-ink-300 mb-10">Drop-in via SDK or the MCP Gateway — no changes to your agents.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={s.n} className="relative">
                <div className="text-4xl font-extrabold mb-3" style={{ color: "var(--s0-accent-ring)" }}>{s.n}</div>
                <h3 className="text-ink-50 font-bold mb-1.5">{s.title}</h3>
                <p className="text-sm text-ink-300 leading-relaxed">{s.desc}</p>
                {i < steps.length - 1 && <ArrowRight className="hidden md:block absolute top-4 -right-4 w-5 h-5 text-ink-400" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center card p-6">
              <div className="text-3xl lg:text-4xl font-extrabold text-ink-50 tracking-tight" style={{ background: "linear-gradient(120deg,#6D5EF6,#9B8CFF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{s.value}</div>
              <div className="text-xs text-ink-400 mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="rounded-3xl px-8 py-14 lg:px-16 text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#5A4FD1,#8B6DFF)" }}>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-3 tracking-tight">Ready to govern your AI agents?</h2>
          <p className="text-white/80 mb-8 max-w-md mx-auto">We're onboarding design partners running agents in production. Book a 30-minute call.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={openContact} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-white transition-all hover:opacity-90" style={{ color: "#5A4FD1" }}>
              Book a demo <ArrowRight className="w-4 h-4" />
            </button>
            <a href="/design-partners" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white transition-all" style={{ background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.25)" }}>
              Become a design partner
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="max-w-6xl mx-auto px-6 py-10" style={{ borderTop: "1px solid var(--s0-border)" }}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-400">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" className="w-6 h-6 rounded-md" alt="Kynara" />
            <span className="font-semibold text-ink-300">Kynara</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-ink-200 transition-colors">Features</a>
            <a href="/design-partners" className="hover:text-ink-200 transition-colors">Design partners</a>
            <Link to="/docs" className="hover:text-ink-200 transition-colors">Docs</Link>
            <a href="/security" className="hover:text-ink-200 transition-colors">Security</a>
            <a href="/compare/" className="hover:text-ink-200 transition-colors">Compare</a>
            <Link to="/login" className="hover:text-ink-200 transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>

      {/* ── Contact modal ───────────────────────────────────────────────────── */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(27,29,40,0.45)", backdropFilter: "blur(3px)" }} onClick={() => setContactOpen(false)}>
          <div className="w-full max-w-md rounded-2xl p-7 relative" style={{ background: "var(--s0-card)", border: "1px solid var(--s0-border-card)", boxShadow: "var(--s0-shadow-hover)" }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setContactOpen(false)} className="absolute top-4 right-4 text-ink-400 hover:text-ink-100 transition-colors"><X className="w-5 h-5" /></button>
            {contactState === "sent" ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-4" style={{ background: "rgba(29,158,117,0.14)" }}>
                  <Check className="w-6 h-6" style={{ color: "#1D9E75" }} />
                </div>
                <div className="text-xl font-bold text-ink-50 mb-2">We'll be in touch</div>
                <p className="text-sm text-ink-300 mb-6">Thanks — we'll reach out within one business day.</p>
                <button onClick={() => setContactOpen(false)} className="text-sm font-semibold px-5 py-2.5 rounded-lg text-white" style={{ background: "var(--s0-accent)" }}>Close</button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <img src="/logo.svg" className="w-6 h-6 rounded-md" alt="Kynara" />
                  <span className="font-bold text-ink-50 text-sm">Kynara</span>
                </div>
                <h2 className="text-xl font-bold text-ink-50 mb-1">Book a demo</h2>
                <p className="text-sm text-ink-300 mb-5">Tell us about your agents and we'll set up a call.</p>
                <form onSubmit={submitContact} className="space-y-3">
                  <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
                  <input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
                  <input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="input" />
                  <textarea placeholder="What are your agents doing?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} className="input" />
                  {contactState === "error" && <p className="text-xs" style={{ color: "#C4377E" }}>Something went wrong. Please try again.</p>}
                  <button type="submit" disabled={contactState === "sending"}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60"
                    style={{ background: "var(--s0-accent)", boxShadow: "var(--s0-btn-hover)" }}>
                    <Send className="w-3.5 h-3.5" />
                    {contactState === "sending" ? "Sending…" : "Request demo"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
