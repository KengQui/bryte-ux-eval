# Discussion Guide

**Question:** Define response verbosity — how much should Bryte say and when should it add context?
**Category:** Conversation Flow
**Responsible Team(s):** Design & Product

---

## Overview

This discussion aims to define Bryte's response verbosity for its initial Phase 1 launch. We need to align on concrete guidelines for how long Bryte's answers should be, particularly differentiating between simple and complex questions, and establish precise rules for when Bryte should proactively add minimal, time-sensitive context. The framework already defines 'Short answers for simple queries (PTO balance = 1-2 sentences)' for Phase 1, and this discussion will focus on the specific implementation of that principle.

## Key Talking Points

1. What is the agreed-upon maximum sentence count for Bryte's responses to 'simple queries' in Phase 1 (e.g., specific factual requests like 'What's my PTO balance?')?
2. How should Bryte's responses differ in length for 'complex queries' or policy-related questions in Phase 1 (e.g., 'How do I enroll in benefits?' or 'What is our expense policy?')? What's the maximum length (e.g., sentence count or small paragraph limit)?
3. What specific criteria or keywords will help Bryte distinguish between a 'simple' query and a 'complex' query for determining response length in Phase 1?
4. Identify 1-2 very specific, high-value scenarios where Bryte *should* proactively add *minimal, time-sensitive* context in Phase 1 (e.g., an impending benefits deadline directly related to the query), and what that context looks like.
5. Identify scenarios where Bryte should *not* proactively add context in Phase 1, even if related, to ensure answers remain minimal and focused, avoiding information overload.

## Scenario Examples

### PTO Balance Inquiry (Simple Query)

User: "What's my current PTO balance?"
Bryte (Phase 1): "You currently have 80 hours of paid time off available. This includes your vacation and sick leave." (Direct, 2 sentences, no extra context.)

### Benefits Enrollment Question (Complex Query with Critical Context)

User: "How do I change my medical plan?"
Bryte (Phase 1): "You can change your medical plan during the annual open enrollment period, which closes on November 15th. Please visit the HR portal and navigate to the Benefits section to make your selections before the deadline." (Direct answer, slightly longer, with critical, time-sensitive context allowed in Phase 1.)

### Expense Reimbursement Policy (Complex Query)

User: "What's the policy for expense reports?"
Bryte (Phase 1): "Our expense reimbursement policy covers business-related travel, meals, and supplies. All expense reports must be submitted with original receipts within 30 days of the expense date. You can find the complete policy details in the 'Policies' section of the HR portal." (Summarized policy, up to a small paragraph, no unnecessary proactive context.)

## Checklist

- [ ] **Agree on a specific maximum sentence count for 'simple queries' in Phase 1.** — This provides a clear technical constraint for engineering and content creation for initial launch.
- [ ] **Define the maximum length (e.g., sentence count or paragraph limit) for 'complex queries' in Phase 1.** — Establishes a boundary for more detailed answers without overwhelming users, crucial for Phase 1 content guidelines.
- [ ] **List explicit rules or triggers for when proactive, *minimal* time-sensitive context is permitted in Phase 1.** — This is critical for ensuring consistency and preventing scope creep beyond what is essential and manageable for initial deployment.
- [ ] **Finalize the distinction between 'simple' and 'complex' queries for Phase 1 response length decisions.** — Provides the logic foundation for Bryte's content generation and response mapping in the initial build.

## Related Criteria

- Response length appropriate to query type
- Address query first, then clarify
- Single-focus responses
