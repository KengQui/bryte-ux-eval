---
name: activity-builder
description: >-
  Build new discussion activities (scenarios, agree/disagree, reference
  displays, scenario matching) for alignment topics in the Agent Eval Framework.
  Use when the user asks to add, create, or build activities, talking points, or
  alignment questions for any section/topic.
enabled: false
---

# Activity Builder

Build correctly-formatted discussion activities for the Agent Eval Framework's alignment topics. All activity data lives in `shared/discussion-data.ts`.

## Quick Reference

### File Locations
- **Activity data**: `shared/discussion-data.ts` — all topic configs and activities
- **Re-exports**: `client/src/lib/discussion-data.ts` — re-exports types + adds sticker colors
- **Activity page**: `client/src/pages/activity.tsx` — renders activities per topic
- **Activity components**: `client/src/components/activity/` — UI for each activity type
- **Schema (DB tables)**: `shared/schema.ts` — `activityStickers`, `activityReactions`, `activityChecklistItems`, `activityScenarioVotes`
- **Seed sync**: `server/smart-sync.ts` — syncs seed stickers/checklist items to DB on startup

### The 15 Topics (in TOPICS array order)
| Variable | ID | Category |
|---|---|---|
| `orchestratorTopic` | `orchestrator` | Orchestrator |
| `orchestratorMisrouteRecoveryTopic` | `orchestrator-misroute-recovery` | Orchestrator |
| `orchestratorSessionBoundariesTopic` | `orchestrator-session-boundaries` | Orchestrator |
| `orchestratorAgentIdentityTopic` | `orchestrator-agent-identity` | Orchestrator |
| `conversationFlowTopic` | `conversation-flow` | Conversation Flow |
| `questionGroupingTopic` | `question-grouping` | Conversation Flow |
| `confirmationCriteriaTopic` | `confirmation-criteria` | Conversation Flow |
| `responseVerbosityTopic` | `response-verbosity` | Conversation Flow |
| `toneVoiceTopic` | `tone-voice` | Tone & Voice |
| `empathyTopic` | `empathy` | Empathy |
| `conversationMemoryTopic` | `conversation-memory` | Conversation Memory |
| `dataRetentionPersistenceTopic` | `data-retention-persistence` | Conversation Memory |
| `recoveryEscalationTopic` | `recovery-escalation` | Recovery & Escalation |
| `domainKnowledgeTopic` | `domain-knowledge` | Domain Knowledge |
| `performanceReliabilityTopic` | `performance-reliability` | Performance & Reliability |

## TopicConfig Structure

```typescript
interface TopicConfig {
  id: string;                          // kebab-case, unique across all topics
  title: string;                       // Display title
  subtitle: string;                    // One-line description
  category: string;                    // Must match a framework category
  team: string;                        // e.g., "Design & Product", "Engineering & Product"
  overview: string;                    // 2-3 sentence description of the alignment discussion
  linkedDecisionId?: string;           // UUID linking to a decision in the Decision Tracker
  talkingPoints: TalkingPoint[];       // The core questions to discuss (1-5 per topic)
  scenarios: Scenario[];               // Scenario activities
  agreeDisagreeStatements: AgreeDisagreeStatement[];  // Agree/disagree activities
  referenceDisplays?: ReferenceDisplay[];             // Reference display activities
  scenarioMatchings?: ScenarioMatching[];             // Scenario matching activities
  relatedCriteria: string[];           // Framework criteria strings
  checklistItems: { label: string; orderIndex: number }[];  // Post-discussion action items
  sampleStickers: SampleSticker[];     // Seed sticky notes for the board
}
```

## ID Conventions

Every ID uses a short prefix derived from the topic, followed by a type code and a number:

