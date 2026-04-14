import { db } from "./db";
import { decisions } from "@shared/schema";
import { sql, eq, and, notInArray } from "drizzle-orm";

/**
 * SEED DECISIONS — Dev → Prod Sync Behavior
 *
 * OVERWRITTEN: question text, description, category, phase, sortOrder, displayLabel
 * NEVER OVERWRITTEN: status (open/in_discussion/decided), responsibility changes made by users
 *
 * New decisions are inserted; existing ones have their text/phase updated
 * but user-set statuses are preserved.
 */
const SEED_DECISIONS = [
  { id: "888e0fa7-2e2d-438e-8a87-d004467e28f1", question: "Define routing and intent detection strategy (method, confidence thresholds, and fallback behavior)", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "phase1" },
  { id: "2e38bf2a-4e14-4611-9bff-65afb765caf9", question: "Define mid-conversation switching and transition behavior", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 2, displayLabel: null, phase: "phase1" },
  { id: "397cdc47-de4e-4edf-937f-10f61f7873cb", question: "Define multi-step workflow sequences and dependencies", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 3, displayLabel: null, phase: "phase1" },
  { id: "bcd42f2e-5aa9-4a82-b5fd-0570c48f4c9f", question: "Define what context gets passed between agents during handoffs (conversation history, intent, form data, error history)", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 4, displayLabel: null, phase: "phase1" },
  { id: "e565175e-2b62-43d0-824e-35b5b6e3dd47", question: "Define how many active topic threads to maintain and how to resurface prior topics", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 5, displayLabel: null, phase: "both" },
  { id: "3875f624-d148-4db8-afe0-3fc608a2be26", question: "Define orchestrator logging requirements (routing decisions, handoff events)", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 6, displayLabel: null, phase: "phase1" },
  { id: "a1f2b3c4-d5e6-7890-abcd-100000000001", question: "Define misroute correction flow — how Bryte recovers when it routes to the wrong agent", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 7, displayLabel: null, phase: "phase1" },
  { id: "a1f2b3c4-d5e6-7890-abcd-100000000002", question: "Define how the orchestrator manages session timeouts and context resumption", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 8, displayLabel: null, phase: "both" },
  { id: "a1f2b3c4-d5e6-7890-abcd-100000000003", question: "Define whether users should perceive Bryte as one unified persona or notice differences across domains", description: "", category: "Orchestrator", responsibility: "Design & Product", sortOrder: 9, displayLabel: null, phase: "phase1" },
  { id: "d9c3f4a5-6b78-9012-cdef-012345678901", question: "Define question grouping and sequencing strategy (batch vs. one-at-a-time)", description: "", category: "Conversation Flow", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "both" },
  { id: "c8b2e3f4-5a67-8901-bcde-f01234567890", question: "Define topic transition behavior (how the agent handles switching between topics)", description: "", category: "Conversation Flow", responsibility: "Design & Product", sortOrder: 2, displayLabel: null, phase: "phase1" },
  { id: "758651d2-bcf0-4493-92ad-b1ebc1fcb7fe", question: "Define confirmation criteria and format/pattern", description: "", category: "Conversation Flow", responsibility: "Design & Product", sortOrder: 3, displayLabel: null, phase: "phase1" },
  { id: "237bf212-eb51-4abe-82b8-ed15cbfeb800", question: "Define response verbosity — how much should Bryte say and when should it add context?", description: "", category: "Conversation Flow", responsibility: "Design & Product", sortOrder: 4, displayLabel: null, phase: "phase1" },
  { id: "dd1ebed3-9ca2-4523-a10e-fc18c075c069", question: "Define data retention and persistence policies (what to store, what never to store, and how long)", description: "", category: "Conversation Memory", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "both" },
  { id: "e45f3fd6-54b5-46ab-b225-67ca105a9b5f", question: "Write state handoff patterns between agents", description: "", category: "Conversation Memory", responsibility: "Design", sortOrder: 2, displayLabel: null, phase: "phase1" },
  { id: "4bb5e4dd-0f03-40df-a641-08b1cdca0200", question: "Review scope and technical feasibility for state management", description: "", category: "Conversation Memory", responsibility: "All Teams", sortOrder: 5, displayLabel: null, phase: "phase1" },
  { id: "8c2936c3-1e23-4387-9727-2a32bb32383d", question: "Write state management instructions for model (based on team decisions)", description: "", category: "Conversation Memory", responsibility: "Design", sortOrder: 6, displayLabel: null, phase: "phase1" },
  { id: "29d149ae-e19f-4d22-b91f-493b7ad593e9", question: "Decide how Bryte detects emotional cues — keyword-only or include subtle signals like 'Fine' and 'Whatever'?", description: "", category: "Empathy", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "both" },
  { id: "4c881cfd-f808-4521-b5a1-074091bf8c1d", question: "Should Bryte acknowledge emotion before giving the answer, or does it depend on the situation?", description: "", category: "Empathy", responsibility: "Design & Product", sortOrder: 2, displayLabel: null, phase: "both" },
  { id: "f1a57610-c709-49ae-919f-d13a86f1b20a", question: "At what point should Bryte proactively offer a human when a user is in distress?", description: "Define the triggers for proactive human escalation: number of messages without resolution (e.g., 8+), time spent (e.g., 15+ minutes), distress keywords ('I can't take it anymore'), or a combination. The user shouldn't have to ask for a human — Bryte should recognize the breaking point and offer.", category: "Recovery & Escalation", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "phase1" },
  { id: "edde40bb-93c0-4b37-b07f-7c4a152ee093", question: "Which topics and agents need empathetic language by default (bereavement, medical leave, termination, payroll errors)?", description: "", category: "Empathy", responsibility: "Design & Product", sortOrder: 4, displayLabel: null, phase: "phase1" },
  { id: "pr-decision-resp-time", question: "Define delay communication behavior", description: "", category: "Performance & Reliability", responsibility: "Design & Product", sortOrder: 1, displayLabel: null, phase: "both" },
  { id: "pr-decision-uptime", question: "Define uptime and reliability targets and maintenance communication", description: "", category: "Performance & Reliability", responsibility: "Design & Product", sortOrder: 2, displayLabel: null, phase: "both" },
  { id: "c9324578-73fb-432d-96a9-a43bf6a6be57", question: "Map API error codes to user-friendly messages", description: "Translate technical error codes into messages users can actually understand. e.g., Instead of \"Error 503: Service unavailable,\" say \"Our payroll system is temporarily down — please try again in a few minutes.\"", category: "Recovery & Escalation", responsibility: "Design & Engineering", sortOrder: 2, displayLabel: null, phase: "phase1" },
  { id: "06eccb8b-7c9a-4f17-8ac9-d5612b3f51ad", question: "Write conversation recovery patterns (ambiguity, knowledge gaps, misunderstanding)", description: "Write patterns for how the agent recovers from conversational failures. e.g., Ambiguity: \"I want to make sure I help with the right thing — are you asking about X or Y?\" Knowledge gap: \"I don't have that information, but I can connect you with someone who does.\"", category: "Recovery & Escalation", responsibility: "Design", sortOrder: 3, displayLabel: null, phase: "phase1" },
  { id: "a945d9ba-a889-450e-abc0-5725c34c9389", question: "Write system error message templates", description: "Create reusable templates for system error messages that are consistent, clear, and include next steps. e.g., \"Something went wrong while processing your request. Your data has been saved — please try again or contact support.\"", category: "Recovery & Escalation", responsibility: "Design", sortOrder: 4, displayLabel: null, phase: "phase1" },
  { id: "ff2bb93d-e75b-437d-83bf-6e3baa46c8cd", question: "Define Phase 1 scope and technical feasibility for recovery management", description: "Align all teams on what recovery scenarios are in scope for Phase 1 and what's technically feasible — which error types to handle, retry complexity, human escalation paths. Complex multi-agent failures and proactive error prevention can be deferred to later phases.", category: "Recovery & Escalation", responsibility: "Design & Product", sortOrder: 5, displayLabel: null, phase: "phase1" },
];

