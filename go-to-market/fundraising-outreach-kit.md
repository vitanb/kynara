# Kynara — Outreach Kit (July 2026)

Every asset below is written to be sent as-is, then personalized in one line.
Attach or link: the 3-min narrated demo (problem → OWASP → console), the live
sandbox, and the design-partner page.

---

## 1. The one-liner (use everywhere, identically)

> Kynara is the permission control plane for AI agents — every tool call gets a
> deterministic allow, deny, or human-approval decision, made outside the model,
> with a tamper-evident audit trail.

## 2. The teaser paragraph (for intros, DMs, application forms)

> Companies are giving AI agents real permissions — refunds, deploys, emails —
> on API keys that unlock everything. Guardrails inspect the *content* of
> requests; nobody governs the *agent itself*. Kynara is IAM for agents: roles
> and scopes per agent, ABAC policies on the actual tool-call arguments (a $49
> refund auto-approves, a $500 one pauses for a human), non-escalation past the
> dispatching user, and a hash-chained audit log mapped to OWASP AI Exchange,
> MITRE ATLAS, and the EU AI Act. Live product, integrates in an afternoon (one
> decorator or an MCP gateway URL), design partners onboarding now.

## 3. Cold email — angels & pre-seed funds

**Subject:** IAM for AI agents — live product, design partners onboarding

> Hi {{name}},
>
> You backed {{their relevant investment}}, so you've seen what happens when a
> new class of actor gets credentials before it gets governance. That's AI
> agents right now: full-access API keys, no roles, no approval gate, no audit.
>
> I'm building Kynara — the permission control plane for AI agents. Every tool
> call becomes a policy decision: allow, deny, or pause for a human. Decided
> outside the model (prompt injection can't talk its way past it), with
> conditions on the actual arguments — refund amount, email recipient — and a
> hash-chained audit log that maps to OWASP AI Exchange and the EU AI Act.
>
> Live product, real console, 3-minute demo: {{demo link}}. Design partners are
> onboarding; raising a pre-seed to convert them into the first paid cohort.
>
> Worth 20 minutes this week or next?
>
> — Vitan
> kynaraai.com

*Personalization rule: replace line one with a genuine reference to their
portfolio or writing. Never send with the placeholder.*

## 4. Forwardable blurb (give this to people offering warm intros)

> Vitan is building Kynara (kynaraai.com) — think "Okta for AI agents": per-agent
> roles and scopes, runtime policy decisions on every tool call
> (allow/deny/require-human-approval), and a tamper-evident audit log for AI
> Act/SOC 2. The agent-security category just took $390M+ around RSA, but
> everyone's building detection; Kynara is the authorization layer. Product is
> live with design partners onboarding. He's raising a pre-seed — want an intro?

## 5. YC application crib (reuse verbatim where it fits)

- **What do you do?** — the one-liner above.
- **Why this / why you?** Platform-infra engineer; built the permission and
  audit systems teams depend on. Started building an agent, realized the
  permission layer didn't exist, and that every team was hand-rolling
  if-statements around tool calls. Built the layer instead.
- **What's new / why now?** Agents crossed from suggesting to *acting* in the
  last 18 months. OWASP's AI Exchange now explicitly prescribes deterministic
  external mechanisms over model-internal guardrails; the EU AI Act requires
  effective human oversight and logging. The compliance clock and the capability
  curve crossed this year.
- **Competitors and what you understand that they don't?** Guardrails
  (NeMo, Prompt Security) make content-derived decisions — "does this look
  dangerous?" Kynara makes identity-derived decisions — "is this agent entitled
  to this action, for this user, right now?" A content filter can't enforce
  "agent A may refund $100, agent B may not," because in its worldview there is
  no agent A. Identity platforms (Oak, Entra) know who the agent is but don't
  decide per-call; we are the decision.
- **Traction:** live product; design-partner program filling; demo + sandbox
  public; decisions API, approvals, audit chain, compliance evidence all
  shipped.

## 6. Cadence

- Day 0: send. Day 4: one-line bump with a new proof point (new design partner,
  PH launch, feature ship). Day 10: final note with the demo video link and
  close the loop. Never more than three touches.
- Batch outreach in waves of 8–10 so you can A/B the subject line and keep
  calendars sane.
- Every call ends with: "Who else should see this?" — the agent-security
  investor pool is small and they all talk.

*Not legal or financial advice — have counsel review your SAFE/round docs.*