| Topic | Prefix | Example IDs |
|---|---|---|
| Orchestrator | `orch` | `orch-tp-1`, `orch-s1`, `orch-s1-o1`, `orch-ad-1` |
| Misroute Recovery | `orch10` | `orch10-tp-1`, `orch10-s1`, `orch10-s1-o1`, `orch10-ad-1` |
| Session Boundaries | `orch11` | `orch11-tp-1`, `orch11-s1`, `orch11-s1-o1`, `orch11-ad-1` |
| Agent Identity | `orch12` | `orch12-tp-1`, `orch12-s1`, `orch12-s1-o1`, `orch12-ad-1` |
| Conversation Flow | `cf` | `cf-tp-1`, `cf-s1`, `cf-s1-o1`, `cf-ad-1`, `cf-ref-1` |
| Question Grouping | `qg` | `qg-tp-1`, `qg-s1`, `qg-s1-o1`, `qg-ref-1` |
| Confirmation Criteria | `cc` | `cc-tp-1`, `cc-s1`, `cc-s1-o1`, `cc-ad-1` |
| Response Verbosity | `rv` | `rv-tp-1`, `rv-s1`, `rv-s1-o1`, `rv-ad-2`, `rv-ref-1`, `rv-sm-1` |
| Tone & Voice | `tv` | `tv-tp-1`, `tv-s1`, `tv-s1-o1`, `tv-ad-1` |
| Empathy | `emp` | `emp-tp-1`, `emp-s1`, `emp-s1-o1`, `emp-ad-1` |
| Conversation Memory | `cm` | `cm-tp-1`, `cm-s1`, `cm-s1-o1`, `cm-ad-1` |
| Data Retention | `drp` | `drp-tp-1`, `drp-s1`, `drp-s1-o1`, `drp-ad-1`, `drp-ref-1`, `drp-sm-1` |
| Recovery & Escalation | `re` | `re-tp-1`, `re-s1`, `re-s1-o1`, `re-ad-1` |
| Domain Knowledge | `dk` | `dk-tp-1`, `dk-s1`, `dk-s1-o1`, `dk-ad-1` |
| Performance & Reliability | `pr` | `pr-tp-1`, `pr-s1`, `pr-s1-o1`, `pr-ad-1` |

### ID Type Codes
- `-tp-N` = Talking Point
- `-s<N>` = Scenario
- `-s<N>-o<N>` = Scenario Option
- `-ad-N` = Agree/Disagree Statement
- `-ref-N` = Reference Display
- `-sm-N` = Scenario Matching
- `-sm-N-b<N>` = Scenario Matching Bucket
- `-sm-N-c<N>` = Scenario Matching Card
- `-sm-N-dp<N>` = Debrief Prompt

## Activity Type 1: Scenario

A scenario presents a conversation situation with 2+ options representing different design approaches (typically Phase 1 vs Goal).

```typescript
{
  id: "PREFIX-s<N>",
  title: "Short Descriptive Title",
  activityTitle?: "Optional custom title shown in the activity card",
  context: "1-2 sentences describing the situation",
  dialogue: [
    { speaker: "user", text: "What the employee says" },
    { speaker: "bryte", text: "What the chatbot says (if showing current behavior)" },
    // "context" speaker for narrative/system context
    { speaker: "context", text: "Background info like '2 hours ago, the user was comparing dental plans.'" },
  ],
  relatedTalkingPointId?: "PREFIX-tp-N", // Optional in TS interface, but ALWAYS provide it — the activity page uses this to associate scenarios with talking points
  responsibility?: ["Product", "Design"],  // Optional team tags
  options: [
    {
      id: "PREFIX-s<N>-o1",
      label: "Short Option Name",        // e.g., "Always Clarify", "Silent Switch"
      cardLabel?: "Optional label override for the card",
      phase: "Phase 1" | "Goal",        // Which maturity phase this represents
      description: "What Bryte does in this approach",
      clarification?: "Trade-off explanation or reasoning",
      exampleDialogue?: [               // Optional example of how this option plays out
        { speaker: "bryte", text: "..." },
      ],
    },
    // At least 2 options, can have 3-4
  ],
}
```

### Content Guidelines for Scenarios
- **Context**: Set the scene in 1-2 sentences. Include who the user is and what they're doing.
- **Dialogue**: Show the conversation up to the decision point. End with the user's message or the point where Bryte needs to respond.
- **Options**: Each option should represent a genuinely different design choice, not just wording variations. Label should be 2-4 words. Phase 1 options are simpler/safer; Goal options are more sophisticated.
- **Clarification**: Explain the trade-off — what's gained and lost with this approach.
- **exampleDialogue**: Use when the option needs to show HOW Bryte would respond, not just describe it. Common for confirmation patterns, phrasing choices.

## Activity Type 2: Agree/Disagree Statement

A provocative statement that forces the team to take a position on a design principle.

```typescript
{
  id: "PREFIX-ad-N",
  statement: "A clear, debatable assertion about how Bryte should behave",
  activityTitle?: "Optional title for the activity card",
  context: "Why this matters — what's the trade-off being explored",
  relatedTalkingPointId: "PREFIX-tp-N",
  responsibility?: ["Product", "Design"],
  dialogue?: [                           // Optional conversation example illustrating the statement
    { speaker: "user", text: "..." },
    { speaker: "bryte", text: "..." },
  ],
}
```

