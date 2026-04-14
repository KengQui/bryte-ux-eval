# Discussion Guide

**Question:** Define data sensitivity policies (what expires, when)
**Category:** Conversation Memory
**Responsible Team(s):** Design & Product

---

## Overview

This discussion aims to align our team on the core data sensitivity and retention policies for Bryte's initial Phase 1 launch. We need to decide exactly which types of employee data Bryte will store, for how long, and what should never be stored, ensuring we build a secure and compliant foundation from day one, as outlined by our framework's 'Conversation Memory' guidelines.

## Key Talking Points

1. Identify Phase 1 Data Types to Store: What specific, non-sensitive data from user interactions (e.g., current conversation topic, incomplete form fields for a single session) is absolutely necessary for Bryte to function effectively in Phase 1?
2. Define Phase 1 Non-Retention List: What highly sensitive data (e.g., full SSN, full bank account numbers, specific medical conditions) should Bryte be programmed to explicitly *never* store, even temporarily, for Phase 1?
3. Set Phase 1 Data Expiration Rules: For the data Bryte *does* temporarily store in Phase 1, what are the exact expiration timelines? (e.g., how long do incomplete form drafts last, how long is a conversation session kept in memory before clearing?).
4. Clarify "Completed Transaction Records" for Phase 1: Understand which types of interactions qualify as a "completed transaction record" in Phase 1 (e.g., a confirmed PTO request submission) and thus need to persist (or link to a system of record that persists, without Bryte itself storing sensitive details).
5. Handling User Data Access/Deletion Requests (Phase 1): How will Bryte respond or direct users when they inquire about their data or request its deletion *within the scope of Bryte's Phase 1 stored data*?

## Scenario Examples

### Incomplete Benefits Enrollment Form

An employee starts filling out a benefits enrollment change form via Bryte but doesn't complete it within the current session. For Phase 1, we need to decide if Bryte saves this draft, for how long (e.g., 24 hours), and what specific data points are stored (e.g., only form field entries, not sensitive IDs), or if it's discarded immediately upon session end.

### PTO Balance Inquiry & History

An employee asks, "What's my current PTO balance?" and then, "Can you show me my PTO history for the last year?". For Phase 1, Bryte will retrieve and display this information. We need to decide if Bryte *stores* the balance or history details itself (highly unlikely for Phase 1 sensitive data) or only *stores the fact that the query was made* and directs to the system of record. How long does the conversation about PTO (but not the sensitive data) persist?

### Initial HR Policy Clarification

An employee asks about the company's harassment policy. Bryte provides the relevant section. This interaction likely involves less sensitive personal data. For Phase 1, we need to decide how long this interaction history (the question and Bryte's response) is retained, if at all, for analytical purposes without storing any PII, or if it's discarded after the session.

## Checklist

- [ ] **Alignment on Phase 1 Data Storage Categories** — A definitive list of data types Bryte *will* temporarily store (e.g., active conversation context, unfinished form progress) for Phase 1 functionality.
- [ ] **Agreement on "Never Store" Data List for Phase 1** — A clear list of highly sensitive data elements (e.g., SSN, full bank details, medical records) that Bryte will be explicitly programmed to *never* retain in any form for Phase 1.
- [ ] **Defined Expiration Timelines for Phase 1 Data** — Specific retention periods for each type of data Bryte *does* temporarily store (e.g., session data expires after X hours, form drafts after Y hours).
- [ ] **Phase 1 Approach to Transaction Record Persistence** — A decision on how Bryte handles "completed transaction records" (e.g., confirmed PTO requests) for Phase 1 – confirming they are not stored *by Bryte itself* but passed to a system of record, and Bryte retains only a non-sensitive confirmation.
- [ ] **Phase 1 Data Anonymization/Encryption Strategy** — Basic strategy for how any data stored temporarily by Bryte in Phase 1 will be anonymized or encrypted to protect privacy.

## Related Criteria

- Conversation Memory
- Data Sensitivity Policies
- Data Expiration & Retention Rules
- Prohibited Data Storage (e.g., SSNs)
