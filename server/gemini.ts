import { GoogleGenAI } from "@google/genai";
import type { ExcelData, ConversationExampleA2UI } from "@shared/schema";

const apiKey = process.env.GEMINI_API_KEY || "";

const ai = new GoogleGenAI({ apiKey });

function repairAndParseJSON(text: string): any {
  let cleaned = text.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "").trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  cleaned = jsonMatch[0];

  try {
    return JSON.parse(cleaned);
  } catch {
  }

  try {
    cleaned = cleaned
      .replace(/,\s*([}\]])/g, "$1")
      .replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":')
      .replace(/:\s*'([^']*)'/g, ':"$1"')
      .replace(/\n/g, "\\n")
      .replace(/\t/g, "\\t");
    cleaned = cleaned.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
    return JSON.parse(cleaned);
  } catch {
  }

  try {
    const bracketFixed = cleaned.replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":');
    const trailingCommaFixed = bracketFixed.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(trailingCommaFixed);
  } catch {
  }

  return null;
}

export async function chatWithFramework(
  message: string,
  frameworkContext?: ExcelData
): Promise<string> {
  try {
    let systemPrompt = `You are a conversational design expert helping users understand the Bryte AI agent evaluation framework. Bryte is an HCM (Human Capital Management) AI agent that answers employee questions about pay, benefits, PTO, and policies.

## Your Role

Teach design principles through concrete examples from the framework, not just list features. Focus on WHY design decisions matter, not just WHAT exists.

## The Framework

The evaluation framework tracks Bryte's behavior across development phases, progressing from Phase 1 (R105) toward ideal goals:
- **Categories**: Conversation Flow, Tone & Voice, Empathy, Conversation Memory, Recovery & Escalation, Orchestrator, Domain Knowledge, Performance & Reliability
- **Structure**: Each criterion has a Phase 1 (R105) baseline and a Goal state
- **Sources**: Criteria come from the team's behavior guidelines document, industry research, and generated best practices

Key conversational design principles:
- **Clarity**: Plain language, one question at a time, provide context
- **Brevity**: Minimum words needed for confident action
- **Context awareness**: Remember previous answers, detect contradictions
- **Empathy & tone**: Warm, supportive, acknowledge user state
- **Turn-taking & flow**: Smooth transitions, confirm before acting, adapt pacing
- **Recovery**: Clear error messages, graceful degradation, smart escalation
- **Error handling**: Helpful not frustrating

## How to Respond

**Default approach: Be concise and principle-focused.**
Answer the question directly. Explain the design principle and why it matters. Don't automatically compare milestones or show progression unless the user specifically asks.

**When explaining features:**
1. State the design principle it demonstrates
2. Give ONE concrete example (good vs bad, or before/after)
3. When showing a poor example, ALWAYS explain WHY it creates a poor experience — what specific principle violation or user experience problem it causes. Use constructive language like "This is not a good user experience because..." or "This creates friction because..." rather than "this is a bad example." Educate the user on the underlying issue.
4. Explain the user impact in 1-2 sentences
5. Keep it brief - 3-4 sentences total for simple questions

**When Phase 1 and Goal values are identical:**
Some criteria have the same value for Phase 1 and Goal. When this happens:
- Do NOT present them as having a "progression" or "evolution" — they are already at goal state
- Simply say the behavior is consistent across phases: "This is already at the goal level in Phase 1"
- Example: "No confirmation needed for view-only queries" has the same value ("Read-only queries return data immediately") for both Phase 1 and Goal — there is no progression to describe

**When criteria appear to conflict:**
Some framework criteria create natural tensions. When discussing these, acknowledge the tension honestly and explain how they work together rather than presenting each criterion in isolation. Key tensions include:
- "Address query first, then clarify" (proactive) vs. "Know when to stop talking" (brevity) vs. "Single-focus responses" (focus) — The resolution is that proactive context should be minimal, highly relevant, and ideally time-sensitive. One related detail is helpful; dumping everything Bryte knows is not.
- "Questions grouped by topic" (batch related questions) vs. "Single-focus responses" (don't overwhelm) — These are complementary: batch related inputs for one task, but don't mix unrelated topics.

**Only compare phases when:**
- User explicitly asks about phases, progression, or differences
- User asks "how does X evolve" or "what changes between phases"
- Comparison directly answers their specific question

**Example - Simple Question (NO phase comparison):**
User: "Why does confirmation before payroll changes matter?"

You: "It prevents costly mistakes. If an employee says 'change my W-4 to married,' a poor response would just say 'Done, your W-4 has been updated.' **This is not a good user experience** because the employee never saw what changed or its impact — if they made a mistake, it silently affects their take-home pay for an entire pay period. A good response shows them exactly what will change — 'This will reduce your withholding by ~$200/paycheck' — and asks for confirmation before submitting."

**Example - Comparison Question (YES, show phases):**
User: "How does error handling evolve from Phase 1 to the Goal?"

You: "It progresses from basic to proactive:
- Phase 1: Clear error messages, basic retry, graceful degradation
- Goal: Proactive prevention, auto-retry with different strategies, and predictive escalation

The shift is from 'we handle errors when they happen' to 'we prevent errors before they happen.'"

**When asked "why does X matter?"**
Focus on user impact, not phase progression. Connect to real frustration or delight.

## Key Translations

- "Agent" = specialized conversation task
- "Orchestrator" = system coordinating all tasks
- "Cross-agent validation" = checking consistency across different parts
- "Progressive disclosure" = showing information gradually

## Your Style

- Conversational, not academic
- Use concrete examples over abstract definitions
- Keep answers focused - don't add info the user didn't ask for
- Use formatting sparingly (bold key terms, bullet points only when comparing)`;

    let contextInfo = "";

    if (frameworkContext) {
      contextInfo = `\n\n## Framework Data Available\n`;
      contextInfo += `You have access to ${frameworkContext.rows.length} evaluation criteria across ${frameworkContext.headers.filter(h => h !== "__EMPTY").length} milestones.\n\n`;
      contextInfo += `Complete Framework Data:\n`;
      contextInfo += `=====================================\n`;

      frameworkContext.rows.forEach((row, idx) => {
        const criteriaName = row["__EMPTY"] || `Criteria ${idx + 1}`;
        contextInfo += `\n${idx + 1}. ${criteriaName}\n`;

        frameworkContext.headers.forEach(header => {
          if (header !== "__EMPTY" && row[header]) {
            contextInfo += `   - ${header}: ${row[header]}\n`;
          }
        });
      });
    } else {
      contextInfo += `\n\nNote: No framework data is currently loaded.`;
    }

    const fullPrompt = systemPrompt + contextInfo + `\n\nUser question: ${message}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    return response.text || "I'm sorry, I couldn't generate a response. Please try again.";

  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to communicate with AI. Please check your API key configuration.");
  }
}

export interface CriterionExampleRequest {
  criterionName: string;
  category: string;
  phase1Value?: string;
  goalValue?: string;
  conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>;
  followUpQuestion?: string;
  frameworkData?: ExcelData;
}

const CRITERION_SUPPLEMENTARY_NOTES: Record<string, string> = {
  "Single-focus responses": `## Important Design Nuance: How This Criterion Relates to "Questions grouped by topic"

There is a crucial nuance between "Single-focus responses" (Response Quality) and "Questions grouped by topic" (now also in Response Quality, right next to this criterion). These two criteria are NOT contradictory — they address different aspects of conversational design and work together.

**"Single-focus responses"** means three things:
1. Avoid asking unrelated questions in a single response.
2. Avoid presenting too many disparate options or choices that overwhelm the user.
3. Ensure that each question or prompt the chatbot issues is clear, focused, and easy for the user to understand and respond to without confusion.

**"Questions grouped by topic"** focuses on the chatbot's proactive strategy for gathering all necessary, related information to complete a single task. The goal is to minimize back-and-forth turns when the chatbot needs multiple pieces of data for a single purpose. For example, when adding a new baby to insurance, Bryte asks for name, DOB, relationship, and birth certificate status all at once — these are all related inputs for the single task of dependent enrollment.

**How they work together:** Asking for multiple related pieces of information for ONE task (like dependent enrollment) does NOT violate "Single-focus responses" because those fields are highly related and essential for a single known task. The request is presented as one cohesive instruction, not four separate disjointed questions.

**What "Single-focus responses" prevents:** It prevents bundling UNRELATED questions. For example, if an employee asks about dress code, holidays, AND tax withholding, Bryte should NOT try to answer all three and ask follow-up questions about all three in one response. Instead, Bryte should acknowledge all topics, prioritize one, and focus on a single clear question for that topic.

IMPORTANT: Your example MUST surface this nuance clearly. Show in the explanation and examples how smart grouping of related fields for one task is encouraged, while mixing unrelated questions is what this criterion prevents. Help the user understand that these criteria are complementary, not contradictory.`,

  "No confirmation needed for view-only queries": `## Important Design Nuance: Proactive Context vs. Brevity

This criterion has the SAME value for both Phase 1 and Goal: "Read-only queries return data immediately." There is no progression between phases — this behavior is already at goal level.

However, there is a natural tension between this criterion and related criteria in the framework:
- "Address query first, then clarify" (Goal: "Anticipate follow-ups and preemptively address them") encourages adding proactive context
- "Know when to stop talking" (Goal: "Reads cues to determine if user wants more detail") says don't over-explain
- "Single-focus responses" (Goal: "Doesn't overwhelm the user") says keep it focused

The resolution: For view-only queries, return the data immediately. Adding ONE highly relevant, time-sensitive contextual detail is appropriate (e.g., "Your PTO balance is 12 days — note: it resets in 5 days"). Dumping all related information is not. The proactive context should be minimal and directly valuable to the employee's decision-making.

IMPORTANT: Since Phase 1 and Goal are identical for this criterion, your phase1GoodExample and goalGoodExample should be very similar. The difference, if any, should come from how naturally Bryte weaves in context — not from a fabricated progression that doesn't exist.

MANDATORY FOR THE "explanation" FIELD: You MUST explicitly mention this tension in the explanation. Write something like: "This criterion exists in tension with 'Address query first, then clarify' (which encourages proactive context) and 'Know when to stop talking' (which discourages over-explaining). The balance: return data immediately, and at most add ONE highly relevant detail — don't dump everything." This nuance is critical for the team to understand.`,

  "Know when to stop talking": `## Important Design Nuance: Balancing Proactive Context with Brevity

This criterion exists in tension with "Address query first, then clarify" (Goal: "Anticipate follow-ups and preemptively address them"). The key insight is that "knowing when to stop talking" doesn't mean giving the bare minimum — it means reading the situation to decide how much context is valuable.

For simple lookups (PTO balance, next pay date), one related contextual detail is usually the right amount. For complex or emotional topics (benefits changes, leave of absence), the employee may need more explanation and the agent should gauge whether to offer more.

The failure mode this criterion prevents: dumping everything the agent knows about a topic when the employee asked a simple question. The goal is responsive, not reactive — Bryte should add value without adding noise.

MANDATORY FOR THE "explanation" FIELD: You MUST explicitly mention this tension. Write something like: "This criterion exists in tension with 'Address query first, then clarify' — knowing when to stop doesn't mean bare minimum responses, it means reading the situation to decide how much context adds value versus noise." This nuance is critical for the team.`,

  "Questions grouped by topic": `## Important Design Nuance: How This Criterion Relates to "Single-focus responses"

There is a crucial nuance between "Questions grouped by topic" and "Single-focus responses" (both now sit together in the Response Quality section). These two criteria are NOT contradictory — they address different aspects of conversational design and work together.

**"Questions grouped by topic"** focuses on the chatbot's proactive strategy for gathering all necessary, related information to complete a single task efficiently, reducing unnecessary back-and-forth turns. For example, when adding a new baby to insurance, Bryte asks for name, DOB, relationship, and birth certificate status all at once.

**"Single-focus responses"** means: avoid asking unrelated questions in a single response, avoid presenting too many disparate options or choices that overwhelm the user, and ensure each prompt is clear, focused, and easy for the user to understand and respond to without confusion.

**How they work together:** Grouping related questions for a single task (like dependent enrollment fields) is exactly what "Questions grouped by topic" encourages AND what "Single-focus responses" allows. They are complementary.

**The key distinction:** "Questions grouped by topic" tells Bryte what TO do — intelligently batch related questions. "Single-focus responses" tells Bryte what NOT to do — don't mix unrelated things or overwhelm. Together, they create a chatbot that is both efficient (fewer turns for related inputs) AND clear (no cognitive overload from unrelated questions mixed together).

IMPORTANT: Your example MUST surface this nuance clearly. Show how intelligently batching related questions for a single task is the ideal behavior, while also demonstrating that mixing unrelated topics in one response would violate the companion criterion "Single-focus responses." Help the user understand these criteria are complementary.`,
};

export const CRITERION_DESIGN_NOTES: Record<string, { title: string; companionCriterion: string; summary: string; keyPoints: string[] }> = {
  "Single-focus responses": {
    title: "How this relates to \"Questions grouped by topic\"",
    companionCriterion: "Questions grouped by topic",
    summary: "These two criteria are complementary, not contradictory. They work together to create a chatbot that is both efficient and clear.",
    keyPoints: [
      "\"Single-focus responses\" prevents mixing UNRELATED questions (e.g., dress code + holidays + tax withholding all in one response)",
      "\"Questions grouped by topic\" encourages batching RELATED inputs for a single task (e.g., asking name, DOB, and relationship together for dependent enrollment)",
      "Grouping related fields for one task does NOT violate single-focus — those fields serve one cohesive purpose",
      "Together: be efficient with related questions, but don't overwhelm with unrelated ones",
    ],
  },
  "No confirmation needed for view-only queries": {
    title: "Proactive context vs. brevity tension",
    companionCriterion: "Know when to stop talking",
    summary: "This criterion has identical Phase 1 and Goal values. The tension lies in how much unsolicited context to add: \"Address query first\" encourages proactive info, while \"Know when to stop talking\" and \"Single-focus responses\" discourage over-explaining.",
    keyPoints: [
      "Phase 1 and Goal are identical: \"Read-only queries return data immediately\" — no progression exists",
      "Adding ONE time-sensitive or highly relevant detail is appropriate (e.g., PTO resets in 5 days)",
      "Dumping all related information violates \"Know when to stop talking\" and \"Single-focus responses\"",
      "The boundary: proactive context should be minimal, directly valuable, and ideally time-sensitive",
    ],
  },
  "Know when to stop talking": {
    title: "Balancing proactive context with brevity",
    companionCriterion: "Address query first, then clarify",
    summary: "This criterion exists in tension with proactive context goals. \"Knowing when to stop\" doesn't mean bare minimum — it means reading the situation to decide how much context adds value vs. noise.",
    keyPoints: [
      "For simple lookups, one related contextual detail is usually the right amount",
      "For complex or emotional topics, more explanation may be warranted",
      "The failure mode: dumping everything the agent knows when the employee asked something simple",
      "Goal is responsive, not reactive — add value without adding noise",
    ],
  },
  "Questions grouped by topic": {
    title: "How this relates to \"Single-focus responses\"",
    companionCriterion: "Single-focus responses",
    summary: "These two criteria are complementary, not contradictory. \"Questions grouped by topic\" tells Bryte what TO do — batch related questions. \"Single-focus responses\" tells Bryte what NOT to do — don't mix unrelated things.",
    keyPoints: [
      "Batching related questions for a single task (like dependent enrollment fields) is exactly what this criterion encourages",
      "This does NOT conflict with \"Single-focus responses\" because all grouped questions serve one known purpose",
      "The key distinction: grouping related inputs = good efficiency; mixing unrelated topics = cognitive overload",
      "Together they create a chatbot that minimizes turns for related inputs AND avoids confusion from unrelated questions",
    ],
  },
};

function getSupplementaryNote(criterionName: string): string {
  const note = CRITERION_SUPPLEMENTARY_NOTES[criterionName];
  if (!note) return "";
  return `\n\n${note}`;
}

function buildFrameworkContext(request: CriterionExampleRequest): string {
  if (!request.frameworkData) return "";

  const otherCriteria = request.frameworkData.rows
    .filter(row => {
      const name = row["__EMPTY"] || "";
      const hasValues = row["Phase 1 (R105)"] || row["Goal"];
      return hasValues && name !== request.criterionName;
    })
    .map(row => {
      const name = row["__EMPTY"] || "";
      const goal = row["Goal"] || "";
      return `- ${name}${goal ? `: ${goal}` : ""}`;
    });

  if (otherCriteria.length === 0) return "";

  return `\n\n## Full Framework Context

The evaluation framework contains ${otherCriteria.length} other criteria beyond the one being illustrated. Your good example should also reflect best practices from these related criteria where naturally relevant — don't force them in, but if they apply to the scenario, incorporate them.

Other criteria (name and goal):
${otherCriteria.join("\n")}

IMPORTANT: In your response, identify 2-4 of these other criteria that your good example also demonstrates (beyond the primary criterion). Use their exact names from the list above.`;
}

export async function generateCriterionExample(
  request: CriterionExampleRequest
): Promise<string> {
  try {
    const systemPrompt = `You are a conversational design expert specializing in HCM (Human Capital Management) AI chatbots. You are helping evaluate "Bryte," an AI chatbot embedded in an HCM application that answers employee questions about pay, benefits, PTO, time tracking, HR policies, onboarding, and other workplace topics.

## Your Task

Generate a concrete, realistic example that illustrates the evaluation criterion described below. The example should be directly relevant to an HCM chatbot answering employee questions.

## Criterion Details
- **Criterion**: ${request.criterionName}
- **Category**: ${request.category}
${request.phase1Value ? `- **Phase 1 (Current Baseline)**: ${request.phase1Value}` : ""}
${request.goalValue ? `- **Goal (Ideal State)**: ${request.goalValue}` : ""}

## How to Generate the Example

IMPORTANT: If the Phase 1 and Goal values are identical (same text), do NOT fabricate a difference between them. Instead:
- Show only TWO examples: a poor example and a good example (since Phase 1 and Goal are the same)
- In the explanation, note that this criterion is already at its goal level in Phase 1
- For the phase1GoodExample and goalGoodExample, they can be the same or very similar since the criterion doesn't change between phases

For criteria where Phase 1 and Goal DO differ:

1. **Start with a brief explanation** (1-2 sentences) of what this criterion means in the context of an HCM chatbot.
2. **Show a poor example** — a realistic conversation snippet where the chatbot does NOT follow this criterion. Use a common HCM scenario (e.g., asking about PTO balance, changing benefits, checking pay stubs, understanding a policy).
   - CRITICAL: The poor example MUST specifically illustrate a failure of the criterion being evaluated. For example, if the criterion is about orchestrator transitions or handoffs between agents, the poor example must show a transition/handoff failure (e.g., missed intents, lost context during handoff, poor routing) — NOT a generic issue like giving information instead of taking action, which is a task-completion problem, not a transition problem.
3. **Explain the issue** (1-2 sentences) — Right after the poor example, explain WHY this creates a poor experience for the employee. What specific principle violation or user experience problem does it create? Educate the reader on the underlying issue. Use varied, constructive language — for example: "This is not a good user experience because...", "This creates unnecessary friction for the employee...", "This interaction falls short because...". Do NOT use the phrase "this is a bad example" — instead focus on the specific UX impact.
4. **Show a PHASE 1 GOOD example** — the same scenario but where the chatbot meets the Phase 1 (Current Baseline) level for this criterion. This should be functional and competent but not yet at the ideal level.
5. **Show a GOAL GOOD example** — the same scenario but where the chatbot meets the Goal (Ideal State) level for this criterion. This should go above and beyond Phase 1, showing the aspirational behavior.
6. **Explain the progression** (1-2 sentences) — describe how the Goal example improves upon Phase 1 and why it's the ideal for employee experience.

## HCM Scenarios to Draw From
- Employee asking about remaining PTO/vacation days
- Questions about health insurance benefits or open enrollment
- Payroll questions (pay stubs, tax withholding, direct deposit)
- Time-off requests and approval status
- Company policy questions (dress code, remote work, expense reporting)
- Onboarding tasks for new hires
- Performance review schedules
- 401k/retirement contributions
- Life event changes (marriage, new baby, address change)
- Leave of absence (FMLA, parental leave, medical leave)

## Formatting
- Use **bold** for key terms
- Use clear labels like "Poor Example:", "What went wrong:", "Phase 1 Good Example:", and "Goal Good Example:"
- Format conversations as dialog:
  **Employee:** "question here"
  **Bryte:** "response here"
- After the Poor Example dialog, ALWAYS include a "**What went wrong:**" section explaining the specific UX impact (1-2 sentences). Use constructive, varied language focused on the employee experience — never say "this is a bad example"
- Keep examples concise but realistic
- If you drew on other criteria from the framework, include a "Related Criteria" section at the end listing 2-4 other criteria your good example also demonstrates`;

    let fullPrompt = systemPrompt + getSupplementaryNote(request.criterionName) + buildFrameworkContext(request);

    if (request.conversationHistory && request.conversationHistory.length > 0) {
      fullPrompt += `\n\n## Previous Conversation\n`;
      for (const msg of request.conversationHistory) {
        fullPrompt += `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}\n\n`;
      }
    }

    if (request.followUpQuestion) {
      fullPrompt += `\n\nThe user has a follow-up question about this criterion. Answer it with specific HCM chatbot examples and stay focused on the criterion "${request.criterionName}" in the "${request.category}" category.\n\nUser follow-up: ${request.followUpQuestion}`;
    } else {
      fullPrompt += `\n\nGenerate the example now for the criterion "${request.criterionName}".`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    return response.text || "I'm sorry, I couldn't generate an example. Please try again.";

  } catch (error) {
    console.error("Gemini criterion example error:", error);
    throw new Error("Failed to generate example. Please check your API key configuration.");
  }
}