### Content Guidelines for Agree/Disagree
- **Statement**: Should be opinionated and absolute (use "always", "never", "must"). This forces the team to engage with the extremes.
- **Context**: Frame the trade-off neutrally. Present both sides briefly.
- **Dialogue**: Include when the statement needs a concrete example to understand what it means in practice.

## Activity Type 3: Reference Display

Shows a list of agents/systems/tags for the team to review and annotate via sticky notes.

```typescript
{
  id: "PREFIX-ref-N",
  title: "Display Title",
  activityTitle?: "Optional title for the activity card",
  description: "Instructions for how to use this reference. Tell the team what to look for or annotate.",
  tags: [                               // List of items to review
    "I-9 Agent",
    "RdyCourseAssistant",
    "Holiday Agent",
    // ... standard agent list or custom items
  ],
  relatedTalkingPointId: "PREFIX-tp-N",
  responsibility?: ["Design", "Product"],
}
```

### Standard Agent Tags (reuse when applicable)
```
"I-9 Agent", "RdyCourseAssistant", "Holiday Agent", "Leave Agent",
"RdyWFMTimeSheetChangeRequestAgent", "Schedule Agent",
"Time Off Calendar Agent+Time Off Request Agent", "RdyMyPayInfo",
"RdyEmployeeSetupDirectDeposit", "Integrations Agent",
"Timesheet Agent", "Clock Agent", "Accruals Agent", "RdyMyPayInfo",
"RdyEmployeeSetupDirectDeposit", "Integrations Agent", "Timesheet Agent",
"Clock Agent", "Accruals Agent"
```

### Content Guidelines for Reference Displays
- **Description**: Give clear instructions — what should the team do with these tags? Review, classify, annotate, list specific things for each.
- **Tags**: Usually the standard agent list, but can be custom items (data types, policy categories, etc.).

## Activity Type 4: Scenario Matching

Interactive sorting/classification activity where users drag cards into buckets.

```typescript
{
  id: "PREFIX-sm-N",
  title: "Short Title",
  activityTitle?: "Optional activity card title",
  instruction: "Clear directions for the sorting task",
  relatedTalkingPointId: "PREFIX-tp-N",
  responsibility?: ["Design", "Product"],
  buckets: [
    {
      id: "PREFIX-sm-N-b1",
      label: "Bucket Name",              // Short label, 2-4 words
      color: string,                      // Tailwind color token: "blue", "red", "green", "yellow", "emerald", "amber", "sky" (any valid Tailwind color works)
      description: "What belongs in this bucket",
      examples: ["One example item"],     // Can be empty array
      requiresReason?: true,              // If true, user must explain their choice
      reasonPrompt?: "Write what the ideal response should be",
    },
    // 2-4 buckets
  ],
  cards: [
    {
      id: "PREFIX-sm-N-c<N>",
      userQuote: "The text on the card — a question, data type, or scenario",
      contextLabel: "Category or context tag",
      riskLevel: "low" | "medium" | "high",
      detail?: "Extended description shown when card is expanded",
    },
    // 5-12 cards typically
  ],
  feedbackPrompt?: "Question shown after sorting to capture overall reflections",
  debriefPrompts?: [
    {
      id: "PREFIX-sm-N-dp<N>",
      prompt: "A fill-in-the-blank or open question for group reflection",
      placeholder?: "Hint text for the answer",
    },
  ],
}
```

### Content Guidelines for Scenario Matching
- **Buckets**: Use 2-4 buckets. Color-code meaningfully (green=safe, red=danger, blue=neutral, amber=caution). At most one bucket should have `requiresReason: true`.
- **Cards**: 5-12 cards. Mix risk levels. User quotes should be concrete and specific.
- **Debrief prompts**: Use for pattern recognition — "A query is simple when ___."

## Talking Points

Every activity MUST link to a talking point via `relatedTalkingPointId`. Talking points are the core alignment questions.

```typescript
{
  id: "PREFIX-tp-N",
  number: N,                            // Sequential, 1-based within the topic
  text: "An open-ended question that frames the discussion",
}
```

### Content Guidelines for Talking Points
- Frame as questions, not statements
- Should be debatable with multiple valid answers
- 3-5 per topic is typical

## Sample Stickers

Seed sticky notes that appear on the discussion board. These represent example viewpoints from fictional team members.

