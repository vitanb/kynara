# Data Processing Addendum (GDPR / UK GDPR)

> **DRAFT — not for signature.** Have a qualified lawyer review this before it is sent to a customer. Every item marked **[CONFIRM]** must be checked and the marker removed. Remove this notice from the signed version.

**Between**: **[CONFIRM: full legal name and address of the entity that operates Kynara]** ("Processor", "Kynara", "we", "us")
**And**: the Customer identified in the Agreement ("Controller", "Customer", "you")
**Effective**: the later of the Agreement's effective date or the date both parties sign this DPA.

This Data Processing Addendum ("DPA") supplements the written agreement under which Kynara provides its service to Customer, including any pilot terms or design-partner letter (the "Agreement"). If this DPA and the Agreement conflict about the Processing of Personal Data, this DPA governs.

## 1. Definitions

Terms not defined here have the meanings given in Regulation (EU) 2016/679 ("GDPR") and, where applicable, the UK GDPR and the UK Data Protection Act 2018. "Standard Contractual Clauses" or "SCCs" means the clauses annexed to Commission Implementing Decision (EU) 2021/914 of 4 June 2021. "UK Addendum" means the International Data Transfer Addendum to the SCCs issued by the UK Information Commissioner (version B1.0).

"Customer Data" means everything Customer, its users or its agents submit to the service, and the records the service creates from it, including prompts, outputs, decision requests, approvals, audit events, logs, telemetry and usage records.

## 2. Subject matter and duration

Kynara Processes Personal Data to provide its service, a policy evaluation, approval and audit logging platform for AI agents, for the term of the Agreement and until the data is deleted under section 14.

## 3. Nature and purpose

Kynara Processes Personal Data on Customer's instructions in order to:

- Authenticate Customer's users and agents;
- Evaluate authorization decisions and route approvals;
- Write audit logs of decisions and administrative actions;
- Apply usage limits, bill where applicable, and secure and support the service.

## 4. Categories of data subjects

- Customer's employees and contractors who use the service.
- Other people whose data Customer or its agents choose to submit in decision requests.

## 5. Categories of Personal Data

- Identity data: name, email address, user ID, IP address, browser details.
- Authentication data: password hash (Argon2id), single sign-on identifiers.
- Usage data: decision records, audit events, approval records.
- Any other Personal Data Customer submits in the `resource` or `context` of a decision request.

The service does not need special categories of Personal Data (Article 9 GDPR) or data about criminal convictions (Article 10). Customer will not submit them unless the parties agree in writing first.

If the Agreement limits Customer to synthetic data, Customer will not submit real Personal Data other than the account details of its own users.

## 6. Obligations

### 6.1 Customer
Customer is the Controller. It will submit only Personal Data it may lawfully submit, decide the purposes of Processing, and respond to data subjects with the assistance described in section 10.

### 6.2 Kynara
Kynara is the Processor and will Process Personal Data only on Customer's documented instructions, which are the Agreement, this DPA and Customer's use of the service, or where the law requires it. In that case Kynara will tell Customer first unless prohibited. Kynara will tell Customer if it believes an instruction breaches data protection law.

### 6.3 No secondary use
Kynara will not use Customer Data, including in anonymized or aggregated form, to train, fine-tune or evaluate machine learning models, for product analytics or product improvement, or for any purpose other than running, securing, supporting and, where applicable, billing the service. Kynara will not sell Customer Data. Kynara may use feedback that Customer chooses to give it.

### 6.4 Confidentiality
Everyone Kynara authorizes to Process Personal Data is bound by a duty of confidentiality.

## 7. Security (Article 32)

Kynara maintains these measures:

| Domain | Control |
|---|---|
| Transport | TLS for connections to the service |
| Passwords | Argon2id hashing |
| API keys | Stored as hashes, shown once at creation, with optional expiry and revocation |
| Integration secrets | Encrypted by the application before storage **[CONFIRM: `ENCRYPTION_KEY` is set, and `KYNARA_KMS_BACKEND` is a real KMS rather than the default `local` backend, in production]** |
| Access control | Role-based access within each organization |
| Tenant separation | Each organization's data is separated by application-level access checks |
| Audit integrity | Append-only, SHA-256 hash-chained audit log with a verification endpoint. Entries can be removed only by deleting the whole organization |
| Personnel access | Production access limited to those who need it **[CONFIRM: list who has access, and that MFA is on for Railway, GitHub, Cloudflare, Stripe and Resend]** |
| Backups | **[CONFIRM: backup frequency, location and 30-day retention in Railway]** |

