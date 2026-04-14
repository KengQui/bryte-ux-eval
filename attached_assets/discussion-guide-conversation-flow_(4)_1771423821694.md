# Discussion Guide

**Question:** Define question grouping and sequencing strategy (batch vs. one-at-a-time)
**Category:** Conversation Flow
**Responsible Team(s):** Design & Product

---

## Overview

This discussion will focus on defining Bryte's initial approach to asking follow-up questions in Phase 1. As per our framework, Phase 1 dictates that Bryte will ask questions one at a time, rather than grouping them. We need to concretely define what this 'one-at-a-time' strategy looks like, establish the rules and logic for its implementation, and consider immediate edge cases to ensure a smooth launch.

## Key Talking Points

1. What is the default conversational pattern for Bryte to collect information one question at a time (e.g., Bryte asks, user answers, Bryte asks next, etc.)?
2. How will Bryte determine the fixed sequence of questions when asking one-at-a-time for specific flows (e.g., will PTO requests always ask 'start date' then 'end date' then 'reason')?
3. If a user provides answers to multiple questions in a single message (e.g., 'My start date is tomorrow and end date is Friday for vacation'), how should Bryte process and respond to this in Phase 1?
4. When a user provides an unclear or invalid answer to a specific question, how will Bryte respond to clarify or ask again while adhering to the one-at-a-time model?
5. How does Bryte clearly communicate that it has collected all necessary information for a specific request or task in Phase 1 before taking action?

## Scenario Examples

### PTO Request - One-at-a-time

User: 'I want to request PTO.' Bryte (Phase 1): 'What is your start date?' User: 'Next Monday.' Bryte (Phase 1): 'What is your end date?' User: 'Next Friday.' Bryte (Phase 1): 'What is the reason for your request?' User: 'Vacation.'

### Benefits Clarification - One-at-a-time

User: 'Tell me about our medical benefits.' Bryte (Phase 1): 'Are you asking about the current plan year or a future one?' User: 'Current year.' Bryte (Phase 1): 'Which medical plan are you interested in?' User: 'The PPO plan.'

### Timesheet Correction - One-at-a-time

User: 'I need to fix my timesheet for last Tuesday.' Bryte (Phase 1): 'What time did you start work on that day?' User: '8 AM.' Bryte (Phase 1): 'What time did you finish work?' User: '4 PM.'

## Checklist

- [ ] **Confirmation that no questions will be grouped together in a single message from Bryte during Phase 1.** — This is crucial for defining the basic interaction pattern and avoiding any 'batching' logic in the initial build.
- [ ] **Agreement on the default, pre-determined sequence for questions within common Phase 1 flows (e.g., PTO, timesheet corrections, onboarding information).** — Defining static sequences for initial flows will allow for predictable development and user experience in Phase 1.
- [ ] **Defined strategy for how Bryte will respond if a user provides answers to multiple questions in a single turn.** — We need to ensure Bryte gracefully handles partial information extraction and continues the one-at-a-time prompting for remaining missing details.
- [ ] **Confirmation of the immediate strategy for prompting the user again for a single piece of information when an invalid or unclear response is received.** — This ensures consistent error handling within the one-at-a-time constraint for Phase 1.

## Related Criteria

- Questions grouped by topic: Phase 1='❌ No - asks questions as they come up'