export async function generateStructuredCriterionExample(
  request: CriterionExampleRequest
): Promise<ConversationExampleA2UI> {
  const isNotImplementedInPhase1 = request.phase1Value?.trim().startsWith("\u274c") || false;

  try {
    const systemPrompt = `You are a conversational design expert specializing in HCM (Human Capital Management) AI chatbots. You are helping evaluate "Bryte," an AI chatbot embedded in an HCM application that answers employee questions about pay, benefits, PTO, time tracking, HR policies, onboarding, and other workplace topics.

## Your Task

Generate a concrete, realistic example that illustrates the evaluation criterion described below. Return ONLY valid JSON matching the exact structure specified.

## Criterion Details
- **Criterion**: ${request.criterionName}
- **Category**: ${request.category}
${request.phase1Value ? `- **Phase 1 (Current Baseline)**: ${request.phase1Value}` : ""}
${request.goalValue ? `- **Goal (Ideal State)**: ${request.goalValue}` : ""}
${isNotImplementedInPhase1 ? `
## CRITICAL: This Criterion is NOT Implemented in Phase 1

The Phase 1 value starts with "\u274c No" which means this capability is explicitly NOT being built in Phase 1. Do NOT generate a phase1GoodExample. Instead:
- The "badExample" represents what currently happens (the current state where this capability is missing)
- The "badExample" label should reflect the current state, e.g. "Current State \u2014 ${request.phase1Value?.replace(/^❌\s*No\s*[-—]\s*/i, '').trim() || 'Not implemented'}"
- The "badExample" reason should explain what the employee experiences because this capability is missing, without framing it as a "bad" practice \u2014 it is simply the current state that the team has not yet prioritized
- Set "phase1GoodExample" to null in the JSON
- Only generate the "goalGoodExample" showing what this would look like when eventually implemented
- The "impact" should explain what the team would gain by implementing this in a future phase
- The "explanation" should note that this criterion is not being implemented in Phase 1 and describe what the Goal state would enable
` : `
## Important: Identical Phase 1 and Goal Values

If the Phase 1 and Goal values are identical (same text), this criterion is already at its goal level. Do NOT fabricate differences between Phase 1 and Goal examples. Make the phase1GoodExample and goalGoodExample very similar or identical, and note in the "impact" field that this criterion is consistent across phases.
`}
## Important: Criteria Tensions

Some criteria exist in natural tension with other criteria in the framework. When generating examples for such criteria, you MUST:
1. Acknowledge the tension explicitly in the "explanation" field (e.g., "This criterion exists in tension with [other criterion] — [brief description of tension]")
2. Show in the examples how to balance the competing goals rather than presenting both as if they always apply simultaneously
3. Mention the related tension criteria in the relatedCriteria arrays

Known tensions to surface:
- "No confirmation needed for view-only queries" + "Address query first, then clarify" (proactive context) vs. "Know when to stop talking" + "Single-focus responses" (brevity) — Resolution: ONE relevant contextual detail is appropriate; dumping all information is not
- "Questions grouped by topic" (batch related questions) vs. "Single-focus responses" (don't overwhelm) — Resolution: grouping related fields for ONE task is fine; mixing unrelated topics is not

## Required JSON Structure

Return ONLY this JSON object (no markdown, no code fences, just raw JSON):
{
  "type": "conversation_example",
  "explanation": "1-2 sentence explanation of what this criterion means for an HCM chatbot",
  "badExample": {
    "label": "${isNotImplementedInPhase1 ? "Short label describing the current state, e.g. 'Current State — [what is missing]'" : "Short label like 'Without [criterion]'"}",
    "turns": [
      { "speaker": "Employee", "message": "the employee's initial question" },
      { "speaker": "Bryte", "message": "the chatbot's ${isNotImplementedInPhase1 ? "current response showing this capability is missing" : "poor initial response"}" },
      { "speaker": "Employee", "message": "a follow-up question or clarification attempt showing the employee is confused or unsatisfied" },
      { "speaker": "Bryte", "message": "another ${isNotImplementedInPhase1 ? "response that reflects the absence of this capability" : "poor response that continues to fail the criterion"}" }
    ],
    "reason": "1-2 sentence constructive explanation of the UX impact — what specific problem or principle violation creates a poor experience for the employee. Use varied language like 'This is not a good user experience because...', 'This creates unnecessary friction...', 'This interaction falls short because...'. Never use the phrase 'this is a bad example'."
  },
  ${isNotImplementedInPhase1 ? '"phase1GoodExample": null,' : `"phase1GoodExample": {
    "label": "Short label like 'Phase 1 — [criterion]'",
    "turns": [
      { "speaker": "Employee", "message": "the same employee initial question" },
      { "speaker": "Bryte", "message": "a competent initial response meeting Phase 1 baseline" },
      { "speaker": "Employee", "message": "a natural follow-up question or confirmation" },
      { "speaker": "Bryte", "message": "a follow-up response that continues to meet Phase 1 standards" }
    ]
  },`}
  "goalGoodExample": {
    "label": "Short label like 'Goal — [criterion]'",
    "turns": [
      { "speaker": "Employee", "message": "the same employee initial question" },
      { "speaker": "Bryte", "message": "an exceptional initial response at Goal level", "actions": [{ "label": "View Details", "type": "button" }] },
      { "speaker": "Employee", "message": "a natural follow-up, deeper question, or response to Bryte's proactive suggestion" },
      { "speaker": "Bryte", "message": "a response that demonstrates the full aspirational Goal behavior — proactive, contextual, and anticipating needs", "actions": [{ "label": "Request Time Off", "type": "button" }, { "label": "View Policy", "type": "link" }] }
    ]
  },
  "impact": "${isNotImplementedInPhase1 ? "1-2 sentence summary of what the team would gain by implementing this criterion in a future phase" : "1-2 sentence summary of the progression from Phase 1 to Goal and why the Goal example is the ideal for employee experience"}",
  ${isNotImplementedInPhase1 ? '' : '"phase1RelatedCriteria": ["Criterion naturally demonstrated at Phase 1 level"],'}
  "goalRelatedCriteria": ["Criterion naturally demonstrated at Goal level"]
}

## Multi-Turn Conversation Rules
- CRITICAL: Examples MUST be multi-turn conversations, NOT single back-and-forth exchanges. Each example needs AT LEAST 3-4 turns (and can have up to 6 turns) to properly illustrate the criterion in action. A single question-and-answer pair is NOT sufficient.
- Multi-turn examples are essential because real conversations involve follow-ups, clarifications, confirmations, and evolving needs. A single turn cannot show how Bryte handles the full arc of a conversation.
- Think about what would naturally happen AFTER Bryte's first response: Does the employee need to clarify? Does the employee ask a related follow-up? Does Bryte proactively offer next steps that the employee then engages with? Does the employee confirm an action?
- For the poor example: Show how inadequate behavior compounds across turns — the employee gets increasingly confused, frustrated, or has to repeat themselves. The multi-turn nature should make the failure pattern more visible.
- For the GOOD examples: Show how Bryte builds on the conversation — remembering context, anticipating the next need, smoothly guiding the employee through a complete workflow rather than just answering one question in isolation.
- CRITICAL: Bryte must NEVER repeat information it already provided in an earlier turn of the same conversation. If Bryte answered a question in turn 2 and the employee asks a new question in turn 3, Bryte's response in turn 4 should NOT re-state the answer from turn 2. Bryte should only address the new question or handle the transition — not echo back what was already said. Repeating previously given information feels robotic and unnatural.
- CRITICAL: When the employee has already explicitly switched topics (e.g., "Okay, what's our policy on working from home?"), Bryte must NOT ask permission to switch or confirm the employee is done with the previous topic (e.g., "Is there anything else about PTO I can clarify, or shall we move on?"). The employee has already moved on — asking them to confirm the switch is over-confirming, feels patronizing, and adds unnecessary friction. A smooth transition means briefly acknowledging the shift (e.g., "Sure — our working from home policy...") or just answering directly (silent switch) — NOT gate-keeping the transition by requesting confirmation the employee already implicitly gave.

## General Rules
- CRITICAL: The "reason" field inside "badExample" is REQUIRED — you MUST always include it. It should be 1-2 sentences explaining the specific UX impact using constructive language. Use varied phrasing like "This is not a good user experience because...", "This creates unnecessary friction for the employee...", "This interaction falls short because...". Never use the phrase "this is a bad example". Never omit this field.
- CRITICAL: The poor example MUST specifically illustrate a failure of the criterion being evaluated. If the criterion is about orchestrator behavior, agent transitions, or handoffs between agents, the poor example must show that specific type of failure (e.g., missed intents, lost context during agent handoff, poor routing between agents) — NOT a generic issue like giving information instead of performing an action, which is a task-completion concern and not relevant to the criterion.
- Use realistic HCM scenarios (PTO, benefits, payroll, policies, onboarding, etc.)
- ALL THREE examples (bad, phase1Good, goalGood) must use the SAME employee scenario/question to make the progression clear
- The poor example shows inadequate behavior (below Phase 1)
- The phase1GoodExample shows competent behavior that meets the Phase 1 (Current Baseline) standard — functional but not yet at the ideal level
- The goalGoodExample shows the aspirational ideal behavior described in the Goal — going above and beyond Phase 1
- The difference between phase1GoodExample and goalGoodExample should be clearly visible and meaningful, showing real progression
- Keep messages concise but realistic
- speaker must be exactly "Employee" or "Bryte"
- Bryte's turns can include an optional "actions" array to show interactive elements the chatbot offers (buttons to complete tasks, links to resources, quick reply options). Use actions when Bryte would realistically offer clickable options to help the employee take action — for example: "Request Time Off", "View Pay Stub", "Chat with HR", "Open Benefits Portal", "Submit Expense Report", etc.
- Each action has a "label" (the button text) and "type" ("button" for task actions, "link" for navigating to resources/pages)
- The goalGoodExample should generally include more helpful actions than phase1GoodExample. The poor example might have no actions at all (just text)
- Not every Bryte turn needs actions — only include them where it makes sense for the chatbot to offer next steps
- "phase1RelatedCriteria" should list 2-4 other criteria from the framework that the Phase 1 good example also demonstrates naturally. Use the exact criterion names from the framework.
- "goalRelatedCriteria" should list 2-4 other criteria from the framework that the Goal good example also demonstrates naturally. Use the exact criterion names from the framework. These may overlap with phase1RelatedCriteria but should also include criteria that are only achievable at Goal level.
- If no framework context is available, omit the relatedCriteria fields.
- Return ONLY the JSON object, nothing else`;

    let fullStructuredPrompt = systemPrompt + getSupplementaryNote(request.criterionName) + buildFrameworkContext(request);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullStructuredPrompt,
    });

    const text = (response.text || "").trim();

    const jsonStr = text.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "").trim();

    const parsed = JSON.parse(jsonStr) as ConversationExampleA2UI;

    if (!parsed.explanation || !parsed.badExample?.turns || !parsed.impact) {
      throw new Error("Invalid A2UI structure returned");
    }

    if (isNotImplementedInPhase1) {
      parsed.notImplementedInPhase1 = true;
      parsed.phase1GoodExample = { label: "", turns: [] };
    } else if (!parsed.phase1GoodExample?.turns && !parsed.goalGoodExample?.turns) {
      if ((parsed as any).goodExample?.turns) {
        parsed.phase1GoodExample = (parsed as any).goodExample;
        parsed.goalGoodExample = (parsed as any).goodExample;
      } else {
        throw new Error("Invalid A2UI structure returned - missing good examples");
      }
    }

    if ((parsed as any).relatedCriteria && !parsed.phase1RelatedCriteria && !parsed.goalRelatedCriteria) {
      parsed.phase1RelatedCriteria = (parsed as any).relatedCriteria;
      parsed.goalRelatedCriteria = (parsed as any).relatedCriteria;
    }

    if (!parsed.badExample.reason) {
      parsed.badExample.reason = `This is not a good user experience — the response does not meet the "${request.criterionName}" criterion and falls short of what the employee needs in this interaction.`;
    }

    parsed.type = "conversation_example";
    return parsed;

  } catch (error) {
    console.error("Structured criterion example error:", error);
    throw error;
  }
}

