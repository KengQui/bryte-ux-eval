# State Handoff Patterns Between Agents

A reference guide for conversation designers and engineering teams on how to document and implement agent-to-agent handoff patterns in a multi-agent orchestrated HCM chatbot.

---

## What Is a State Handoff?

A state handoff is what happens when one agent (e.g., the Orchestrator) passes a conversation to another agent (e.g., the Benefits Domain Agent). The Orchestrator owns the routing logic and decision-making, but every agent involved in a handoff needs to agree on what information gets passed, what the user sees, and what happens at the boundaries.

---

## How to Document Handoff Patterns

For each handoff, document these 4 things:

1. **From → To** — Which agents are involved
2. **Trigger** — What causes the handoff
3. **Context Passed** — What data travels with the user (the "handoff payload")
4. **User Experience** — What the user sees or hears during the transition

---

## Handoff Payload Structure

Define a standard payload structure that all agents use when handing off context. This ensures consistency and makes engineering implementation straightforward.

```
HandoffPayload {
  userId:               string    // Employee identifier
  sourceAgent:          string    // Agent initiating the handoff (e.g., "orchestrator", "benefits")
  targetAgent:          string    // Agent receiving the handoff (e.g., "payroll", "escalation")
  detectedIntent:       string    // Classified intent (e.g., "benefits_enrollment", "pay_stub_inquiry")
  originalUtterance:    string    // The user's original message that triggered routing
  conversationHistory:  Turn[]    // Last N turns of conversation (recommended: last 3-5 turns)
  confidenceScore:      number    // Intent classification confidence (0.0 - 1.0)
  formData:             object    // Any partially completed form data (optional)
  conversationSummary:  string    // Brief summary of the conversation so far (optional)
  sentiment:            string    // Detected user sentiment (e.g., "neutral", "frustrated", "urgent")
  failedAttempts:       number    // Number of failed resolution attempts (used for escalation logic)
  metadata:             object    // Additional context (e.g., session start time, device info)
}
```

---

## Handoff Pattern Examples

### 1. Orchestrator → Domain Agent (Normal Routing)

| Field | Detail |
|-------|--------|
| **From → To** | Orchestrator → Benefits Agent |
| **Trigger** | User intent classified as "benefits_inquiry" with confidence > 0.7 |
| **Context Passed** | `{ userId, detectedIntent: "benefits_enrollment", originalUtterance: "How do I sign up for dental?", conversationHistory: [last 3 turns], confidenceScore: 0.92 }` |
| **User Experience** | Seamless — no visible transition. The bot simply answers the benefits question. No "Let me transfer you" message. |

**Designer Notes:**
- The user should never know they've been "routed" — it should feel like one continuous conversation.
- No agent names, internal routing logic, or system terminology should be visible to the user.

---

### 2. Orchestrator → Clarification (Ambiguous Intent)

| Field | Detail |
|-------|--------|
| **From → To** | Orchestrator → Conversation Manager (disambiguation flow) |
| **Trigger** | Multiple intents detected OR confidence below threshold (e.g., < 0.7) |
| **Context Passed** | `{ possibleIntents: ["benefits", "payroll"], confidenceScores: [0.55, 0.48], originalUtterance: "I have a question about my deductions" }` |
| **User Experience** | "Just to make sure I help you with the right thing — are you asking about benefit deductions from your paycheck, or about your payroll tax withholdings?" |

**Designer Notes:**
- Clarification questions should offer no more than 2-3 clear options.
- Use the user's own language in the options when possible (echo their words).
- After the user clarifies, route immediately — don't ask a follow-up confirmation.

---

### 3. Domain Agent → Orchestrator (Return After Completion)

| Field | Detail |
|-------|--------|
| **From → To** | Payroll Agent → Orchestrator |
| **Trigger** | User's question is answered AND user asks something outside the current agent's domain |
| **Context Passed** | `{ resolvedIntent: "pay_stub_location", resolutionStatus: "answered", newUtterance: "What about my PTO balance?" }` |
| **User Experience** | Seamless — the bot answers the new question naturally. No "switching departments" language. |

**Designer Notes:**
- The transition back to the Orchestrator should be invisible to the user.
- The Orchestrator should retain awareness that the previous topic was resolved, in case the user wants to revisit it.

---

### 4. Domain Agent → Escalation Agent (Handoff to Human)

| Field | Detail |
|-------|--------|
| **From → To** | Benefits Agent → Recovery & Escalation Agent |
| **Trigger** | Agent cannot answer after 2 attempts, OR user explicitly says "talk to a person" / "I need a human" |
| **Context Passed** | `{ userId, sourceAgent: "benefits", failedIntent: "dependent_coverage_question", failedAttempts: 2, conversationSummary: "Employee asked about dental coverage for dependents. Agent could not find policy details.", sentiment: "frustrated" }` |
| **User Experience** | "I want to make sure you get the right answer. Let me connect you with someone who can help. I'll share a summary of our conversation so you don't have to repeat yourself." |

**Designer Notes:**
- Always tell the user that their conversation context will be shared — it reduces anxiety about repeating themselves.
- Never say "I can't help you" — instead frame it as "I want to make sure you get the best help."
- Include a summary of what was discussed so the human agent can pick up seamlessly.

---

