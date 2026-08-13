# RAG Pipeline with Kynara Governance — Architecture

Companion document to `rag-kynara-architecture.drawio`. It describes an end-to-end Retrieval-Augmented Generation (RAG) pipeline in which an AI agent can both **read** and **write** to backing systems, with Kynara acting as the authorization and audit control plane. Two worked examples follow: querying a database (read) and updating a database (write).

The core design principle is a clean split between *retrieval/generation* (getting the model a good answer) and *action governance* (deciding whether the agent is actually allowed to do the thing it proposes). Retrieval makes the model smart; Kynara makes it safe.

---

## Component responsibilities

### 1 · Ingress

**Identity Provider (OIDC / SAML).** The source of truth for *who* is making the request — both the human user and the agent's own non-human identity. It issues the tokens and identity attributes (user, role, department, tenant, clearance) that Kynara later evaluates for attribute-based access control (ABAC). No identity here means no trustworthy authorization downstream.

**Client / Upstream App.** The entry point — a chat UI, an internal service, or another agent — that submits the user's question or an automated request. It holds no policy logic; it only carries the caller's credentials.

**API Gateway.** The front door for all traffic. It authenticates the caller, enforces rate limits and quotas, terminates TLS, applies WAF rules, and routes to the orchestrator. It stops malformed or unauthenticated traffic before it ever reaches the model — but it does *not* understand agent actions; it governs HTTP, not tool calls.

### 2 · RAG Orchestration

**RAG Orchestrator / Agent.** The brain of the pipeline (e.g. LangChain, LangGraph, a custom agent loop). It plans the work: screen the input, embed the query, retrieve context, call the LLM, and — critically — decide which *tools* or *database actions* to invoke to satisfy the request. It proposes actions; it must never be the thing that authorizes them. That separation is what prevents a compromised or manipulated prompt from directly reaching your data.

**Input Guardrails.** First content-safety checkpoint. Screens the incoming prompt for prompt injection, jailbreak attempts, PII, and off-topic or disallowed content before any model or retrieval work happens. Guardrails judge *content*; Kynara judges *authority* — they are complementary, not substitutes.

**Output Guardrails.** Last content-safety checkpoint before a response leaves the system. Checks for hallucination/groundedness, redacts PII, filters toxicity, and verifies citations. It protects the *reader* of the answer.

### 3 · Retrieval & Generation

**Embedding Model.** Converts the user query (and, offline, the source documents) into vectors so semantically similar content can be found. Pure transformation — no authorization role.

**Vector Database (Pinecone / pgvector).** Stores document embeddings and performs semantic retrieval. Its security duty is **retrieval-time access control**: it must filter results by the caller's tenant and permissions (metadata/ACL filtering) so the model is never grounded on documents the user cannot see. Getting this wrong leaks data *through* the answer even if every downstream action is authorized.

**LLM.** Generates the grounded answer from the retrieved context and decides, in tool-calling setups, which actions to propose. It produces *intent*, not *authority* — a proposed tool call is a request, not a permission.

**Knowledge Sources.** The documents and data that are indexed into embeddings (offline ingestion). Governs what the model *can* know.

### 4 · Governance — Kynara

**Kynara MCP Gateway / Proxy — Policy Enforcement Point (PEP).** Sits directly in front of every tool and database the agent can touch. It intercepts each proposed action, asks the decision engine whether it is allowed, and only forwards the call if the answer is *allow*. If Kynara is unreachable, it **fails closed** — the action is denied, never allowed by default. This is the choke point that turns policy into enforcement.

**Kynara Policy Engine — Policy Decision Point (PDP).** Evaluates each action against ABAC policy using the action, its arguments, the agent's identity, and the dispatching user's attributes. Returns one of three verdicts: **allow**, **deny**, or **require approval**. It enforces two guarantees that matter for agents specifically: **non-escalation** (an agent can never exceed the permissions of the human who dispatched it) and **least privilege** (only the specific, argument-scoped action is permitted — e.g. refund ≤ $50 to this customer, not "issue refunds").

**Approvals.** Human-in-the-loop gate for high-risk or ambiguous actions. When policy returns *require approval*, the action is parked until a designated human approves or rejects it; only then does the PDP release an allow to the PEP.

**Audit Log.** A SHA-256 **hash-chained**, append-only record of every decision — allow, deny, and approval — with the full context. Because each entry chains to the previous one, tampering is detectable. This is the evidence layer for SOC 2, the EU AI Act (Article 12 logging), and incident forensics.

### 5 · Tools & Data (actions)

**SQL Database.** The business system of record the agent reads from and writes to. It executes the actual `SELECT` / `INSERT` / `UPDATE` — but only ever receives calls that have already passed the PEP. It trusts the gateway, not the agent.

### 6 · Cross-cutting

**OpenTelemetry Collector, Prometheus, structlog, Grafana / Datadog.** The observability spine. Every component emits traces, metrics, and structured logs so you can see latency, errors, retrieval quality, and policy-decision rates end to end. Note the division of labor: **observability tells you what happened operationally; Kynara's audit log is the tamper-evident record of what was *authorized*.** You want both.

**Secrets / KMS.** Stores keys, tokens, and encryption material. Kynara can hand the PEP short-lived, scoped credentials at call time so long-lived secrets are never embedded in the agent.

**Guarantees.** The properties the governance layer holds system-wide: fail-closed, non-escalation, least-privilege, and full audit.

---

## Example A — Querying a database (read flow)

*"How many open refund tickets does customer Acme have?"* The agent needs to run a read query.