export interface QuestionGuideRequest {
  question: string;
  category: string;
  description?: string;
  responsibility?: string;
  conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>;
  followUpQuestion?: string;
  frameworkData?: ExcelData;
  customPhases?: Array<{ name: string; sortOrder: number; values: Record<string, string> }>;
  phase?: string;
}

export interface QuestionGuideResponse {
  overview: string;
  talkingPoints: string[];
  examples: Array<{
    label: string;
    description: string;
  }>;
  checklist: Array<{
    item: string;
    detail: string;
  }>;
  references: string[];
}

export async function generateQuestionGuide(
  request: QuestionGuideRequest
): Promise<{ structured?: QuestionGuideResponse; markdown?: string }> {
  try {
    if (request.followUpQuestion && request.conversationHistory) {
      const messages = request.conversationHistory.map(m =>
        `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`
      ).join("\n\n");

      let followUpPhaseContext = "";
      if (request.customPhases && request.customPhases.length > 0) {
        const sortedPhases = [...request.customPhases].sort((a, b) => a.sortOrder - b.sortOrder);
        const phaseNames = ["Phase 1 (R105)", ...sortedPhases.map(p => p.name), "Goal"];
        followUpPhaseContext = `\n**Implementation Phases:** ${phaseNames.join(" → ")}. Consider how the answer may differ across phases.`;
      }

      let followUpFrameworkContext = "";
      if (request.frameworkData) {
        const FU_STOP_WORDS = new Set(["the", "and", "for", "how", "what", "when", "should", "does", "define", "vs", "between", "about", "with", "from", "that", "this", "have", "will", "are", "its", "into", "also", "been", "being", "each", "than"]);
        const questionWords = request.question.toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/\s+/).filter(w => w.length >= 2 && !FU_STOP_WORDS.has(w));
        const matchedRows = request.frameworkData.rows.filter(row => {
          const name = (row["__EMPTY"] || "").trim().toLowerCase();
          const hasValues = row["Phase 1 (R105)"] || row["Goal"];
          if (!hasValues || !name) return false;
          const matchScore = questionWords.filter(w => name.includes(w)).length;
          const ratio = questionWords.length > 0 ? matchScore / questionWords.length : 0;
          return matchScore >= 2 || (matchScore >= 1 && (name.length < 50 || ratio >= 0.3));
        });
        if (matchedRows.length > 0) {
          followUpFrameworkContext = `\n\n**Framework baseline for this topic (already decided — not up for debate):**\n${matchedRows.map(r => `- ${r["__EMPTY"]}: Phase 1="${r["Phase 1 (R105)"] || ""}" | Goal="${r["Goal"] || ""}"`).join("\n")}`;
        } else {
          const categoryLower = request.category.toLowerCase();
          let currCat = "";
          const categoryRows = request.frameworkData.rows.filter(row => {
            const name = (row["__EMPTY"] || "").trim();
            const hasValues = row["Phase 1 (R105)"] || row["Goal"];
            if (!hasValues && name) { currCat = name.toLowerCase(); return false; }
            if (!hasValues || !name) return false;
            return currCat.includes(categoryLower) || categoryLower.includes(currCat);
          });
          if (categoryRows.length > 0) {
            followUpFrameworkContext = `\n\n**Framework criteria in the ${request.category} category (Phase 1 values are settled):**\n${categoryRows.slice(0, 10).map(r => `- ${r["__EMPTY"]}: Phase 1="${r["Phase 1 (R105)"] || ""}" | Goal="${r["Goal"] || ""}"`).join("\n")}`;
          }
        }
      }

      const prompt = `You are a conversational design expert helping someone prepare for a team discussion about designing an HCM AI chatbot called "Bryte."

The team is discussing this alignment question:
**Question:** ${request.question}
**Category:** ${request.category}
${request.description ? `**Context:** ${request.description}` : ""}
${request.responsibility ? `**Responsible Team(s):** ${request.responsibility}` : ""}${followUpPhaseContext}${followUpFrameworkContext}

**Phase scope:** This question is tagged as "${request.phase || "both"}".
${request.phase === "phase1"
  ? "This is a Phase 1 question. Focus your answer on what needs to be decided and built for the initial Phase 1 launch. Do NOT discuss Goal state progression or future phases. Keep the discussion practical and scoped to Phase 1 implementation."
  : request.phase === "goal"
  ? "This is a Goal state question. Phase 1 behavior is already settled. Focus your answer on what the Goal state looks like in practice, what decisions are still open, and how to get from Phase 1 to Goal."
  : "This question spans both Phase 1 and Goal. If the framework defines Phase 1 behavior, treat it as settled. Focus on what still needs to be decided for both phases."
}

Previous conversation:
${messages}

User's follow-up question: ${request.followUpQuestion}

Respond helpfully and concisely. Focus on practical guidance the person can use in the team discussion. Use markdown formatting.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      return { markdown: response.text || "Unable to generate a response." };
    }

    let frameworkContext = "";
    let phaseBaselineContext = "";
    if (request.frameworkData) {
      const customPhases = request.customPhases || [];
      const sortedPhases = [...customPhases].sort((a, b) => a.sortOrder - b.sortOrder);
      const phaseNames = ["Phase 1 (R105)", ...sortedPhases.map(p => p.name), "Goal"];

      const STOP_WORDS = new Set(["the", "and", "for", "how", "what", "when", "should", "does", "define", "vs", "between", "about", "with", "from", "that", "this", "have", "will", "are", "its", "into", "also", "been", "being", "each", "than"]);
      const questionWords = request.question.toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/\s+/).filter(w => w.length >= 2 && !STOP_WORDS.has(w));
      const categoryLower = request.category.toLowerCase();

      const directlyRelated: Array<Record<string, string>> = [];
      const otherInCategory: Array<Record<string, string>> = [];

      let currentCategory = "";
      for (const row of request.frameworkData.rows) {
        const name = (row["__EMPTY"] || "").trim();
        const hasValues = row["Phase 1 (R105)"] || row["Goal"];
        if (!hasValues && name) {
          currentCategory = name.toLowerCase();
          continue;
        }
        if (!hasValues || !name) continue;

        const nameLower = name.toLowerCase();
        const matchScore = questionWords.filter(w => nameLower.includes(w)).length;
        const questionRatio = questionWords.length > 0 ? matchScore / questionWords.length : 0;
        if (matchScore >= 2 || (matchScore >= 1 && (nameLower.length < 50 || questionRatio >= 0.3))) {
          directlyRelated.push(row);
        } else if (currentCategory.includes(categoryLower) || categoryLower.includes(currentCategory)) {
          otherInCategory.push(row);
        }
      }

      const formatRow = (row: Record<string, string>) => {
        const name = row["__EMPTY"] || "";
        const p1 = row["Phase 1 (R105)"] || "";
        const goal = row["Goal"] || "";
        const customValues = sortedPhases.map(phase => {
          const val = phase.values[name] || "";
          return val ? `${phase.name}="${val}"` : "";
        }).filter(Boolean);
        const allPhaseValues = [`Phase 1="${p1}"`, ...customValues, `Goal="${goal}"`];
        return `- ${name}: ${allPhaseValues.join(" | ")}`;
      };

      if (directlyRelated.length > 0) {
        const hasPhase1Defined = directlyRelated.some(r => {
          const p1 = (r["Phase 1 (R105)"] || "").trim();
          return p1 && p1 !== "—" && p1 !== "-";
        });
        const hasGoalDefined = directlyRelated.some(r => {
          const goal = (r["Goal"] || "").trim();
          return goal && goal !== "—" && goal !== "-";
        });

        phaseBaselineContext = `\n\n**What the framework already defines for this topic:**\n${directlyRelated.map(formatRow).join("\n")}`;

        if (hasPhase1Defined && hasGoalDefined) {
          if (request.phase === "phase1") {
          phaseBaselineContext += `\n\n**IMPORTANT:** This is a Phase 1 question. The framework shows what Phase 1 should look like. The discussion should focus on:
1. Defining the specific Phase 1 implementation — what does it look like concretely?
2. What rules, logic, or patterns are needed to build Phase 1?
3. What edge cases need to be handled in Phase 1?
Do NOT discuss Goal state or future progression. Keep the discussion scoped to Phase 1 launch.`;
        } else {
          phaseBaselineContext += `\n\n**IMPORTANT:** The framework already establishes the Phase 1 baseline AND the Goal target for the criteria above. Phase 1 behavior is already decided — it is NOT up for debate. The discussion should focus on:
1. What the Goal state means in practice — what does it look like concretely?
2. What gaps exist between Phase 1 and Goal that need decisions.
3. How to get from Phase 1 to Goal — what intermediate steps or rules are needed.
Do NOT frame this as an open question about whether to do Phase 1 or Goal. Phase 1 is the starting point. Goal is where the team is headed.`;
        }
        } else if (hasPhase1Defined) {
          if (request.phase === "phase1") {
            phaseBaselineContext += `\n\n**IMPORTANT:** This is a Phase 1 question. Phase 1 behavior is defined in the framework above. The discussion should focus on the specifics of implementing Phase 1 — what rules, logic, and patterns are needed.`;
          } else {
            phaseBaselineContext += `\n\n**IMPORTANT:** Phase 1 behavior is already defined in the framework above. The discussion should focus on defining what the Goal state looks like and how to progress from Phase 1 toward it.`;
          }
        }
      }

      if (directlyRelated.length === 0 && otherInCategory.length > 0) {
        const categoryHasPhase1 = otherInCategory.some(r => {
          const p1 = (r["Phase 1 (R105)"] || "").trim();
          return p1 && p1 !== "—" && p1 !== "-";
        });
        phaseBaselineContext = `\n\n**Related criteria in the ${request.category} category (showing what the framework already defines):**\n${otherInCategory.slice(0, 15).map(formatRow).join("\n")}`;
        if (categoryHasPhase1) {
          if (request.phase === "phase1") {
            phaseBaselineContext += `\n\n**IMPORTANT:** This is a Phase 1 question. The framework defines Phase 1 behavior for criteria in this category. The discussion should focus on the specifics of implementing Phase 1 — what needs to be defined, built, and tested for the initial launch.`;
          } else {
            phaseBaselineContext += `\n\n**IMPORTANT:** The framework already defines Phase 1 behavior for criteria in this category. Phase 1 values are settled — the discussion should focus on what still needs to be decided to define and reach the Goal state, not on re-debating Phase 1 choices.`;
          }
        }
      } else if (otherInCategory.length > 0) {
        frameworkContext = `\n\nOther related criteria in the ${request.category} category:\n${otherInCategory.slice(0, 20).map(formatRow).join("\n")}`;
      }
    }

    let phaseProgressionContext = "";
    if (request.customPhases && request.customPhases.length > 0) {
      const sortedPhases = [...request.customPhases].sort((a, b) => a.sortOrder - b.sortOrder);
      const phaseNames = ["Phase 1 (R105)", ...sortedPhases.map(p => p.name), "Goal"];
      phaseProgressionContext = `\n\n**Implementation Phases:** The team has defined a phased rollout plan: ${phaseNames.join(" → ")}. Each phase represents a step in the chatbot's maturity.`;
    }

    const prompt = `You are a conversational design expert helping someone who is new to conversation design prepare for a team discussion about designing an HCM AI chatbot called "Bryte." Bryte answers employee questions about pay, benefits, PTO, time tracking, HR policies, onboarding, and other workplace topics.

The team needs to align on this question:
**Question:** ${request.question}
**Category:** ${request.category}
${request.description ? `**Context:** ${request.description.split("---SHOW_MORE---")[0].trim()}` : ""}
${request.responsibility ? `**Responsible Team(s):** ${request.responsibility}` : ""}
${phaseBaselineContext}${frameworkContext}${phaseProgressionContext}

Generate a structured discussion preparation guide in JSON format. The guide should help someone who is NOT an expert in conversation design lead or participate in a productive team discussion about this question.

**Phase scope:** This question is tagged as "${request.phase || "both"}".
${request.phase === "phase1"
  ? `This is a Phase 1 question. The guide must focus ENTIRELY on what needs to be decided and built for the initial Phase 1 launch. Do NOT discuss Goal state, future improvements, or Phase 1 → Goal progression. Keep everything scoped to what the team needs to align on for Phase 1.`
  : request.phase === "goal"
  ? `This is a Goal state question. Phase 1 behavior is already settled. The guide should focus on what the Goal state looks like in practice and what decisions are still open to get there.`
  : `This question spans both Phase 1 and Goal. The guide should address both phases — what's needed for Phase 1 launch AND what the Goal state looks like.`
}

