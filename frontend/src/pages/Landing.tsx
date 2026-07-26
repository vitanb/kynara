import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { ArrowRight, Check, X, Send, Copy, ChevronDown } from "lucide-react";

const GLOSS = { background: "linear-gradient(180deg,#3A3A40 0%,#161619 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 1px 2px rgba(0,0,0,0.35)" } as const;

const GLASS_MENU = { background: "rgba(255,255,255,0.72)", backdropFilter: "blur(28px) saturate(180%)", WebkitBackdropFilter: "blur(28px) saturate(180%)", border: "1px solid var(--s0-border-card)", boxShadow: "0 20px 50px rgba(15,23,42,0.14)" } as const;

const productMenu = [
  { label: "Authorization engine", desc: "ABAC decisions on every action", href: "/#capabilities" },
  { label: "MCP Gateway", desc: "Proxy & govern tool calls", href: "/use-cases/mcp" },
  { label: "Approvals & audit", desc: "Human-in-the-loop + hash-chained log", href: "/security" },
  { label: "OWASP / MITRE coverage", desc: "Mapped agent security controls", href: "/compliance/owasp-ai-exchange" },
  { label: "Live demo", desc: "Refund → manager approval", href: "/demo/refund-approval" },
  { label: "Docs & quickstart", desc: "Integrate in minutes", href: "/quickstart" },
];

const solutionsMenu = [
  { label: "Financial services", desc: "Refunds, payouts, trading agents", href: "/solutions/financial-services" },
  { label: "Healthcare", desc: "PHI-safe agent actions", href: "/solutions/healthcare" },
  { label: "Security operations", desc: "Agentic SOC guardrails", href: "/solutions/security-operations" },
  { label: "DevOps & engineering", desc: "Deploy, infra, CI agents", href: "/solutions/devops-engineering" },
  { label: "Manufacturing", desc: "OT / supply-chain agents", href: "/solutions/manufacturing" },
];

const stack = ["LangChain", "LangGraph", "CrewAI", "AutoGen", "OpenAI", "Anthropic", "MCP"];

const security = [
  { n: "01", title: "Fail-closed by default", desc: "If the control plane is unreachable, agents lose access rather than gaining it." },
  { n: "02", title: "Non-escalation guarantee", desc: "An agent can never exceed the permissions of the human who dispatched it." },
  { n: "03", title: "Tamper-evident audit", desc: "SHA-256 hash-chained log of every decision — SOC 2 and EU AI Act ready." },
  { n: "04", title: "Self-host or cloud", desc: "Source-available (BSL 1.1). Run the full stack in your own VPC or let us host it." },
];