const PHASE_MAP: Record<string, string> = {};
SEED_DECISIONS.forEach(d => { PHASE_MAP[d.id] = d.phase; });

const CONVERSATION_FLOW_SEED_IDS = SEED_DECISIONS
  .filter(d => d.category === "Conversation Flow")
  .map(d => d.id);

export async function seedDecisions() {
  const [result] = await db.select({ count: sql<number>`count(*)` }).from(decisions);
  const count = Number(result.count);

  if (count === 0) {
    await db.insert(decisions).values(SEED_DECISIONS);
    console.log(`Seeded ${SEED_DECISIONS.length} decisions`);
  } else {
    console.log("Decisions already exist, running full sync...");
    await syncAllSeededDecisions();
  }
}

async function syncAllSeededDecisions() {
  const seedIds = SEED_DECISIONS.map(d => d.id);
  let inserted = 0;
  let updated = 0;

  const deleted = await db
    .delete(decisions)
    .where(notInArray(decisions.id, seedIds))
    .returning();
  if (deleted.length > 0) {
    console.log(`Removed ${deleted.length} obsolete decision(s)`);
  }

  for (const seedQ of SEED_DECISIONS) {
    const [existing] = await db
      .select({ id: decisions.id, question: decisions.question, description: decisions.description, sortOrder: decisions.sortOrder, responsibility: decisions.responsibility, phase: decisions.phase, category: decisions.category, displayLabel: decisions.displayLabel })
      .from(decisions)
      .where(eq(decisions.id, seedQ.id));

    if (!existing) {
      await db.insert(decisions).values(seedQ);
      inserted++;
    } else {
      const needsUpdate =
        existing.question !== seedQ.question ||
        existing.description !== (seedQ.description || null) ||
        existing.sortOrder !== seedQ.sortOrder ||
        existing.responsibility !== seedQ.responsibility ||
        existing.phase !== seedQ.phase ||
        existing.category !== seedQ.category ||
        existing.displayLabel !== (seedQ.displayLabel || null);

      if (needsUpdate) {
        await db.update(decisions).set({
          question: seedQ.question,
          description: seedQ.description,
          responsibility: seedQ.responsibility,
          category: seedQ.category,
          sortOrder: seedQ.sortOrder,
          displayLabel: seedQ.displayLabel,
          phase: seedQ.phase,
          updatedAt: new Date(),
        }).where(eq(decisions.id, seedQ.id));
        updated++;
      }
    }
  }

  if (inserted > 0 || updated > 0) {
    console.log(`Synced decisions: ${inserted} inserted, ${updated} updated`);
  } else {
    console.log("All seeded decisions are up to date");
  }
}