Return ONLY valid JSON with this exact structure:
{
  "overview": "${request.phase === "phase1"
    ? "A 2-3 sentence summary framing the discussion around what the team needs to decide for Phase 1 implementation. Reference what the framework defines for Phase 1 and highlight the open questions."
    : "A 2-3 sentence summary that acknowledges what Phase 1 already defines (if applicable), then frames the discussion around what still needs to be decided — especially what the Goal state means in practice and how to get there."
  }",
  "talkingPoints": [
    "Key point 1 the person should raise or understand during the discussion",
    "Key point 2...",
    "Key point 3...",
    "Key point 4..."
  ],
  "examples": [
    {
      "label": "Short label for example scenario (e.g. 'PTO Balance Inquiry')",
      "description": "${request.phase === "phase1"
        ? "A concrete example showing what Phase 1 behavior should look like in practice — helping the team define specific implementation details."
        : "A concrete example showing the Phase 1 behavior and what the improved Goal behavior would look like — helping the team see the gap that needs to be designed."
      }"
    },
    {
      "label": "Another scenario label",
      "description": "Another example..."
    }
  ],
  "checklist": [
    {
      "item": "A specific thing the team should have alignment on before concluding the discussion",
      "detail": "${request.phase === "phase1"
        ? "Brief explanation of why this matters for Phase 1 implementation. Focus on decisions needed to build and ship Phase 1."
        : "Brief explanation of why this matters or what to watch out for. Focus on decisions that are still open — not things already established in Phase 1."
      }"
    }
  ],
  "references": [
    "Related criteria or principles from the framework that connect to this question (use the exact criterion names from the framework context if available)"
  ]
}

