# Discussion Guide

**Question:** Define confirmation criteria (what triggers confirmation) and format/pattern (how confirmations look)
**Category:** Conversation Flow
**Responsible Team(s):** Design & Product

---

## Overview

For Bryte's initial Phase 1 launch, we need to decide precisely when the chatbot should ask for a user's confirmation before performing an action, and how those confirmation prompts will appear. While our framework already states that 'Read-only queries return data immediately' without confirmation, we need to define the specific rules for actions that modify data and the exact phrasing and UI patterns for these confirmations to ensure a smooth and safe user experience from day one.

## Key Talking Points

1. Identify Phase 1 Actions Requiring Confirmation: Let's list all specific actions Bryte will perform in Phase 1 that involve submitting or changing data (e.g., submitting a PTO request, confirming an address update if allowed). This excludes view-only queries.
2. Standard Confirmation Format/Pattern: For Phase 1, what is the consistent visual and interaction pattern for confirmations? Will it be a 'Yes/No' button pair, a simple text prompt requiring 'Yes' or 'No' as input, or something else?
3. Reusable Confirmation Phrasing Templates: Let's agree on 1-2 simple, clear templates for how Bryte will phrase confirmation questions, such as 'I'm about to [action]. Should I proceed?' or 'Just to confirm, you want me to [action]?'.
4. Phase 1 Handling of 'No' or Ambiguous Responses: How will Bryte respond if a user declines a confirmation or provides an unclear answer in Phase 1? We need a consistent, safe fallback behavior (e.g., cancel action, re-prompt, offer alternative).
5. Confirmation Prompt Placement in Flow: When in the conversation flow should the confirmation be triggered for Phase 1 actions? Should it be immediately before the final action is taken, after summarizing all details but before processing?

## Scenario Examples

### Submitting PTO Request

User says, 'I need to request PTO for next week.' Bryte asks for dates, confirms manager, and then presents: 'I'm about to submit your PTO request for June 5–9 (40 hours). Should I go ahead?' If the user replies 'No,' Bryte responds: 'Okay, I won't submit it. Is there something else I needed to clarify?'

### Confirming Address Update

User says, 'I need to update my home address.' Bryte prompts for the new address (e.g., 123 Main St, Anytown, CA 90210). Bryte then states: 'Just to confirm, you want me to update your home address to 123 Main St, Anytown, CA 90210? Please say 'Yes' to confirm.' If the user replies 'Yes,' Bryte confirms: 'Your address has been updated.'

### Canceling an Open Request

User says, 'Cancel my open expense report.' Bryte identifies the pending report: 'You have an expense report submitted on May 1st for $150. Are you sure you want to cancel this report?' If the user replies 'Yes,' Bryte confirms: 'Okay, your expense report has been canceled.' If 'No,' Bryte responds: 'Understood. The report remains active. Is there anything else?'

## Checklist

- [ ] **Confirmed list of all Phase 1 actions requiring explicit user confirmation.** — This list will directly inform development of which specific conversational flows need a confirmation step built in for the initial launch. Without it, developers won't know where to add them.
- [ ] **Defined standard confirmation format and interaction pattern for Phase 1.** — Is it a button-based 'Yes/No,' a text prompt expecting 'Yes/No,' or another simple pattern? Consistency is key for Phase 1 usability and development efficiency.
- [ ] **Agreed-upon reusable phrasing templates for confirmation prompts.** — Having consistent language patterns ensures Bryte sounds predictable and professional from day one, and reduces design effort for each new confirmation flow.
- [ ] **Established consistent Phase 1 fallback behavior for 'No' or ambiguous confirmation responses.** — How Bryte handles a negative or unclear confirmation response must be safe and consistent for initial launch to prevent unintended actions or frustrating loops.

## Related Criteria

- Read-only queries return data immediately