### 5. Orchestrator → Domain Agent (Mid-Conversation Re-Route)

| Field | Detail |
|-------|--------|
| **From → To** | Time Off Agent → Orchestrator → Benefits Agent |
| **Trigger** | User asks a question that crosses domain boundaries mid-conversation (e.g., "What happens to my PTO if I go on parental leave?") |
| **Context Passed** | `{ userId, sourceAgent: "time_off", previousIntent: "pto_balance", newUtterance: "What happens to my PTO if I go on parental leave?", conversationHistory: [last 5 turns], formData: null }` |
| **User Experience** | Seamless transition. The bot answers the parental leave question directly without mentioning the agent switch. |

**Designer Notes:**
- The Orchestrator should detect that "parental leave" crosses into Benefits territory and re-route.
- If the previous topic (PTO) was unresolved, the Orchestrator should note it and offer to return: "By the way, did you still need help with your PTO balance?"

---

### 6. Multi-Step Workflow Handoff (Sequential Agents)

| Field | Detail |
|-------|--------|
| **From → To** | Benefits Agent → Time Off Agent → Payroll Agent (sequential) |
| **Trigger** | User initiates a workflow that spans multiple domains (e.g., FMLA leave request) |
| **Context Passed** | Each agent passes its completed step data to the next: `{ workflowId: "fmla_request", completedSteps: ["eligibility_confirmed"], nextStep: "schedule_leave", stepData: { eligible: true, startDate: "2026-03-01" } }` |
| **User Experience** | "Great, you're eligible for FMLA leave. Now let's set up your leave schedule. When would you like your leave to start?" |

**Designer Notes:**
- Multi-step workflows should feel like one continuous conversation, not separate interactions with different systems.
- If any step fails, explain clearly what happened and what the user can do: "I confirmed your eligibility, but I'm having trouble setting up the leave schedule. Let me connect you with someone who can finish this for you."
- Never lose completed step data if a later step fails.

---

## Writing Handoff Patterns for Your Engineering Team

Use this format when documenting handoff rules in the Orchestrator prompt or agent specifications:

```
HANDOFF: [Source Agent] → [Target Agent]
WHEN:    [Trigger condition]
PASS:    { [context fields] }
EXPECT:  { [return status and data] }
USER:    [What the user sees/hears]
```

### Example: Complete Orchestrator Routing Table

```
HANDOFF: Orchestrator → Benefits Agent
WHEN:    intent = "benefits_inquiry" AND confidence > 0.7
PASS:    { userId, utterance, lastTurns[3] }
EXPECT:  { status: "resolved" | "escalate", summary }

HANDOFF: Orchestrator → Payroll Agent
WHEN:    intent = "payroll_inquiry" AND confidence > 0.7
PASS:    { userId, utterance, lastTurns[3] }
EXPECT:  { status: "resolved" | "escalate", summary }

HANDOFF: Orchestrator → Time Off Agent
WHEN:    intent = "time_off_inquiry" AND confidence > 0.7
PASS:    { userId, utterance, lastTurns[3] }
EXPECT:  { status: "resolved" | "escalate", summary }

HANDOFF: Orchestrator → Clarification
WHEN:    confidence < 0.7 OR multipleIntents detected
ACTION:  Ask user to clarify before routing
PASS:    { possibleIntents[], utterance }

HANDOFF: Any Domain Agent → Escalation
WHEN:    failedAttempts >= 2 OR user requests human
PASS:    { agentId, conversationSummary, sentiment, failedIntent }
USER:    "Let me connect you with someone who can help."

HANDOFF: Any Domain Agent → Orchestrator (return)
WHEN:    resolutionStatus = "complete" AND user has new question
PASS:    { resolvedIntent, newUtterance }
```

---

## Key Rules for Engineering

1. **Standardize the payload** — Every handoff uses the same `HandoffPayload` structure. Engineers should never have to guess what fields are available.

2. **Define failure cases** — For every handoff, document what happens if the receiving agent can't handle it. Always define a fallback path.

3. **Keep it invisible to users** — The user should never see agent names, routing logic, error codes, or internal system terminology.

4. **Log everything** — Every handoff should be logged with: source agent, target agent, timestamp, confidence score, and resolution status. This data is essential for debugging and improving routing accuracy.

5. **Preserve context** — When handing off, always include enough conversation history for the receiving agent to continue without asking the user to repeat themselves.

6. **Test handoff boundaries** — The most common bugs occur at handoff boundaries. Test: What happens if the receiving agent is unavailable? What if the payload is incomplete? What if the user changes their mind mid-handoff?

---

## Checklist for Designers

- [ ] Defined all agent-to-agent handoff paths (draw a diagram)
- [ ] Documented the standard handoff payload structure
- [ ] Written handoff rules for the Orchestrator prompt
- [ ] Written "what I expect to receive" rules for each Domain Agent prompt
- [ ] Defined escalation triggers and thresholds
- [ ] Documented what the user sees during each type of handoff
- [ ] Specified what the user should NEVER see (agent names, routing logic, error codes)
- [ ] Defined failure/fallback behavior for each handoff
- [ ] Reviewed with engineering team for technical feasibility

---

*Generated from the Agent Evaluation Framework — Conversation Memory: State Handoff Patterns*
