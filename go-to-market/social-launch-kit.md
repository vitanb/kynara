# Kynara — Social Launch Kit (X + Reddit)

Goal: land 3–5 design partners running action-taking agents in production. Voice: founder, first person, no hype (HN-style honesty). Every post ends in a low-friction design-partner ask, never a hard sell.

Fill these placeholders before posting:
- `@HANDLE` — your X handle
- `[sandbox]` — https://kynaraai.com (or sandbox URL)
- `[docs]` — https://kynaraai.com/docs.html
- `[repo]` — GitHub URL
- `[demo]` — https://kynaraai.com/demo/refund-approval

---

## X — Profile setup

**Bio (pick one, ≤160 chars):**
1. `Building Kynara — authorization & audit for AI agents that take real actions. Allow / deny / require-approval per action. Identity says who; we say what. [link]`
2. `Kynara: the permission control plane for AI agents. Least privilege, human approval, tamper-evident audit for every agent action. Founder. [link]`

**Pinned:** the launch thread below.

---

## X — Pinned launch thread (the story)

1/
Agents can now call real APIs — refund a customer, merge a PR, post to Slack, move money.
The hard part isn't capability anymore. It's control.
An access token isn't a permission model. So we built Kynara. 🧵

2/
The uncomfortable truth: most "agent governance" today is just identity. You authenticate the agent, hand it a token, and hope.
But once it has credentials, nothing decides whether *this specific action, right now, in this context* should be allowed.

3/
And the decision-maker is an LLM. "Just prompt it not to" isn't a control.
A prompt injection or a confused tool chain can talk a well-meaning agent into doing something it should never do. You can't fix an authorization problem with a better system prompt.

4/
So Kynara sits *outside* the model.
Your agent (or a gateway in front of it) asks a decision API — subject, action, resource, context — and gets back allow / deny / require_approval *before* the side effect runs.

5/
What that buys you:
• Least privilege per action (refund ≤ $50, this customer — not "issue refunds")
• Non-escalation: an agent can never exceed the human who dispatched it
• Human-in-the-loop on high-risk actions
• SHA-256 hash-chained audit — tamper-evident, SOC 2 / EU AI Act ready

6/
Two ways to enforce, no rewrite required:
• SDK (Python/TS) with decorators + LangChain/LangGraph/CrewAI/AutoGen callbacks
• An MCP gateway that authorizes every tool call and only advertises tools an agent is allowed to use

7/
Things we got wrong first:
We failed *open* on engine timeouts "for availability." Wrong call for a control plane. It's fail-*closed* now.
And natural-language policies were a dead end — everything is structured requests so the decision is auditable.

8/
It's source-available (BSL 1.1) — self-host and read the whole thing. SDKs are MIT.
Live demo of a Slack agent refund → manager approval: [demo]

9/
I'm looking for a few design partners running agents that take real actions in prod.
Free, founder-led, hands-on. You shape the roadmap.
If your agent can spend money or touch prod, I'd love to talk — reply or DM.
[sandbox] · [docs] · [repo]

---

## X — First-week standalone posts (space 1–2/day)

**A — the one-liner**
Identity tells you *who* an agent is. It says nothing about what it's allowed to *do*.
That gap is where every "the agent did WHAT?" story comes from.

**B — concrete failure**
"Scope the API token" works until you need:
refunds under $50, only during business hours, and anything to an external recipient goes to a human.
You can't express that as a token scope. That's the gap Kynara fills.

**C — prompt injection**
Prompt injection can make your agent *try* a bad action.
It can't change what an authorization engine *outside the model* receives.
Decisions made at the tool boundary on structured data > "please ignore previous instructions."

**D — build-in-public**
Shipped taint tracking today: if an agent reads untrusted input (a web page, an email), its permissions automatically downgrade for the rest of that session.
Read-the-web-then-wire-money is exactly the chain you want to break.

**E — the audit angle**
EU AI Act Article 12 wants tamper-evident logs of what autonomous systems did.
Ordinary app logs don't cut it — they're editable.
A hash-chained log does: change one past entry and the chain breaks. That's what we log for every decision.