export default function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [contactState, setContactState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [menu, setMenu] = useState<null | "product" | "solutions">(null);

  function openContact() {
    setContactOpen(true);
    setContactState("idle");
    setForm({ name: "", email: "", company: "", message: "" });
  }
  function copyCmd() {
    navigator.clipboard?.writeText("pip install kynara-sdk");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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

  // Reusable decision-card visual
  const DecisionCard = () => (
    <div className="card p-5" style={{ boxShadow: "var(--s0-shadow-hover)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-50">
          <span className="w-2 h-2 rounded-full bg-black" /> Decision engine
        </div>
        <span className="text-[10px] font-mono text-ink-400">hash-chained</span>
      </div>
      {[
        { a: "crm.contacts.read", who: "crm-assistant", v: "allow", c: "#15803D", bg: "#DCFCE7" },
        { a: "payments.refund.issue", who: "slack-support-agent", v: "require approval", c: "#92400E", bg: "#FEF3C7" },
        { a: "infra.deploy.prod", who: "ci-agent", v: "deny", c: "#B91C1C", bg: "#FEE2E2" },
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
  );

  // A numbered capability row (Scalekit-style), alternating sides
  function Capability({ n, kicker, title, body, visual, flip }: {
    n: string; kicker: string; title: React.ReactNode; body: string; visual: React.ReactNode; flip?: boolean;
  }) {
    return (
      <div className="grid lg:grid-cols-2 gap-12 items-center py-14">
        <div className={flip ? "lg:order-2" : ""}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-mono font-bold text-ink-50">{n}</span>
            <span className="text-xs font-semibold uppercase tracking-widest text-ink-400">{kicker}</span>
          </div>
          <h3 className="text-2xl lg:text-3xl font-extrabold text-ink-50 tracking-tight mb-3">{title}</h3>
          <p className="text-ink-300 leading-relaxed max-w-md">{body}</p>
        </div>
        <div className={flip ? "lg:order-1" : ""}>{visual}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden font-sans" style={{ background: "var(--s0-page)", color: "var(--s0-text)" }}>
      {/* ── Nav ─────────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-40 backdrop-blur-md" style={{ background: "rgba(255,255,255,0.85)", borderBottom: "1px solid var(--s0-border)" }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" className="w-8 h-8 rounded-lg" alt="Kynara" />
            <span className="font-extrabold text-ink-50 text-lg tracking-tight">Kynara</span>
          </div>
          <div className="hidden md:flex items-center gap-7">
            <div className="relative" onMouseEnter={() => setMenu("product")} onMouseLeave={() => setMenu(null)}>
              <button className={navLink + " inline-flex items-center gap-1"}>
                Product <ChevronDown className="w-3.5 h-3.5" style={{ transform: menu === "product" ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
              </button>
              {menu === "product" && (
                <div className="absolute left-0 top-full pt-3 z-50">
                  <div className="w-72 rounded-2xl p-2" style={GLASS_MENU}>
                    {productMenu.map((m) => (
                      <a key={m.label} href={m.href} className="block px-3 py-2.5 rounded-xl hover:bg-black/[0.04] transition-colors">
                        <div className="text-sm font-semibold text-ink-50">{m.label}</div>
                        <div className="text-xs text-ink-400 mt-0.5">{m.desc}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="relative" onMouseEnter={() => setMenu("solutions")} onMouseLeave={() => setMenu(null)}>
              <button className={navLink + " inline-flex items-center gap-1"}>
                Solutions <ChevronDown className="w-3.5 h-3.5" style={{ transform: menu === "solutions" ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
              </button>
              {menu === "solutions" && (
                <div className="absolute left-0 top-full pt-3 z-50">
                  <div className="w-72 rounded-2xl p-2" style={GLASS_MENU}>
                    {solutionsMenu.map((m) => (
                      <a key={m.label} href={m.href} className="block px-3 py-2.5 rounded-xl hover:bg-black/[0.04] transition-colors">
                        <div className="text-sm font-semibold text-ink-50">{m.label}</div>
                        <div className="text-xs text-ink-400 mt-0.5">{m.desc}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <a href="/design-partners" className={navLink}>Design partners</a>
            <Link to="/docs" className={navLink}>Docs</Link>
            <a href="/security" className={navLink}>Security</a>
            <a href="/blog/" className={navLink}>Blog</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-ink-300 hover:text-ink-50 transition-colors hidden sm:block">Sign in</Link>
            <button onClick={openContact} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white px-4 py-2 rounded-lg transition-all hover:opacity-95" style={GLOSS}>
              Book a demo
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-8 lg:pt-28 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-8" style={{ background: "var(--s0-accent-subtle)", color: "var(--s0-text)", border: "1px solid var(--s0-border-card)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
          Authorization &amp; audit for AI agents
        </div>
        <h1 className="text-5xl lg:text-[68px] font-extrabold text-ink-50 leading-[1.02] tracking-tight mb-6">
          Control what your agents<br />are <span className="italic font-black">allowed to do.</span>
        </h1>
        <p className="text-lg lg:text-xl text-ink-300 leading-relaxed max-w-2xl mx-auto mb-8">
          Kynara decides — in real time, before an agent acts — what it can do, on whose behalf, and under what conditions. RBAC + ABAC policies, human approval, and a tamper-evident audit log.
        </p>

        {/* CLI snippet */}
        <div className="max-w-md mx-auto mb-8">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-sm" style={{ background: "#0B0B0C", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 24px rgba(0,0,0,0.18)" }}>
            <span className="text-[#8B949E]">$</span>
            <span className="flex-1 text-left text-[#E6EDF3]">pip install kynara-sdk</span>
            <button onClick={copyCmd} className="text-[#8B949E] hover:text-white transition-colors" aria-label="Copy">
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button onClick={openContact} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-95" style={GLOSS}>
            Book a demo <ArrowRight className="w-4 h-4" />
          </button>
          <Link to="/docs" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold transition-all hover:border-black" style={{ background: "#fff", color: "var(--s0-text)", border: "1px solid var(--s0-border-card)" }}>
            Read the docs
          </Link>
        </div>

        <div className="text-xs font-semibold uppercase tracking-widest text-ink-400 mb-3">Works with your agent stack</div>
        <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          {stack.map((s) => <span key={s} className="text-sm font-bold text-ink-300">{s}</span>)}
        </div>
      </section>

      {/* ── Numbered capabilities ───────────────────────────────────────────── */}
      <section id="capabilities" className="max-w-6xl mx-auto px-6 pt-10 divide-y" style={{ borderColor: "var(--s0-border)" } as React.CSSProperties}>
        <div className="max-w-2xl py-8">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-ink-50 tracking-tight">
            One control plane between your agents<br />and <span className="italic">everything they touch.</span>
          </h2>
        </div>

        <Capability n="01" kicker="Authorization" flip
          title={<>Decide every action, <span className="italic">before it runs.</span></>}
          body="A decision API returns allow, deny, or require_approval for every tool call in under 5 ms — evaluated against RBAC + ABAC policies and runtime context, outside the LLM where a prompt injection can't reach it."
          visual={<DecisionCard />} />

        <Capability n="02" kicker="Least privilege"
          title={<>Scoped per call, <span className="italic">not per agent.</span></>}
          body="Grant the minimum an agent needs — by org, role, environment, and even argument. The non-escalation guarantee means an agent can never exceed the human who dispatched it."
          visual={
            <div className="card p-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-ink-400 mb-3">Granted scopes · slack-support-agent</div>
              <div className="flex flex-wrap gap-2">
                {["crm:contacts.read", "slack.message.send", "payments.refund.issue"].map((s) => (
                  <span key={s} className="font-mono text-xs px-2.5 py-1 rounded-md" style={{ background: "var(--s0-card-elevated)", color: "var(--s0-text)" }}>{s}</span>
                ))}
              </div>
              <div className="mt-4 pt-4 text-xs text-ink-400" style={{ borderTop: "1px solid var(--s0-border)" }}>
                Effective set = agent roles ∩ dispatching user roles
              </div>
            </div>
          } />

        <Capability n="03" kicker="MCP Gateway" flip
          title={<>Front any MCP server, <span className="italic">no code changes.</span></>}
          body="Point your agent at the Kynara gateway instead of the raw MCP server. Every tool call is authorized per agent, and agents only see the tools they're allowed to use — least-privilege discovery, built in."
          visual={
            <div className="card p-6 font-mono text-xs">
              <div className="text-ink-400">agent → <span className="text-ink-100">kynara gateway</span> → mcp server</div>
              <div className="mt-3 space-y-1.5">
                <div className="flex justify-between"><span className="text-ink-100">list_tools</span><span className="text-emerald-600">3 of 9 visible</span></div>
                <div className="flex justify-between"><span className="text-ink-100">send_email</span><span style={{ color: "#B91C1C" }}>denied · untrusted input</span></div>
                <div className="flex justify-between"><span className="text-ink-100">read_ticket</span><span className="text-emerald-600">allowed</span></div>
              </div>
            </div>
          } />

        <Capability n="04" kicker="Audit"
          title={<>Prove every action, <span className="italic">to any auditor.</span></>}
          body="Every decision — allow, deny, or require_approval — is appended to a SHA-256 hash-chained, append-only log. Alter one entry and the chain breaks. Queryable, exportable, and mapped to SOC 2 and EU AI Act Article 12."
          visual={
            <div className="card p-6 font-mono text-xs space-y-2">
              {["decision.recorded · require_approval", "approval.approved · by manager", "payments.refund.issue · executed"].map((l, i) => (
                <div key={l} className="flex items-center gap-2">
                  <span className="text-ink-400">0x{(9138 + i * 771).toString(16)}</span>
                  <span className="text-ink-100 truncate">{l}</span>
                </div>
              ))}
              <div className="pt-2 text-emerald-600" style={{ borderTop: "1px solid var(--s0-border)" }}>✓ chain intact</div>
            </div>
          } />
      </section>

      {/* ── Security ────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl lg:text-4xl font-extrabold text-ink-50 tracking-tight mb-2">Built for production.</h2>
        <p className="text-ink-300 mb-10">Enterprise-grade from day one — every layer covered.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {security.map((s) => (
            <div key={s.n} className="card p-6">
              <div className="text-sm font-mono font-bold text-ink-400 mb-3">{s.n}</div>
              <h3 className="text-ink-50 font-bold mb-1.5">{s.title}</h3>
              <p className="text-sm text-ink-300 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="rounded-3xl px-8 py-16 lg:px-16 text-center" style={{ background: "linear-gradient(180deg,#1A1A1E 0%,#000000 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
          <h2 className="text-3xl lg:text-5xl font-extrabold text-white tracking-tight mb-4">Start governing your agents.</h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto">Onboarding design partners running agents in production. Book a 30-minute call.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={openContact} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-white transition-all hover:opacity-90" style={{ color: "#0A0A0A" }}>
              Book a demo <ArrowRight className="w-4 h-4" />
            </button>
            <a href="/design-partners" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white transition-all" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)" }}>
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
            <a href="#capabilities" className="hover:text-ink-100 transition-colors">Product</a>
            <a href="/design-partners" className="hover:text-ink-100 transition-colors">Design partners</a>
            <Link to="/docs" className="hover:text-ink-100 transition-colors">Docs</Link>
            <a href="/security" className="hover:text-ink-100 transition-colors">Security</a>
            <a href="/compare/" className="hover:text-ink-100 transition-colors">Compare</a>
            <Link to="/login" className="hover:text-ink-100 transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>

      {/* ── Contact modal ───────────────────────────────────────────────────── */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }} onClick={() => setContactOpen(false)}>
          <div className="w-full max-w-md rounded-2xl p-7 relative" style={{ background: "rgba(255,255,255,0.72)", border: "1px solid var(--s0-border-card)", boxShadow: "var(--s0-shadow-hover)", backdropFilter: "blur(28px) saturate(180%)", WebkitBackdropFilter: "blur(28px) saturate(180%)" }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setContactOpen(false)} className="absolute top-4 right-4 text-ink-400 hover:text-ink-100 transition-colors"><X className="w-5 h-5" /></button>
            {contactState === "sent" ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-4" style={{ background: "#DCFCE7" }}>
                  <Check className="w-6 h-6" style={{ color: "#15803D" }} />
                </div>
                <div className="text-xl font-bold text-ink-50 mb-2">We'll be in touch</div>
                <p className="text-sm text-ink-300 mb-6">Thanks — we'll reach out within one business day.</p>
                <button onClick={() => setContactOpen(false)} className="text-sm font-semibold px-5 py-2.5 rounded-lg text-white" style={GLOSS}>Close</button>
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
                  {contactState === "error" && <p className="text-xs" style={{ color: "#B91C1C" }}>Something went wrong. Please try again.</p>}
                  <button type="submit" disabled={contactState === "sending"} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60" style={GLOSS}>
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
