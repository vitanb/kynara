import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { ArrowRight, Check, X, Send, ChevronDown } from "lucide-react";

/* ── Near-monochrome. The only color is the verdict itself. ── */
const PAPER = "#F5F6F8";
const INK = "#0B1220";
const SLATE = "#565D6B";
const FAINT = "#8A909C";
const LINE = "rgba(11,18,32,0.10)";
const HAIR = "rgba(11,18,32,0.06)";
const MONO = "ui-monospace, 'SF Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

const productMenu = [
  { label: "Authorization engine", desc: "ABAC decisions on every action", href: "/#how" },
  { label: "MCP Gateway", desc: "Proxy & govern tool calls", href: "/use-cases/mcp" },
  { label: "Approvals & audit", desc: "Human-in-the-loop + hash-chained log", href: "/security" },
  { label: "OWASP / MITRE coverage", desc: "Mapped agent security controls", href: "/compliance/owasp-ai-exchange" },
  { label: "Live demo", desc: "Refund → manager approval", href: "/demo/refund-approval" },
];
const solutionsMenu = [
  { label: "Financial services", desc: "Refunds, payouts, trading agents", href: "/solutions/financial-services" },
  { label: "Healthcare", desc: "PHI-safe agent actions", href: "/solutions/healthcare" },
  { label: "Security operations", desc: "Agentic SOC guardrails", href: "/solutions/security-operations" },
  { label: "DevOps & engineering", desc: "Deploy, infra, CI agents", href: "/solutions/devops-engineering" },
];

const guarantees = [
  { k: "Fail-closed", d: "If the control plane can't be reached, agents lose access. An outage shrinks capability — it never expands it." },
  { k: "Non-escalation", d: "An agent's permissions are the intersection of its own and the human who dispatched it. It can never exceed that person." },
  { k: "Tamper-evident", d: "Every decision is appended to a SHA-256 hash-chained log. Alter one entry and the chain breaks — provable to an auditor." },
];