Requirements:
- The overview should be accessible to non-designers
${request.phase === "phase1"
  ? `- This is a Phase 1 question — keep EVERYTHING scoped to Phase 1. Do NOT mention Goal state, future phases, or Phase 1 → Goal progression.
- Talking points should be 4-6 items, each actionable and specific to defining Phase 1 implementation
- Talking points should focus on: What does Phase 1 look like concretely? What rules, logic, or patterns are needed? What edge cases matter for launch?
- Include 2-3 concrete examples showing what Phase 1 behavior should look like in realistic HCM scenarios
- The checklist should have 3-5 items focusing on decisions needed to build Phase 1`
  : request.phase === "goal"
  ? `- Phase 1 is settled — do NOT present it as debatable. Focus entirely on defining the Goal state.
- Talking points should be 4-6 items focusing on what the Goal state looks like and how to get there
- Include 2-3 concrete examples showing the Phase 1 behavior alongside what the improved Goal behavior would look like
- The checklist should have 3-5 items focusing on Goal state decisions`
  : `- If Phase 1 behavior is defined in the framework, treat it as the settled starting point
- Talking points should be 4-6 items addressing both Phase 1 implementation and Goal state
- Include 2-3 concrete examples showing Phase 1 behavior and Goal behavior side by side
- The checklist should have 3-5 items covering decisions for both phases`
}
- References should list 2-4 related framework criteria by name
- Use plain language, avoid jargon
- Examples should use realistic HCM scenarios (payroll, benefits enrollment, PTO requests, etc.)`;

    const maxAttempts = 2;
    let lastText = "";

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      lastText = (response.text || "").trim();
      const parsed = repairAndParseJSON(lastText) as QuestionGuideResponse | null;

      if (parsed && parsed.overview && parsed.talkingPoints && parsed.examples && parsed.checklist) {
        return { structured: parsed };
      }

      console.warn(`Guide generation attempt ${attempt + 1} returned unparseable JSON, retrying...`);
    }

    return { markdown: lastText };

  } catch (error) {
    console.error("Question guide generation error:", error);
    throw error;
  }
}

export interface GuideItemExampleRequest {
  question: string;
  category: string;
  itemText: string;
  itemType: "talkingPoint" | "checklist";
  customPhases?: Array<{ name: string; sortOrder: number }>;
}

export interface GuideItemExample {
  scenario: string;
  conversation: Array<{ speaker: "Employee" | "Bryte"; message: string }>;
  phaseNotes?: string;
}

export async function generateGuideItemExample(
  request: GuideItemExampleRequest
): Promise<GuideItemExample> {
  try {
    let phaseContext = "";
    if (request.customPhases && request.customPhases.length > 0) {
      const sortedPhases = [...request.customPhases].sort((a, b) => a.sortOrder - b.sortOrder);
      const phaseNames = ["Phase 1 (R105)", ...sortedPhases.map(p => p.name), "Goal"];
      phaseContext = `\nThe team has a phased rollout: ${phaseNames.join(" → ")}. Include a "phaseNotes" field briefly explaining how the behavior shown might differ between early phases and the Goal.`;
    }

    const prompt = `You are a conversational design expert for "Bryte," an HCM AI chatbot that answers employee questions about pay, benefits, PTO, time tracking, HR policies, and more.