1. **Q1–Q2** Client sends the question through the API Gateway, which authenticates the caller and routes to the orchestrator.
2. **Q3** Input Guardrails screen the prompt for injection/PII. It passes.
3. **Q4–Q6** The orchestrator embeds the query, the Vector DB retrieves relevant context **filtered to what this user is allowed to see**, and returns it.
4. **Q7** The LLM, grounded on that context, determines it needs live data and proposes a tool call: read `support_tickets` for Acme.
5. **Q8** The orchestrator routes that proposed call to the **Kynara PEP** (the MCP Gateway) — it does not touch the database directly.
6. **Q9–Q10** The PEP asks the **PDP** `check_permission`. Policy: this agent, dispatched by this support user, may read tickets for customers in its territory. Verdict: **ALLOW**.
7. **Q11** The PEP forwards the `SELECT` to the SQL Database and returns the rows.
8. **Q12–Q13** Output Guardrails redact any stray PII and verify grounding; the safe answer flows back through the gateway to the client.
9. **(audit)** The PEP and PDP write the allow decision to the hash-chained audit log; traces go to OpenTelemetry.

Net effect: retrieval is access-filtered, the read is authorized and least-privilege (scoped to Acme, not all customers), and there is a tamper-evident record — all without a human in the loop, because a scoped read is low risk.

---

## Example B — Updating a database (write flow)

*"Refund Acme's last invoice and close the ticket."* The agent now proposes a **state-changing** action, so the governance path is stricter.

1. Ingress, guardrails, retrieval, and generation proceed as in Example A (the agent gathers context and forms the write).
2. **U1** The orchestrator sends the proposed write — `UPDATE invoices SET status='refunded' …` (or an issue-refund tool call) — to the **Kynara PEP**.
3. **U2** The PEP calls the **PDP** `check_permission` with the action *and its arguments* (amount, customer, invoice).
4. **U3** Policy evaluates: writes above a threshold, or refunds, **require approval**. The **non-escalation** rule also holds — if the dispatching user couldn't issue this refund manually, the agent can't either. Verdict: **REQUIRE_APPROVAL**. The action is parked; nothing has changed in the database yet (**fail-closed**).
5. **U4** A designated human (e.g. a manager) reviews the pending action in Approvals and approves it.
6. **U5** The PDP releases an **ALLOW** to the PEP.
7. **U6** Only now does the PEP forward the `UPDATE`/refund to the SQL Database, which executes it.
8. **(audit)** Every step — the request, the require-approval verdict, who approved it, and the final allow — is written to the hash-chained audit log. If Kynara had been unreachable at any point, the write would have been denied, not silently executed.

Net effect: the money-moving action cannot happen on the model's say-so alone. It is argument-scoped, human-approved, non-escalating, fail-closed, and fully auditable.

---

## Note — why API Gateway authorization does *not* replace Kynara's permission check

A reasonable question at both examples is: *"The API Gateway already authenticated and authorized the caller at the front door — why check again at the database?"* Because the two checks answer fundamentally different questions, at different layers, with different information.

The **API Gateway** authorizes the *inbound request*: it asks "is this caller allowed to hit this endpoint?" That decision is made once, at the edge, before any reasoning happens — and it is coarse-grained (route + HTTP method + a role or scope on a token). It is the right control for *traffic*, but it is blind to what the agent decides to do next.

**Kynara** authorizes the *outbound action*: it asks "is this specific agent, acting for this specific user, allowed to perform *this* operation with *these arguments* right now?" That is a different and stricter question. Concretely, the gateway cannot do what Kynara does because:

- **One request becomes many actions.** A single authorized `POST /chat` can cause the agent to make dozens of tool and database calls mid-reasoning. The gateway saw and cleared *one* inbound HTTP call; it never sees the `SELECT`, the refund, or the `UPDATE` the model later decides to issue. Kynara sits at each of those calls.
- **Endpoint vs. argument granularity.** The gateway grants access to a *route* ("may call the refunds API"). Kynara constrains the *arguments* ("may refund ≤ $50, to a customer in its own territory, on an unflagged invoice"). Endpoint-level permission is exactly the over-broad grant that lets a manipulated agent do real damage within an allowed route.
- **User identity vs. agent non-escalation.** The gateway authenticates the caller. It has no concept that an *agent* is acting on the user's behalf, so it cannot enforce **non-escalation** — the guarantee that the agent can never exceed what the dispatching human could do manually. Kynara evaluates both identities together.
- **Static rules vs. runtime context.** Gateway authorization is essentially static config (token scope → allowed routes). Kynara's decision is dynamic ABAC over live context: the action, its arguments, resource sensitivity, prior steps in the session, and whether upstream input was untrusted (taint downgrade). The same route may be allowed for one argument set and denied for another.
- **No human-in-the-loop, no per-action audit.** The gateway has no notion of "hold this for approval," and its access logs record *requests*, not *authorization decisions*. Kynara can require approval on a specific write and emits a tamper-evident, hash-chained record of every allow/deny/approve — the evidence auditors and the EU AI Act actually ask for.
- **Fail-closed at the action, not just the door.** Even if a request passes the gateway, Kynara independently denies the downstream action if policy can't be evaluated — so a bypassed or misconfigured edge doesn't translate into an unauthorized database write.

In short: the gateway decides *who may enter the system*; Kynara decides *what the agent may actually do once inside*. Passing the gateway is necessary but not sufficient — the money-moving `UPDATE` in Example B is precisely the kind of action a route-level grant would wave through and Kynara stops.

## Why this shape

A useful way to read the diagram: the **green (read) path** is optimized for good answers, and the **orange (write) path** is optimized for safe actions. Guardrails protect *content* at the edges; Kynara protects *authority* at the action boundary. The vector database guards what the model may *know*; the PEP/PDP guard what the agent may *do*. Keeping those concerns in separate components is what lets you give agents real capability — reading and writing production systems — without handing them unchecked power.