```typescript
{
  sectionId: "PREFIX-s1" | "PREFIX-ad-1" | "PREFIX-ref-1" | "PREFIX-sm-1",  // Links to an activity
  content: "A short opinion or observation (1-2 sentences)",
  authorName: "Alex" | "Jordan" | "Sam" | "Morgan" | "Taylor" | "Riley" | "Sarah" | "Mike",
  color: "yellow" | "pink" | "blue" | "green" | "purple" | "orange",
}
```

### Content Guidelines for Sample Stickers
- Use different author names and colors for variety
- Content should represent different viewpoints — some agreeing, some disagreeing
- Keep to 1-2 sentences
- 2-4 stickers per activity is typical

## Checklist Items

Post-discussion action items the team should complete.

```typescript
{
  label: "A specific, actionable deliverable or decision to make",
  orderIndex: N,  // 0-based sequential
}
```

## Step-by-Step: Adding Activities to an Existing Topic

1. **Read the topic** — Find the topic variable in `shared/discussion-data.ts` and understand its existing talking points and activities.
2. **Plan activities** — Decide which activity types to add and which talking points they relate to. You may need to add new talking points first.
3. **Add talking points** (if needed) — Add to the `talkingPoints` array. Increment the `number` field and use the next available `-tp-N` ID.
4. **Add activities** — Add to the appropriate arrays (`scenarios`, `agreeDisagreeStatements`, `referenceDisplays`, `scenarioMatchings`).
5. **Add sample stickers** — Add 2-3 sample stickers per new activity to the `sampleStickers` array.
6. **Add checklist items** — If the new activities introduce decisions that need explicit agreement, add checklist items.
7. **Test** — The activity page auto-discovers activities by matching `relatedTalkingPointId`, so no routing changes are needed.

## Step-by-Step: Creating a New Topic

1. **Choose ID and prefix** — Pick a unique kebab-case ID and a short prefix (2-4 chars).
2. **Create the TopicConfig** — Define the full object with all required fields.
3. **Add to TOPICS array** — Add the variable to the `TOPICS` array in `shared/discussion-data.ts`.
4. **Seed data** — To persist sample stickers and checklist items in the database, add entries to the arrays in `server/smart-sync.ts`:
   - **SEED_STICKERS** format: `{ id: "<uuid>", sectionId: "<activity-id>", content: "...", authorName: "...", color: "...", positionX: 0, positionY: 0, isExample: true, authorId: "" }`
   - **SEED_CHECKLIST** format: `{ id: "<uuid>", topicId: "<topic-id>", label: "...", orderIndex: N }`
   - Generate proper UUIDs for each entry. The `sectionId` in SEED_STICKERS must match an activity ID (e.g., `"cf-s1"`, `"drp-ad-1"`). The `topicId` in SEED_CHECKLIST must match the topic's `id` field.
   - Smart sync runs on every server startup: it upserts seed stickers by ID and inserts new checklist items.
   - For framework data, the `sync` command is also available.
5. **Verify** — The topic automatically appears in the sidebar navigation via the dashboard. No separate route registration needed — the activity page uses dynamic routing (`/activity/:topicId`).

## Common Patterns

### Phase 1 vs Goal Options
- **Phase 1**: Simpler, safer, easier to build. Often "always do X" or "minimum viable" approach.
- **Goal**: More sophisticated, context-aware, personalized. Requires more engineering work.

### Dialogue Speakers
- `"user"` — The employee asking questions
- `"bryte"` — The AI chatbot responding
- `"context"` — Narrative context (not spoken), used for background info like time passing

### HCM Domain Context
The chatbot ("Bryte") is an HR assistant for an HCM application. Common domains:
- Benefits (dental, medical, FSA, 401k, tuition reimbursement)
- Payroll (direct deposit, W-4, paystubs)
- Time Off (PTO, sick leave, bereavement, FMLA)
- Timesheets (clock in/out, corrections)
- Compliance (training, I-9)
- Employee data (address, phone, personal info)

### Agent Names Used in Reference Displays
When listing agents for the team to review, use the standard list:
`I-9 Agent`, `RdyCourseAssistant`, `Holiday Agent`, `Leave Agent`, `RdyWFMTimeSheetChangeRequestAgent`, `Schedule Agent`, `Time Off Calendar Agent+Time Off Request Agent`, `RdyMyPayInfo`, `RdyEmployeeSetupDirectDeposit`, `Integrations Agent`, `Timesheet Agent`, `Clock Agent`, `Accruals Agent`