export default function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [contactState, setContactState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [menu, setMenu] = useState<null | "product" | "solutions">(null);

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

  return (
    <div className="kx min-h-screen overflow-x-hidden" style={{ background: PAPER, color: INK, fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        .kx-mono{font-family:${MONO};font-feature-settings:"liga" 0}
        .kx-primary{background:${INK};color:#fff;transition:transform .12s, box-shadow .15s;box-shadow:0 1px 2px rgba(11,18,32,.25)}
        .kx-primary:hover{box-shadow:0 8px 22px rgba(11,18,32,.28);transform:translateY(-1px)}
        .kx-ghost{color:${INK};border:1px solid ${LINE};background:transparent;transition:border-color .15s, background .15s}
        .kx-ghost:hover{border-color:${INK};background:rgba(11,18,32,0.03)}
        .kx-navlink{color:${SLATE};transition:color .15s}
        .kx-navlink:hover{color:${INK}}
        .kx-menu-item{transition:background .12s}
        .kx-menu-item:hover{background:rgba(11,18,32,0.04)}
        .kx-input{width:100%;background:#fff;border:1px solid ${LINE};border-radius:10px;padding:11px 14px;font-size:14px;color:${INK};font-family:inherit;transition:border-color .15s, box-shadow .15s}
        .kx-input::placeholder{color:${FAINT}}
        .kx-input:focus{outline:none;border-color:${INK};box-shadow:0 0 0 3px rgba(11,18,32,.08)}
        .kx-foot-link{color:${SLATE};transition:color .15s}
        .kx-foot-link:hover{color:${INK}}
        .kx *:focus-visible{outline:2px solid ${INK};outline-offset:2px;border-radius:4px}
        .kx-rise{animation:kxRise .55s cubic-bezier(.16,.84,.44,1) both}
        @keyframes kxRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion: reduce){.kx-rise{animation:none}}
      `}</style>

      {/* ── Nav — slim ───────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-40" style={{ background: "rgba(245,246,248,0.82)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", borderBottom: `1px solid ${HAIR}` }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" className="w-7 h-7 rounded-md" alt="Kynara" />
            <span className="font-bold text-[17px] tracking-tight" style={{ color: INK }}>Kynara</span>
          </div>
          <div className="hidden md:flex items-center gap-7 text-sm font-medium">
            <div className="relative" onMouseEnter={() => setMenu("product")} onMouseLeave={() => setMenu(null)}>
              <button className="kx-navlink inline-flex items-center gap-1">Platform <ChevronDown className="w-3.5 h-3.5" style={{ transform: menu === "product" ? "rotate(180deg)" : "none", transition: "transform .15s" }} /></button>
              {menu === "product" && (
                <div className="absolute left-0 top-full pt-3 z-50">
                  <div className="w-72 p-2" style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 14, boxShadow: "0 20px 44px rgba(11,18,32,0.14)" }}>
                    {productMenu.map((m) => (
                      <a key={m.label} href={m.href} className="kx-menu-item block px-3 py-2.5 rounded-lg">
                        <div className="text-sm font-semibold" style={{ color: INK }}>{m.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: FAINT }}>{m.desc}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="relative" onMouseEnter={() => setMenu("solutions")} onMouseLeave={() => setMenu(null)}>
              <button className="kx-navlink inline-flex items-center gap-1">Solutions <ChevronDown className="w-3.5 h-3.5" style={{ transform: menu === "solutions" ? "rotate(180deg)" : "none", transition: "transform .15s" }} /></button>
              {menu === "solutions" && (
                <div className="absolute left-0 top-full pt-3 z-50">
                  <div className="w-72 p-2" style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 14, boxShadow: "0 20px 44px rgba(11,18,32,0.14)" }}>
                    {solutionsMenu.map((m) => (
                      <a key={m.label} href={m.href} className="kx-menu-item block px-3 py-2.5 rounded-lg">
                        <div className="text-sm font-semibold" style={{ color: INK }}>{m.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: FAINT }}>{m.desc}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <a href="/security" className="kx-navlink">Security</a>
            <Link to="/docs" className="kx-navlink">Docs</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="kx-navlink text-sm font-medium hidden sm:block">Sign in</Link>
            <button onClick={openContact} className="kx-primary text-sm font-semibold px-4 py-2 rounded-lg">Book a briefing</button>
          </div>
        </div>
      </nav>

      {/* ── Hero: one idea, the verdict is the hero ──────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 pt-20 lg:pt-28 text-center">
        <div className="kx-mono text-xs tracking-[0.2em] uppercase mb-6" style={{ color: FAINT }}>AI-agent authorization &amp; audit</div>
        <h1 className="text-[40px] lg:text-[58px] font-extrabold leading-[1.04] tracking-tight" style={{ color: INK, letterSpacing: "-0.03em" }}>
          Your agents can act.<br />Kynara decides <span style={{ borderBottom: `3px solid ${INK}` }}>if they may.</span>
        </h1>
        <p className="text-lg leading-relaxed mt-6 max-w-xl mx-auto" style={{ color: SLATE }}>
          Every action an AI agent takes — a refund, a deploy, an email — is authorized in real time against your policy, or held for a human. Enforced outside the model, where a prompt injection can't reach it, and written to a tamper-evident log.
        </p>
      </section>

      {/* ── Signature: the decision console ──────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-6 mt-12 kx-rise">
        <div style={{ background: "linear-gradient(180deg,#0E1626,#090D17)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 70px rgba(11,18,32,0.30)" }}>
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="kx-mono text-xs flex items-center gap-2" style={{ color: "#9AA6BC" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#F5B547" }} /> kynara · decision engine
            </div>
            <div className="kx-mono text-[11px]" style={{ color: "#5C6780" }}>evaluating</div>
          </div>
          <div className="kx-mono text-[13px] px-5 py-5 space-y-1.5" style={{ color: "#C7D0E0" }}>
            <div><span style={{ color: "#5C6780" }}>agent&nbsp;&nbsp;&nbsp;</span> slack-support-agent</div>
            <div><span style={{ color: "#5C6780" }}>action&nbsp;&nbsp;</span> payments.refund.issue</div>
            <div><span style={{ color: "#5C6780" }}>args&nbsp;&nbsp;&nbsp;&nbsp;</span> amount=$4,200 · recipient=external</div>
            <div><span style={{ color: "#5C6780" }}>context&nbsp;</span> <span style={{ color: "#F5B547" }}>⚠ untrusted input seen this session</span></div>
          </div>
          <div className="px-5 py-5" style={{ borderTop: "1px solid rgba(255,255,255,0.07)", background: "rgba(245,181,71,0.06)" }}>
            <div className="kx-mono text-xl font-bold tracking-tight" style={{ color: "#F5B547" }}>REQUIRE APPROVAL</div>
            <div className="kx-mono text-xs mt-1" style={{ color: "#8A93A8" }}>→ routed to finance-manager · agent paused · nothing executed</div>
          </div>
          <div className="kx-mono text-[11px] px-5 py-3 flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.07)", color: "#5C6780" }}>
            <span>0x9f3ac1 appended</span>
            <span style={{ color: "#56D364" }}>chain intact ✓</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <button onClick={openContact} className="kx-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold">
            Book a security briefing <ArrowRight className="w-4 h-4" />
          </button>
          <a href="/security" className="kx-ghost inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold">
            Read the security overview
          </a>
        </div>
        <p className="text-center text-sm mt-4" style={{ color: FAINT }}>Works across LangChain, CrewAI, MCP, and agents you built yourself.</p>
      </section>

      {/* ── Three guarantees — typographic, no cards ─────────────────────────── */}
      <section id="how" className="max-w-5xl mx-auto px-6 mt-28">
        <div className="kx-mono text-xs tracking-[0.2em] uppercase mb-8" style={{ color: FAINT }}>What you can take to the board</div>
        <div className="grid md:grid-cols-3 gap-px" style={{ background: LINE }}>
          {guarantees.map((g) => (
            <div key={g.k} className="p-7" style={{ background: PAPER }}>
              <div className="kx-mono text-xs tracking-widest uppercase mb-3" style={{ color: INK }}>{g.k}</div>
              <p className="text-[15px] leading-relaxed" style={{ color: SLATE }}>{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── The control line — encodes the real flow ─────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 mt-24">
        <div className="kx-mono text-xs tracking-[0.2em] uppercase mb-6" style={{ color: FAINT }}>One decision, on every action</div>
        <div className="kx-mono text-sm flex flex-wrap items-center gap-x-3 gap-y-3" style={{ color: INK }}>
          <span className="px-3 py-2 rounded-md" style={{ border: `1px solid ${LINE}` }}>agent action</span>
          <span style={{ color: FAINT }}>→</span>
          <span className="px-3 py-2 rounded-md" style={{ border: `1px solid ${LINE}` }}>evaluate · rbac ∩ abac + context</span>
          <span style={{ color: FAINT }}>→</span>
          <span className="px-3 py-2 rounded-md" style={{ border: `1px solid ${LINE}` }}>
            <span style={{ color: "#15803D" }}>allow</span> · <span style={{ color: "#B45309" }}>hold</span> · <span style={{ color: "#B42318" }}>deny</span>
          </span>
          <span style={{ color: FAINT }}>→</span>
          <span className="px-3 py-2 rounded-md" style={{ border: `1px solid ${LINE}` }}>hash-chained log</span>
        </div>
      </section>

      {/* ── Compliance strip ─────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 mt-20">
        <div className="py-6" style={{ borderTop: `1px solid ${HAIR}`, borderBottom: `1px solid ${HAIR}` }}>
          <div className="kx-mono text-xs tracking-wide text-center" style={{ color: SLATE }}>
            Mapped to SOC&nbsp;2 CC-series · EU AI Act Article&nbsp;12 · OWASP LLM Top&nbsp;10 · MITRE ATLAS
          </div>
        </div>
      </section>

      {/* ── Close ────────────────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 mt-24 mb-28 text-center">
        <h2 className="text-3xl lg:text-[40px] font-extrabold tracking-tight" style={{ color: INK, letterSpacing: "-0.02em" }}>See it stop your riskiest agent action.</h2>
        <p className="mt-4 max-w-lg mx-auto" style={{ color: SLATE }}>A 30-minute briefing for security teams. Bring one of your agents; we'll model it live and show you the audit trail.</p>
        <div className="mt-8">
          <button onClick={openContact} className="kx-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-lg text-sm font-semibold">
            Book a security briefing <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── Footer — slim ────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: `1px solid ${HAIR}` }}>
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5" style={{ color: FAINT }}>
            <img src="/logo.svg" className="w-5 h-5 rounded" alt="Kynara" />
            <span className="font-semibold" style={{ color: SLATE }}>Kynara</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a href="/security" className="kx-foot-link">Security</a>
            <Link to="/docs" className="kx-foot-link">Docs</Link>
            <a href="/compare/" className="kx-foot-link">Compare</a>
            <a href="/blog/" className="kx-foot-link">Blog</a>
            <Link to="/login" className="kx-foot-link">Sign in</Link>
          </div>
        </div>
      </footer>

      {/* ── Contact modal ───────────────────────────────────────────────────── */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(11,18,32,0.5)", backdropFilter: "blur(2px)" }} onClick={() => setContactOpen(false)}>
          <div className="w-full max-w-md p-7 relative" style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 18, boxShadow: "0 30px 60px rgba(11,18,32,0.30)" }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setContactOpen(false)} className="absolute top-4 right-4" style={{ color: FAINT }} aria-label="Close"><X className="w-5 h-5" /></button>
            {contactState === "sent" ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-4" style={{ background: "rgba(21,128,61,0.10)" }}>
                  <Check className="w-6 h-6" style={{ color: "#15803D" }} />
                </div>
                <div className="text-xl font-bold mb-2" style={{ color: INK }}>Request received</div>
                <p className="text-sm mb-6" style={{ color: SLATE }}>We'll reach out within one business day to schedule your briefing.</p>
                <button onClick={() => setContactOpen(false)} className="kx-primary text-sm font-semibold px-5 py-2.5 rounded-lg">Close</button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <img src="/logo.svg" className="w-6 h-6 rounded-md" alt="Kynara" />
                  <span className="font-bold text-sm" style={{ color: INK }}>Kynara</span>
                </div>
                <h2 className="text-xl font-bold mb-1" style={{ color: INK }}>Book a security briefing</h2>
                <p className="text-sm mb-5" style={{ color: SLATE }}>Tell us about your agents and we'll set up a 30-minute call.</p>
                <form onSubmit={submitContact} className="space-y-3">
                  <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="kx-input" />
                  <input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="kx-input" />
                  <input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="kx-input" />
                  <textarea placeholder="What are your agents doing today?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} className="kx-input" />
                  {contactState === "error" && <p className="text-xs" style={{ color: "#B42318" }}>Something went wrong. Please try again.</p>}
                  <button type="submit" disabled={contactState === "sending"} className="kx-primary w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold disabled:opacity-60">
                    <Send className="w-3.5 h-3.5" />
                    {contactState === "sending" ? "Sending…" : "Request briefing"}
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