**F — poll (engagement)**
How are you handling permissions for agents that take real actions?
▢ Scoped API tokens
▢ Prompt instructions
▢ A policy engine (OPA/Cerbos)
▢ Nothing yet 😅

**G — design-partner CTA (repeat weekly, reworded)**
Looking for 3–5 design partners: teams running agents that spend money, touch prod, or act on customer data.
Free, hands-on, founder-led. You get least-privilege + approvals + audit; I get your hard edge cases.
DMs open.

---

## Reddit — discussion-framed posts (NOT launches)

Reddit punishes ads. Each is a genuine question that happens to mention Kynara once, at the end, disclosed as the author. Post to one sub at a time, space them out, reply to every comment.

### r/AI_Agents  &  r/LocalLLaMA
**Title:** How are you handling *permissions* for agents that take real actions (not just retrieval)?

**Body:**
Most agent examples stop at "retrieve and answer." But once an agent can refund a customer, merge a PR, or send email, retrieval isn't the risky part — the *action* is.

I keep seeing three approaches and none feel complete:
1. Scope the API token — too coarse; can't express "refund ≤ $50, business hours, external recipients need approval."
2. Prompt the model to behave — not a control; one injection and it's gone.
3. A policy engine like OPA/Cerbos — great at evaluating a rule, but you still have to build agent identity, non-escalation, approvals, and an audit trail around it.

How are you all doing this in production? Specifically curious about: enforcing least privilege at the tool boundary, keeping an agent from exceeding the user who dispatched it, and human approval for high-risk actions.

(Full disclosure: I'm building an open/source-available take on this called Kynara, so I'm biased — but I genuinely want to know what's working for people before I over-fit to my own assumptions. Happy to share what we landed on if useful.)

### r/mcp
**Title:** Authorizing MCP tool calls per-action — least-privilege tool discovery + allow/deny/approve?

**Body:**
MCP made it trivial for an agent to call your tools. It didn't come with a permission model.

I've been putting a gateway in front of MCP servers that (a) only advertises the tools a given agent is allowed to use (least-privilege discovery) and (b) authorizes every call — allow / deny / require_approval — on structured args before it runs, with a tamper-evident log.

Curious how others in the MCP ecosystem are thinking about this. Are you gating at the server, the client, or a proxy in between? What breaks?

(I'm building this as Kynara — source-available — so flag my bias, but I'm after real-world MCP security patterns, not a pitch.)

### r/netsec  (most skeptical — lead with threat model, zero marketing)
**Title:** Threat model for authorizing AI-agent actions outside the LLM (feedback wanted)

**Body:**
Premise: you cannot make authorization decisions *inside* a model you don't trust. Prompt injection and tool-chain confusion mean the LLM will occasionally *attempt* actions it shouldn't. So the enforcement point has to sit outside the model, at the tool/API boundary, and evaluate structured requests — not natural language.

The properties I've been designing toward: fail-closed, non-escalation (agent ⊆ dispatching user), per-argument constraints, human approval for high-risk actions, and a hash-chained audit log so tampering is detectable.

Where would you attack this? Specifically the trust boundary between the agent and the enforcement point, and the case where the agent controls the arguments it submits for evaluation.

(Building this as Kynara, source-available under BSL 1.1 — happy to share the design, but I mostly want holes poked in the model.)

---

## Posting schedule (design-partner sprint, ~2 weeks)

Week 1
- Mon: X profile + pinned launch thread.
- Tue: Show HN (use go-to-market/HackerNews-post.md), 8–10am ET; be present 3 hrs.
- Wed: X post A; r/AI_Agents discussion post.
- Thu: X post C; r/mcp discussion post.
- Fri: X post D (build-in-public).

Week 2
- Mon: X post B; r/LocalLLaMA discussion post.
- Tue: X post E (audit/EU AI Act).
- Wed: r/netsec threat-model post (only after you're comfortable answering hard questions live).
- Thu: X poll (post F).
- Fri: X design-partner CTA (post G) + recap of the week's best reply/insight.

Rules of engagement (all channels): reply to everything fast, concede good criticism, never argue, disclose you're the founder, never ask for upvotes.