export async function syncConversationFlowQuestions() {
  const deleted = await db
    .delete(decisions)
    .where(
      and(
        eq(decisions.category, "Conversation Flow"),
        notInArray(decisions.id, CONVERSATION_FLOW_SEED_IDS)
      )
    )
    .returning();

  if (deleted.length > 0) {
    console.log(`Removed ${deleted.length} old Conversation Flow question(s)`);
  }

  const finalCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(decisions)
    .where(eq(decisions.category, "Conversation Flow"));
  console.log(`Conversation Flow now has ${Number(finalCount[0].count)} question(s)`);
}

async function updatePhaseTags() {
  const allDecisions = await db.select({ id: decisions.id, phase: decisions.phase }).from(decisions);
  let updated = 0;
  for (const d of allDecisions) {
    const expectedPhase = PHASE_MAP[d.id];
    if (expectedPhase && d.phase !== expectedPhase) {
      await db.update(decisions).set({ phase: expectedPhase }).where(eq(decisions.id, d.id));
      updated++;
    }
  }
  if (updated > 0) {
    console.log(`Updated phase tags on ${updated} decision(s)`);
  }
}

export async function seedAllData() {
  console.log("=== Starting seedAllData ===");
  await seedDecisions();
  console.log("=== Running syncConversationFlowQuestions ===");
  await syncConversationFlowQuestions();
  console.log("=== Running updatePhaseTags ===");
  await updatePhaseTags();

  const { smartSync } = await import("./smart-sync");
  await smartSync();

  console.log("=== seedAllData complete ===");
}