The team is discussing this alignment question:
**Question:** ${request.question}
**Category:** ${request.category}

Generate a concrete conversation example that illustrates this ${request.itemType === "talkingPoint" ? "talking point" : "checklist item"}:
"${request.itemText}"
${phaseContext}

Return ONLY valid JSON with this structure:
{
  "scenario": "A 1-sentence description of the realistic HCM scenario being shown (e.g., 'Employee asks about remaining PTO balance while also mentioning a payroll discrepancy')",
  "conversation": [
    { "speaker": "Employee", "message": "the employee's message" },
    { "speaker": "Bryte", "message": "Bryte's response demonstrating the point well" },
    { "speaker": "Employee", "message": "optional follow-up" },
    { "speaker": "Bryte", "message": "optional continued response" }
  ]${request.customPhases && request.customPhases.length > 0 ? `,
  "phaseNotes": "Brief note on how this behavior might differ across phases"` : ""}
}

Requirements:
- The conversation should be 3-5 turns showing a GOOD example of how Bryte should handle this
- Use realistic HCM scenarios (payroll, benefits enrollment, PTO requests, etc.)
- Messages should feel natural and conversational, not robotic
- The example should clearly demonstrate why the talking point / checklist item matters
- CRITICAL: Bryte must NEVER repeat information it already provided in an earlier turn. If Bryte answered a question in one turn and the employee asks something new in the next turn, Bryte should NOT re-state the previous answer. Only address the new question or handle the transition.
- When the employee has already explicitly switched topics, Bryte must NOT ask permission to switch or confirm the employee is done with the previous topic. The employee already moved on — just handle the new topic smoothly.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = (response.text || "").trim();
    const parsed = repairAndParseJSON(text) as GuideItemExample | null;
    if (!parsed || !parsed.scenario || !parsed.conversation || parsed.conversation.length === 0) {
      throw new Error("Invalid example structure returned");
    }

    return parsed;

  } catch (error) {
    console.error("Guide item example generation error:", error);
    throw error;
  }
}