Kynara may change these measures if the overall level of protection does not fall.

Kynara does not currently hold a SOC 2 report or an ISO/IEC 27001 certificate. **[CONFIRM]**

## 8. Sub-processors

### 8.1 Authorization
Customer gives general authorization for the Sub-processors in section 8.4.

### 8.2 Changes
Kynara will email Customer at least 30 days before adding or replacing a Sub-processor. Customer may object in writing on reasonable data protection grounds within that time. If the parties cannot resolve the objection, Customer may end the affected service.

### 8.3 Obligations
Kynara has a written contract with each Sub-processor with data protection terms that meet Article 28(4) GDPR, and remains responsible for their performance. **[CONFIRM: accept or sign each provider's DPA]**

### 8.4 Current Sub-processors

| Sub-processor | Purpose | Data | Location |
|---|---|---|---|
| Railway | Application, database and cache hosting | All Customer Data | United States **[CONFIRM region]** |
| Cloudflare | DNS and network protection | Network traffic data, such as IP addresses | **[CONFIRM]** |
| Resend | Transactional email | Recipient email address and message content, including approval details | **[CONFIRM]** |
| Stripe | Payment processing, paid plans only | Billing contact and payment details | **[CONFIRM]** |

Services that Customer chooses to connect, such as Slack, Microsoft Teams, PagerDuty, Okta, GitHub, GitLab or its own webhooks, act for Customer and are not Kynara's Sub-processors.

## 9. International transfers

Customer Data is hosted in the United States.

### 9.1 EEA
Where Kynara receives Personal Data subject to the GDPR in a country without an adequacy decision, the SCCs apply and form part of this DPA. Module Two applies where Customer is a controller and Module Three where it is a processor. **[CONFIRM: lawyer to complete the SCC annexes, optional clauses and governing law]**

### 9.2 United Kingdom
For Personal Data subject to the UK GDPR, the UK Addendum also applies. **[CONFIRM: lawyer to complete the tables]**

### 9.3 Other countries
**[CONFIRM: for customers elsewhere, such as the United Arab Emirates, lawyer to add any terms local law requires]**

## 10. Data subject rights

Organization owners can export the audit log as CSV and delete the organization themselves. For anything else, including access to, correction of or deletion of an individual user account, Kynara will act on Customer's request within 10 business days. Kynara will pass on any request it receives directly from a data subject and will not answer it without Customer's instruction, unless the law requires it to.

## 11. Personal Data Breach

Kynara will notify Customer without undue delay, and within 72 hours at most, after becoming aware of a Personal Data Breach affecting Customer's Personal Data. The notice will describe what is known about the nature of the breach, the people and records affected, the likely consequences and the steps taken. Kynara will send further details as they become available.

## 12. Assistance

Taking into account the nature of the Processing and the information it has, Kynara will give reasonable help with Customer's data protection impact assessments, consultations with regulators and security obligations.

## 13. Information and audits

Kynara will give Customer the information reasonably needed to show compliance with Article 28 GDPR, including answers to a written security questionnaire. If that is not enough, or a regulator requires it, Customer or an independent auditor bound by confidentiality may carry out an audit, on at least 30 days' notice and no more than once every 12 months unless there has been a Personal Data Breach or a regulator requires it.

## 14. Return and deletion

Customer can export its audit log at any time before deletion. When the Agreement ends, Kynara will delete Customer Data, including the audit log, from its live systems within 30 days, or sooner if Customer asks or deletes the organization itself. Kynara will also delete the accounts of Customer's users who do not belong to another organization, unless Customer asks it not to. Copies in backups are overwritten within a further 30 days **[CONFIRM]**. Kynara will confirm deletion in writing on request.

Kynara may keep data only where the law requires it, and only for as long as required.

## 15. Liability

Each party's liability under this DPA is subject to the limits in the Agreement. **[CONFIRM: the pilot terms or design-partner letter must contain a liability clause]**

## 16. Governing law

This DPA follows the governing law and jurisdiction in the Agreement, except where the SCCs, the UK Addendum or mandatory law require otherwise.

---

**Signatures**

Customer:
Name: _______________________
Title: _______________________
Date: _______________________

**[CONFIRM: legal entity name]**:
Name: _______________________
Title: _______________________
Date: _______________________