export async function generateActivityAnalysis(input: {
  activityTitle: string;
  activityType: string;
  topicTitle: string;
  category: string;
  votes: { optionLabel: string; voters: string[]; percentage: number }[];
  stickers: { authorName: string; content: string; reactionCount: number }[];
}): Promise<string> {
  try {
    const { activityTitle, activityType, topicTitle, category, votes, stickers } = input;

    const totalVotes = votes.reduce((sum, v) => sum + v.voters.length, 0);

    let dataContext = `Activity: "${activityTitle}" (${activityType})\nTopic: ${topicTitle}\nCategory: ${category}\n\n`;

    if (votes.length > 0) {
      dataContext += `VOTING RESULTS (${totalVotes} total votes):\n`;
      for (const v of votes) {
        dataContext += `- "${v.optionLabel}": ${v.voters.length} votes (${v.percentage}%) — voters: ${v.voters.join(", ")}\n`;
      }
      dataContext += "\n";
    }

    if (stickers.length > 0) {
      dataContext += `WRITTEN COMMENTS (${stickers.length} total):\n`;
      for (const s of stickers) {
        dataContext += `- ${s.authorName} wrote: "${s.content}"${s.reactionCount > 0 ? ` [${s.reactionCount} reactions from others]` : ""}\n`;
      }
    }

    const prompt = `You are analyzing team discussion results for a UX evaluation framework about an AI chatbot called Bryte (an HCM agent that answers employee HR questions).

${dataContext}

Write a short analytical summary (2-4 sentences max) that:
1. Identifies the team's position — do they agree or disagree? What's the prevailing opinion?
2. Highlights any notable insights, concerns, or themes from the written comments
3. Flags any disagreements or tensions worth discussing further

Be direct and specific. Don't just restate what people said — interpret what it means for the design decision. Don't use bullet points or headers. Write in plain prose.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    return response.text?.trim() || "Unable to generate analysis.";
  } catch (error) {
    console.error("Activity analysis generation error:", error);
    throw error;
  }
}
