export const SEED_STICKER_AUTHORS: Record<string, string[]> = {};

export interface TalkingPoint {
  id: string;
  number: number;
  text: string;
}

export interface ScenarioOption {
  id: string;
  label: string;
  cardLabel?: string;
  phase: string;
  description: string;
  clarification?: string;
  exampleDialogue?: DialogueLine[];
}

export interface DialogueLine {
  speaker: "user" | "bryte" | "context";
  text: string;
}

export interface Scenario {
  id: string;
  title: string;
  activityTitle?: string;
  context: string;
  dialogue: DialogueLine[];
  options: ScenarioOption[];
  relatedTalkingPointId?: string;
  responsibility?: string[];
}

export interface AgreeDisagreeStatement {
  id: string;
  statement: string;
  activityTitle?: string;
  context: string;
  relatedTalkingPointId: string;
  dialogue?: DialogueLine[];
  responsibility?: string[];
}

export interface ReferenceDisplay {
  id: string;
  title: string;
  activityTitle?: string;
  description: string;
  tags: string[];
  relatedTalkingPointId: string;
  responsibility?: string[];
}

export interface ScenarioMatchingBucket {
  id: string;
  label: string;
  color: string;
  description: string;
  examples: string[];
  requiresReason?: boolean;
  reasonPrompt?: string;
}

export interface ScenarioMatchingCard {
  id: string;
  userQuote: string;
  contextLabel: string;
  riskLevel: "low" | "medium" | "high";
  detail?: string;
  bryteExamples?: { neverRepeat: string; contextDependent: string; alwaysBridge: string };
}

export interface DebriefPrompt {
  id: string;
  prompt: string;
  placeholder?: string;
}

export interface ScenarioMatching {
  id: string;
  title: string;
  activityTitle?: string;
  instruction: string;
  buckets: ScenarioMatchingBucket[];
  cards: ScenarioMatchingCard[];
  relatedTalkingPointId: string;
  responsibility?: string[];
  feedbackPrompt?: string;
  debriefPrompts?: DebriefPrompt[];
}

export interface SampleSticker {
  sectionId: string;
  content: string;
  authorName: string;
  color: string;
}

export interface TopicConfig {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  team: string;
  overview: string;
  linkedDecisionId?: string;
  talkingPoints: TalkingPoint[];
  scenarios: Scenario[];
  agreeDisagreeStatements: AgreeDisagreeStatement[];
  referenceDisplays?: ReferenceDisplay[];
  scenarioMatchings?: ScenarioMatching[];
  relatedCriteria: string[];
  checklistItems: { label: string; orderIndex: number }[];
  sampleStickers: SampleSticker[];
}

const orchestratorRoutingIntentTopic: TopicConfig = {
  id: "orchestrator-routing-intent",
  title: "1. Routing & Intent Detection",
  subtitle: "How the orchestrator detects intent, sets confidence thresholds, and handles fallbacks",
  category: "Orchestrator",
  team: "All Teams",
  linkedDecisionId: "888e0fa7-2e2d-438e-8a87-d004467e28f1",
  overview:
    "Routing is the orchestrator's core job — understanding what the employee is asking, deciding how confident it is, and acting accordingly. The team needs to align on the detection method (keyword, NLP, or hybrid), the confidence threshold that triggers auto-routing vs. clarification, and what happens when no agent matches at all.",
  talkingPoints: [
    { id: "orch1-tp-1", number: 1, text: "Should Phase 1 use keyword matching, NLP-based intent classification, or a hybrid approach? What are the tradeoffs we're willing to accept in accuracy, speed, and complexity?" },
    { id: "orch1-tp-2", number: 2, text: "What confidence threshold should the orchestrator use before auto-routing vs. asking the user to clarify — and how should it handle requests that could plausibly go to multiple systems?" },
    { id: "orch1-tp-3", number: 3, text: "What should the fallback behavior be when no system matches the user's intent — list capabilities, attempt a best-guess, or escalate?" },
    { id: "orch1-tp-4", number: 4, text: "Should Bryte proactively tell the user what it CAN help with when it can't match the request, or just say 'I can't help with that' and wait?" },
  ],
  scenarios: [
    {
      id: "orch1-s1",
      title: "PTO Phrased Three Ways",
      activityTitle: "Keyword Match vs. NLP Understanding",
      context: "Three different employees ask for time off using very different language. Compare how keyword matching and NLP would handle each.",
      dialogue: [
        { speaker: "user", text: "I want to request PTO." },
        { speaker: "context", text: "Keyword match: 'PTO' → Time Off agent. ✓ Direct hit." },
        { speaker: "user", text: "Can I take a vacation next week?" },
        { speaker: "context", text: "Keyword match: 'vacation' might not be in the keyword list. NLP would classify this as a time-off intent." },
        { speaker: "user", text: "I need a mental health day." },
        { speaker: "context", text: "Keyword match: No clear keyword. NLP might classify this as time-off or miss it entirely." },
      ],
      relatedTalkingPointId: "orch1-tp-1",
      responsibility: ["Engineering", "Product"],
      options: [
        { id: "orch1-s1-o1", label: "Keyword Matching Only", phase: "Phase 1", description: "Use a curated list of keywords and phrases mapped to each agent. 'PTO', 'time off', 'vacation' → Time Off agent. Fast, predictable, easy to debug.", clarification: "Simple and transparent — you can see exactly why a request was routed. But misses creative phrasings and requires ongoing keyword maintenance." },
        { id: "orch1-s1-o2", label: "NLP Intent Classification", phase: "Phase 1", description: "Use a trained NLP model to classify intent regardless of specific wording. Understands 'I need a mental health day' as a time-off request.", clarification: "Handles natural language variation well, but harder to debug when it makes mistakes. Requires training data and model maintenance." },
        { id: "orch1-s1-o3", label: "Hybrid Approach", phase: "Phase 1", description: "Use keyword matching as the first pass for common, unambiguous requests. Fall back to NLP classification when no keyword match is found.", clarification: "Gets the best of both worlds — fast for common cases, smart for unusual ones. But adds complexity in deciding when to use which approach." },
      ],
    },
    {
      id: "orch1-s2",
      title: "Ambiguous Benefits vs. Payroll Query",
      activityTitle: "Confidence Threshold for Ambiguous Requests",
      context: "User asks a question that could relate to either benefits or payroll. The orchestrator needs to decide whether to auto-route or clarify.",
      dialogue: [
        { speaker: "user", text: "Can you tell me about my deductions?" },
        { speaker: "bryte", text: "I'd be happy to help! Are you asking about payroll deductions from your paycheck, or benefit plan deductions like health insurance premiums?" },
      ],
      relatedTalkingPointId: "orch1-tp-2",
      responsibility: ["Engineering", "Product"],
      options: [
        { id: "orch1-s2-o1", label: "Always Clarify", phase: "Phase 1", description: "When ambiguous, always ask the user to specify which system they mean before proceeding.", clarification: "Prevents errors but adds a conversational turn." },
        { id: "orch1-s2-o2", label: "Best-Guess with Confirmation", phase: "Goal", description: "Route to the most likely system based on context and past interactions, but confirm: 'I found your payroll deductions. Were you looking for benefit deductions instead?'", clarification: "Faster resolution when the guess is correct." },
      ],
    },
    {
      id: "orch1-s3",
      title: "Completely Off-Topic Request",
      activityTitle: "Off-Topic Request Handling",
      context: "An employee asks something completely outside Bryte's domain. No agent has any confidence in handling this request.",
      dialogue: [
        { speaker: "user", text: "Can you recommend a good restaurant near the office?" },
      ],
      relatedTalkingPointId: "orch1-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch1-s3-o1", label: "List Capabilities", phase: "Phase 1", description: "That's outside what I can help with, but I'm great with benefits, payroll, time off, schedules, and HR policies. Is there anything in those areas I can assist with?", clarification: "Helpful and transparent — tells the user exactly what's available. But the list might get long or feel generic." },
        { id: "orch1-s3-o2", label: "Brief Decline", phase: "Phase 1", description: "I'm not able to help with restaurant recommendations, but feel free to ask me about anything work-related like benefits, time off, or payroll.", clarification: "Short and clear, with a gentle redirect. Doesn't overwhelm with a full capability list." },
        { id: "orch1-s3-o3", label: "Escalate to Human", phase: "Phase 1", description: "That's not something I can help with directly. Would you like me to connect you with someone who might be able to assist?", clarification: "Provides a human safety net, but escalating for off-topic requests may waste HR team time." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "orch1-ad-1", statement: "When Bryte doesn't know the answer, it should always tell the user what it CAN help with rather than just saying 'I can't help with that.'", context: "Consider whether proactively listing capabilities is helpful guidance or feels like a sales pitch when someone just wanted a simple answer.", relatedTalkingPointId: "orch1-tp-4", responsibility: ["Design", "Product"] },
  ],
  relatedCriteria: ["Intent classification accuracy", "Correct system routing", "Handling of ambiguous requests", "Graceful fallback behavior"],
  checklistItems: [
    { label: "Decided on intent detection approach for Phase 1 (keyword, NLP, or hybrid).", orderIndex: 0 },
    { label: "Defined confidence thresholds for routing decisions (e.g., >80% = auto-route, 50-80% = confirm, <50% = clarify).", orderIndex: 1 },
    { label: "Defined the standard fallback message and behavior when no agent matches.", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "orch1-s1", content: "Keyword matching is fine for Phase 1. We can track what it misses and use that data to train an NLP model later.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch1-s1", content: "Hybrid gives us the best of both worlds. Keywords for the easy stuff, NLP for the rest.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch1-s2", content: "We should start with 'Always Clarify' in Phase 1 to avoid wrong routing, then graduate to best-guess once we have enough usage data.", authorName: "Alex", color: "green" },
    { sectionId: "orch1-s3", content: "Brief decline + redirect feels more natural than dumping a full capability list.", authorName: "Taylor", color: "pink" },
  ],
};

const orchestratorMidConversationSwitchingTopic: TopicConfig = {
  id: "orchestrator-mid-conversation-switching",
  title: "2. Mid-Conversation Switching & Transitions",
  subtitle: "What triggers agent switches, how transitions are phrased, and handling mid-task re-routes",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "2e38bf2a-4e14-4611-9bff-65afb765caf9",
  overview:
    "Sometimes a user's request crosses agent boundaries mid-conversation — they start asking the Time Off agent about PTO, then shift to a Benefits question. The team needs to define what signals trigger a re-route, how Bryte phrases the transition (smooth bridge, silent switch, or context-dependent), and how to handle switches when the current agent is mid-task.",
  talkingPoints: [
    { id: "orch2-tp-1", number: 1, text: "What signals should trigger the orchestrator to switch from one agent to another mid-conversation (e.g., explicit topic change, detected new intent, keyword trigger)?" },
    { id: "orch2-tp-2", number: 2, text: "How should Bryte handle a re-route when the current agent is mid-task (e.g., halfway through collecting form data)?" },
    { id: "orch2-tp-3", number: 3, text: "When switching topics, should Bryte use a smooth transition phrase or silently switch and just answer the new question directly?" },
    { id: "orch2-tp-4", number: 4, text: "Should Bryte never repeat information the user already knows when transitioning — even a brief summary of the previous topic?" },
  ],
  scenarios: [
    {
      id: "orch2-s1",
      title: "PTO to Parental Leave Crossover",
      activityTitle: "Cross-Agent Topic Shift",
      context: "Employee is asking the Time Off agent about PTO, then asks a question that crosses into Benefits territory.",
      dialogue: [
        { speaker: "user", text: "How much PTO do I have left?" },
        { speaker: "bryte", text: "You have 80 hours of PTO remaining." },
        { speaker: "user", text: "What happens to my PTO if I go on parental leave?" },
        { speaker: "context", text: "This crosses from Time Off (PTO balance) into Benefits (parental leave policy). The orchestrator needs to decide whether to switch agents." },
      ],
      relatedTalkingPointId: "orch2-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch2-s1-o1", label: "Silent Switch", phase: "Phase 1", description: "The orchestrator seamlessly routes to the Benefits agent, which answers the parental leave question without mentioning the switch.", clarification: "Feels natural to the user — they don't need to know about backend agent boundaries. But harder to debug if something goes wrong.", exampleDialogue: [{ speaker: "bryte", text: "When you go on parental leave, your unused PTO balance is preserved and available when you return. Parental leave is a separate benefit — would you like details on eligibility and duration?" }] },
        { id: "orch2-s1-o2", label: "Brief Acknowledgment", phase: "Phase 1", description: "The orchestrator briefly acknowledges the topic shift before answering from the new agent's knowledge.", clarification: "Transparent about the shift, which builds trust. Adds a small conversational turn.", exampleDialogue: [{ speaker: "bryte", text: "Great question — that touches on our parental leave policy. Your PTO balance is preserved during parental leave and will be available when you return. Want to know more about parental leave eligibility?" }] },
        { id: "orch2-s1-o3", label: "Context-Dependent", phase: "Goal", description: "The orchestrator decides based on how related the topics are. For closely related shifts (PTO → parental leave), use a brief bridge. For unrelated jumps, switch silently.", clarification: "More sophisticated — adapts the transition style to the situation. Requires the orchestrator to understand topic relationships, which adds complexity." },
      ],
    },
    {
      id: "orch2-s4",
      title: "Ambiguous Intent Mid-Conversation",
      activityTitle: "What Triggers a Switch?",
      context: "An employee is chatting with the Time Off agent about their PTO balance. They then mention something that could be interpreted as staying on-topic or switching to Benefits.",
      dialogue: [
        { speaker: "user", text: "How much PTO do I have left this year?" },
        { speaker: "bryte", text: "You have 80 hours of PTO remaining for 2025." },
        { speaker: "user", text: "And what about my dental? I think my coverage changed." },
        { speaker: "context", text: "The user's message contains a clear topic keyword ('dental') and a new intent (checking coverage status). Should this be enough to trigger an agent switch, or should the orchestrator ask the user to confirm?" },
      ],
      relatedTalkingPointId: "orch2-tp-1",
      responsibility: ["Product", "Engineering"],
      options: [
        { id: "orch2-s4-o1", label: "Auto-Switch on Intent", phase: "Goal", description: "The orchestrator detects the new intent ('dental coverage') and automatically routes to the Benefits agent without asking.", clarification: "Faster and more seamless for the user. Requires strong intent detection. Risk: if the model misreads the intent, the user ends up in the wrong agent." },
        { id: "orch2-s4-o2", label: "Keyword + Confidence Threshold", phase: "Phase 1", description: "The orchestrator uses keyword matching ('dental') plus a confidence score. If confidence is high enough, it switches automatically; otherwise it asks the user.", clarification: "Balances speed with safety. Low-confidence cases get a confirmation step. Requires defining what 'high confidence' means." },
        { id: "orch2-s4-o3", label: "Always Confirm Before Switching", phase: "Phase 1", description: "The orchestrator always asks the user before switching agents, regardless of how clear the intent seems.", clarification: "Safest approach — no accidental misroutes. But adds friction to every topic change, even obvious ones.", exampleDialogue: [{ speaker: "bryte", text: "It sounds like you're asking about your dental benefits — would you like me to switch to that topic?" }] },
      ],
    },
    {
      id: "orch2-s2",
      title: "Mid-Form Agent Switch",
      activityTitle: "Re-Route During Active Task",
      context: "Employee is halfway through updating their direct deposit details when they ask an unrelated question.",
      dialogue: [
        { speaker: "user", text: "I need to update my direct deposit." },
        { speaker: "bryte", text: "Sure! What's your new bank name?" },
        { speaker: "user", text: "First National. Oh wait — when is the next pay day?" },
        { speaker: "context", text: "User is mid-form with the Direct Deposit agent but asked a Payroll question. Should the orchestrator switch, or keep the user focused on the form?" },
      ],
      relatedTalkingPointId: "orch2-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch2-s2-o1", label: "Finish Task First", phase: "Phase 1", description: "Let's finish updating your direct deposit first so we don't lose your progress. Your next payday is June 15th — but let me get your bank details saved first. What's your account number?", clarification: "Prioritizes completing the critical task. Answers the quick question inline but keeps focus on the form. Simpler to build." },
        { id: "orch2-s2-o2", label: "Answer Then Resume", phase: "Phase 1", description: "Your next payday is June 15th! Now, back to your direct deposit update — what's the account number for First National?", clarification: "Gives the user what they asked for immediately, then smoothly returns to the task. More responsive, but the form state needs to be preserved across the detour." },
      ],
    },
    {
      id: "orch2-s3",
      title: "Completely Unrelated Topic Jump",
      activityTitle: "Unrelated Topic Jump",
      context: "An employee is deep in a conversation about their dental benefits, then suddenly asks about updating their direct deposit. These topics are completely unrelated — different agents, different domains.",
      dialogue: [
        { speaker: "user", text: "Does my dental plan cover orthodontics for adults?" },
        { speaker: "bryte", text: "Yes — your dental plan covers adult orthodontics at 50% up to a $2,000 lifetime maximum. You'd need a pre-authorization from your dentist to start." },
        { speaker: "user", text: "Oh cool. Also, I need to change my direct deposit to a new bank account." },
      ],
      relatedTalkingPointId: "orch2-tp-3",
      responsibility: ["Design"],
      options: [
        { id: "orch2-s3-o1", label: "Silent Switch", phase: "Phase 1", description: "The orchestrator routes to the Payroll agent and answers directly without referencing the dental conversation.", clarification: "Clean and fast — the user clearly changed topics on their own, so acknowledging it may feel unnecessary.", exampleDialogue: [{ speaker: "bryte", text: "Sure — I can help you update your direct deposit. What's the name of your new bank?" }] },
        { id: "orch2-s3-o2", label: "Acknowledge the Jump", phase: "Phase 1", description: "Bryte briefly closes out the dental topic before switching to direct deposit.", clarification: "Gives the user a sense of closure on the previous topic. Slightly slower but more structured.", exampleDialogue: [{ speaker: "bryte", text: "Got it — let me know if you have more dental questions later. For your direct deposit update, what's the name of your new bank?" }] },
        { id: "orch2-s3-o3", label: "Offer to Bookmark", phase: "Goal", description: "Bryte acknowledges the switch and offers to save the dental topic for later, then moves to direct deposit.", clarification: "Proactive about continuity — the user knows they can come back. But adds an extra step.", exampleDialogue: [{ speaker: "bryte", text: "Happy to switch gears! I'll keep your dental info handy in case you want to come back to it. Now — what's the name of your new bank for direct deposit?" }] },
      ],
    },
    {
      id: "orch2-s5",
      title: "Same Domain, Different Agent",
      activityTitle: "Closely Related Topic Shift",
      context: "An employee asks about their PTO balance, then asks whether unused PTO rolls over. Both questions are in the 'time off' space, but PTO balance comes from the Accruals agent while rollover policy comes from the Leave agent. Should this even feel like a transition?",
      dialogue: [
        { speaker: "user", text: "How many PTO hours do I have left?" },
        { speaker: "bryte", text: "You have 80 hours of PTO remaining for 2025." },
        { speaker: "user", text: "Do unused hours roll over to next year, or do I lose them?" },
        { speaker: "context", text: "PTO balance is handled by the Accruals agent, but rollover policy is handled by the Leave agent. The user doesn't know or care about this backend distinction — both feel like 'time off' questions." },
      ],
      relatedTalkingPointId: "orch2-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch2-s5-o1", label: "Invisible Handoff", phase: "Phase 1", description: "The orchestrator silently routes to the Leave agent. No transition phrase at all — the user's question is closely related enough that any acknowledgment would feel odd.", clarification: "The most seamless experience. The user asked a follow-up in the same domain, so any 'switching topics' language would actually be confusing.", exampleDialogue: [{ speaker: "bryte", text: "You can roll over up to 40 hours of unused PTO into the next calendar year. Any hours beyond that are forfeited on December 31st." }] },
        { id: "orch2-s5-o2", label: "Subtle Bridge", phase: "Phase 1", description: "Bryte uses a natural conversational connector without explicitly calling out a topic change.", clarification: "Feels like a flowing conversation rather than a transition. Doesn't mention agents or switching — just connects the ideas.", exampleDialogue: [{ speaker: "bryte", text: "Good question — your company allows up to 40 hours to roll over into next year. Anything beyond that expires on December 31st." }] },
      ],
    },
    {
      id: "orch2-s6",
      title: "Phase 1 Repetition Scope",
      activityTitle: "For Phase 1, How Should Bryte Handle Repetition During Transitions?",
      context: "The sorting exercise identified three categories of transitions: never repeat, context-dependent, and always bridge. Now the team needs to decide how much of that to actually build in Phase 1. More coverage means fewer disjointed moments for users, but more to build, test, and maintain from day one.",
      dialogue: [
        { speaker: "user", text: "I need to take bereavement leave starting tomorrow." },
        { speaker: "bryte", text: "I'm sorry for your loss. I can help you submit a bereavement leave request starting tomorrow. You're eligible for up to 3 days." },
        { speaker: "user", text: "Will my timesheet be updated automatically, or do I need to fix it?" },
        { speaker: "context", text: "This crosses from the Leave Agent into RdyWFMTimeSheetChangeRequestAgent. How much transition-handling should Phase 1 cover for moments like this?" },
      ],
      relatedTalkingPointId: "orch2-tp-4",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "orch2-s6-o1",
          label: "\"Never Repeat\" Only",
          phase: "Phase 1",
          description: "Phase 1 ships with no repetition at all. Bryte always answers fresh — no mention of the previous topic, regardless of context. The simplest option to build and test.",
          clarification: "Fastest to ship. No transition logic needed. But some transitions may feel abrupt or confusing — for example, when leave type affects the timesheet answer. The team defers context-dependent and bridge behaviors to a later phase.",
          exampleDialogue: [
            { speaker: "bryte", text: "Your timesheet won't update automatically. I'll need to submit a change request. Want me to go ahead?" },
          ],
        },
        {
          id: "orch2-s6-o2",
          label: "\"Never Repeat\" + \"Always Bridge\"",
          phase: "Phase 1",
          description: "Phase 1 handles the two clear-cut cases: skip repetition for unrelated topic jumps, and provide full bridge summaries for multi-step workflows. Context-dependent bridging (the gray area from the sorting exercise) is deferred until the team has real usage data.",
          clarification: "Covers the highest-risk transitions (multi-step workflows) without tackling the hardest design problem (when to briefly reference context). Gives the team real usage data to decide how to handle the middle category later.",
          exampleDialogue: [
            { speaker: "bryte", text: "Your timesheet won't update automatically for your bereavement leave days. I'll submit a timesheet change request to cover March 4–6. Want me to go ahead?" },
          ],
        },
        {
          id: "orch2-s6-o3",
          label: "All Three Categories",
          phase: "Phase 1",
          description: "Phase 1 implements rules for all three buckets from the sorting exercise: never repeat for unrelated jumps, brief contextual mention for dependent transitions, and full bridge summaries for multi-step workflows.",
          clarification: "Most complete experience from day one — no transitions feel disjointed. But the team needs to define rules for every transition type, including the context-dependent gray area. More to build, test, document, and maintain before launch.",
          exampleDialogue: [
            { speaker: "bryte", text: "For your bereavement leave days, your timesheet won't update automatically. I'll need to submit a change request to mark March 4–6. Want me to go ahead?" },
          ],
        },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  scenarioMatchings: [
    {
      id: "orch2-sm-1",
      title: "When Should Bryte Reference the Previous Topic?",
      activityTitle: "Sort Transitions by Repetition Strategy",
      instruction: "Each card below shows a real agent-to-agent transition. For each one, decide whether Bryte should skip any mention of the previous topic, include a brief contextual reference, or provide a full bridge summary. Think about whether the user's new question stands on its own or depends on what was just discussed.",
      relatedTalkingPointId: "orch2-tp-4",
      responsibility: ["Design", "Product"],
      buckets: [
        {
          id: "orch2-sm-1-b1",
          label: "Never Repeat",
          color: "emerald",
          description: "Bryte answers the new question directly with no reference to the previous topic.",
          examples: [],
        },
        {
          id: "orch2-sm-1-b2",
          label: "Context-Dependent",
          color: "amber",
          description: "Bryte includes a brief mention of the previous topic to connect the answer, but doesn't summarize.",
          examples: [],
        },
        {
          id: "orch2-sm-1-b3",
          label: "Always Bridge",
          color: "sky",
          description: "Bryte provides a full summary of where things stand before moving to the next topic.",
          examples: [],
        },
      ],
      cards: [
        {
          id: "orch2-sm-1-c1", userQuote: "How much PTO do I have? ... Can I use that for a dental appointment?", contextLabel: "Time Off → Benefits", riskLevel: "low",
          bryteExamples: {
            neverRepeat: "Yes, your dental plan covers routine appointments at 100%. You can schedule directly through your provider.",
            contextDependent: "With your 80 hours of PTO available, you could use that for a dental visit. Your plan covers routine appointments at 100%.",
            alwaysBridge: "So to recap — you have 80 hours of PTO remaining. Now, moving on to your dental question: yes, your plan covers routine appointments at 100%. Here's how to schedule that...",
          },
        },
        {
          id: "orch2-sm-1-c2", userQuote: "Why is my paycheck lower this month? ... Can I change my FSA amount?", contextLabel: "RdyMyPayInfo → Benefits", riskLevel: "low",
          bryteExamples: {
            neverRepeat: "To change your FSA amount, go to Benefits > Flexible Spending and submit a qualifying life event request.",
            contextDependent: "Since your new $200/month FSA election caused the decrease, you can adjust it under Benefits > Flexible Spending if you have a qualifying life event.",
            alwaysBridge: "Let me summarize what we found: your paycheck is lower because of a new $200/month FSA election that started this pay period. Now, to change that FSA amount, you'll need to go to Benefits > Flexible Spending and submit a qualifying life event.",
          },
        },
        {
          id: "orch2-sm-1-c3", userQuote: "I forgot to clock in yesterday. ... What shift was I scheduled for?", contextLabel: "Timesheet → Schedule", riskLevel: "low",
          bryteExamples: {
            neverRepeat: "You were scheduled for 8:00 AM – 4:30 PM yesterday.",
            contextDependent: "For the day you missed clocking in, you were scheduled 8:00 AM – 4:30 PM.",
            alwaysBridge: "So we've noted your missed clock-in for yesterday. Now let me look up your schedule: you were scheduled for 8:00 AM – 4:30 PM. Would you like me to submit a time correction for that shift?",
          },
        },
        {
          id: "orch2-sm-1-c4", userQuote: "When's my next payday? ... I need to update my direct deposit.", contextLabel: "RdyMyPayInfo → RdyEmployeeSetupDirectDeposit", riskLevel: "low",
          bryteExamples: {
            neverRepeat: "Sure — to update your direct deposit, I'll need your new routing and account numbers.",
            contextDependent: "To make sure your next check on March 7 goes to the right account, let's update your direct deposit now. I'll need your new routing and account numbers.",
            alwaysBridge: "Your next payday is Friday, March 7. Now, you'd also like to update your direct deposit. Let me walk you through that — changes made before March 3 will apply to that paycheck. I'll need your routing and account numbers.",
          },
        },
        {
          id: "orch2-sm-1-c5", userQuote: "I need to take bereavement leave starting tomorrow. ... Will my timesheet be updated automatically?", contextLabel: "Leave → RdyWFMTimeSheetChangeRequestAgent", riskLevel: "medium",
          bryteExamples: {
            neverRepeat: "Yes, your timesheet will be updated automatically. You won't need to enter time for those days.",
            contextDependent: "Yes — your timesheet will be automatically updated for your bereavement leave days (March 4–7). You won't need to enter time.",
            alwaysBridge: "To recap: I've submitted your bereavement leave for March 4–7. Now regarding your timesheet — yes, it will be automatically updated for those leave days. You won't need to enter time. Here's what your timesheet will show...",
          },
        },
        {
          id: "orch2-sm-1-c7", userQuote: "I'm taking FMLA leave. ... How will my pay work while I'm out?", contextLabel: "Leave → RdyMyPayInfo", riskLevel: "medium",
          bryteExamples: {
            neverRepeat: "You'll receive 60% of your base pay through short-term disability for up to 12 weeks. Benefits continue as normal.",
            contextDependent: "During your FMLA leave, you'll receive 60% of your base pay through short-term disability for up to 12 weeks. Your benefits will continue as normal.",
            alwaysBridge: "So we've confirmed your FMLA eligibility and your leave is being set up. Now for pay: during your FMLA leave, you'll receive 60% of base pay through short-term disability for up to 12 weeks. Benefits continue, and here's the full breakdown...",
          },
        },
        {
          id: "orch2-sm-1-c8", userQuote: "I'm requesting PTO next week. ... Will I still accrue hours while I'm out?", contextLabel: "Time Off → Accruals", riskLevel: "medium",
          bryteExamples: {
            neverRepeat: "Yes, you'll continue to accrue PTO at your regular rate of 6.67 hours per month.",
            contextDependent: "Yes — during your time off next week, you'll continue to accrue PTO at your regular rate of 6.67 hours per month.",
            alwaysBridge: "Your PTO request for next week has been submitted. Now regarding accruals: during your time off, you'll still accrue at 6.67 hours per month. That means by the time you return, you'll have earned approximately 1.67 additional hours.",
          },
        },
        {
          id: "orch2-sm-1-c9", userQuote: "Am I eligible for FMLA? ... [yes] ... Schedule my leave. ... Now set up pay continuation.", contextLabel: "Benefits → Leave → Payroll (multi-step)", riskLevel: "high",
          bryteExamples: {
            neverRepeat: "Let's set up pay continuation. You'll receive 60% of base pay through short-term disability. I'll need your preferred payment method.",
            contextDependent: "For pay continuation during your FMLA leave, you'll receive 60% of base pay through short-term disability starting April 1.",
            alwaysBridge: "Here's where we are: ✓ Step 1 — FMLA eligibility confirmed. ✓ Step 2 — Leave scheduled for April 1 – June 24. Now Step 3: setting up pay continuation. During your leave, you'll receive 60% of base pay through short-term disability.",
          },
        },
        {
          id: "orch2-sm-1-c10", userQuote: "I need to complete my I-9. ... [done] ... Now what training do I need?", contextLabel: "I-9 Agent → RdyCourseAssistant (compliance)", riskLevel: "high",
          bryteExamples: {
            neverRepeat: "You have 2 required training courses: Workplace Safety (due March 15) and Data Privacy Fundamentals (due March 22).",
            contextDependent: "Now that your I-9 is done, you have 2 required courses remaining: Workplace Safety (due March 15) and Data Privacy Fundamentals (due March 22).",
            alwaysBridge: "✓ I-9 verification complete — that's 1 of 3 onboarding tasks done. Next up: you have 2 required training courses — Workplace Safety (due March 15) and Data Privacy Fundamentals (due March 22). After those, your onboarding will be fully complete.",
          },
        },
      ],
      feedbackPrompt: "Were there transitions where the right category wasn't obvious? What made the decision hard?",
      debriefPrompts: [
        { id: "orch2-sm-1-dp1", prompt: "Bryte should skip any mention of the previous topic when ___.", placeholder: "e.g., the new question stands completely on its own" },
        { id: "orch2-sm-1-dp2", prompt: "A brief contextual reference is needed when ___.", placeholder: "e.g., the answer only makes sense in the context of what was just discussed" },
        { id: "orch2-sm-1-dp3", prompt: "A full bridge summary is needed when ___.", placeholder: "e.g., the user is in a multi-step workflow and needs to track progress" },
      ],
    },
  ],
  relatedCriteria: ["Correct system routing", "Smooth transitions between topics", "Single-focus responses"],
  checklistItems: [
    { label: "Listed the signals that trigger a mid-conversation agent switch (intent change, keyword, explicit topic shift).", orderIndex: 0 },
    { label: "Defined behavior when a re-route happens during an active task or form.", orderIndex: 1 },
    { label: "Defined the default transition phrasing style (smooth, silent, or context-dependent).", orderIndex: 2 },
    { label: "Decided when Bryte should reference the previous topic during transitions (never repeat, context-dependent, or always bridge).", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "orch2-s4", content: "Auto-switch on intent is the way to go. If someone says 'dental,' that's obvious — don't make them confirm.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch2-s4", content: "I'd rather over-confirm than misroute. One wrong switch and users lose trust fast.", authorName: "Sam", color: "pink" },
    { sectionId: "orch2-s4", content: "Keyword matching alone isn't enough — 'I need a break' could mean PTO or just venting. We need intent detection + confidence.", authorName: "Riley", color: "green" },
    { sectionId: "orch2-s1", content: "Silent switch all the way. Users don't care about our backend architecture — they just want answers.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch2-s2", content: "Always finish the form first. Losing half-entered data is worse than making someone wait for a payday answer.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch2-s3", content: "For totally unrelated jumps, a quick 'Got it, switching gears' helps the user feel heard. Silent switch feels dismissive here.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch2-s3", content: "Bookmarking sounds nice in theory, but users will never come back to it. Just switch cleanly.", authorName: "Alex", color: "green" },
    { sectionId: "orch2-s5", content: "If both questions are about time off, any transition phrase would feel weird. Just answer it — invisible handoff is the only option here.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch2-s5", content: "Even for related topics, a subtle 'Good question' bridge makes the conversation feel more natural than a robotic instant answer.", authorName: "Sam", color: "blue" },
    { sectionId: "orch2-sm-1", content: "The bereavement → timesheet one is obvious — you NEED to say 'for your leave days.' Without it, the user doesn't know which days you're talking about.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch2-sm-1", content: "Most of these are Never Repeat. If I ask about my schedule after clocking in, just tell me my schedule. Don't recap the clock-in.", authorName: "Alex", color: "green" },
    { sectionId: "orch2-sm-1", content: "The FMLA multi-step one is the hardest. You need a bridge there because the user is tracking progress across three systems.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch2-s6", content: "Start with 'Never Repeat' only. We can always add bridging later once we see which transitions actually confuse users.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch2-s6", content: "I'd go 'Never Repeat' + 'Always Bridge' — skip the gray area for now but cover multi-step workflows where users lose track.", authorName: "Riley", color: "green" },
    { sectionId: "orch2-s6", content: "If we skip context-dependent bridging, leave-to-timesheet transitions will feel broken. 'Your timesheet won't update' without mentioning the leave sounds like a non-answer.", authorName: "Sam", color: "pink" },
  ],
};

const orchestratorMultiStepWorkflowsTopic: TopicConfig = {
  id: "orchestrator-multi-step-workflows",
  title: "3. Multi-Step Workflow Sequences",
  subtitle: "Defining workflows that span multiple agents and handling failures",
  category: "Orchestrator",
  team: "Product & Engineering",
  linkedDecisionId: "397cdc47-de4e-4edf-937f-10f61f7873cb",
  overview:
    "Some employee requests require multiple agents working in sequence — like FMLA leave, which might involve Benefits (eligibility check), Time Off (leave scheduling), and Payroll (pay continuation). The team needs to map out these multi-agent workflows, define what happens when a step fails, and decide how much of the multi-step process the user should see.",
  talkingPoints: [
    { id: "orch5-tp-2", number: 1, text: "If one step in a multi-agent workflow fails (e.g., a downstream system is unavailable), should Bryte retry, skip that step, or escalate to a human?" },
    { id: "orch5-tp-3", number: 2, text: "Should the user see the multi-step nature of the workflow (e.g., 'Step 1 of 3: Checking eligibility...') or should it feel like a single seamless interaction?" },
  ],
  scenarios: [
    {
      id: "orch5-s1",
      title: "FMLA Leave Request",
      activityTitle: "Multi-Agent Workflow Communication",
      context: "An employee requests FMLA leave, which requires three agents to work in sequence: Benefits (check eligibility), Time Off (schedule leave dates), and Payroll (arrange pay continuation). How does Bryte communicate this multi-step process?",
      dialogue: [
        { speaker: "user", text: "I need to request FMLA leave." },
        { speaker: "context", text: "This requires: (1) Benefits agent checks FMLA eligibility, (2) Time Off agent schedules the leave, (3) Payroll agent arranges pay continuation." },
      ],
      relatedTalkingPointId: "orch5-tp-3",
      responsibility: ["Product", "Design"],
      options: [
        { id: "orch5-s1-o1", label: "Show Progress Steps", phase: "Phase 1", description: "Let me help you with your FMLA request. I'll need to check a few things: First, let me verify your eligibility... You're eligible for FMLA. Next, let's schedule your leave dates. When would you like to start?", clarification: "Transparent — the user knows what's happening at each step. Builds trust and sets expectations for timing. But reveals the multi-system complexity." },
        { id: "orch5-s1-o2", label: "Seamless Single Experience", phase: "Goal", description: "I'd be happy to help with your FMLA request. I've confirmed you're eligible. When would you like your leave to start?", clarification: "Feels effortless to the user — they don't see the agent handoffs. But harder to explain delays if one step takes longer." },
      ],
    },
    {
      id: "orch5-s2",
      title: "Mid-Workflow Failure",
      activityTitle: "Handling a Failed Step in a Multi-Agent Workflow",
      context: "During an FMLA request, the Benefits agent confirms eligibility and the Time Off agent schedules the leave, but the Payroll system is unavailable to set up pay continuation.",
      dialogue: [
        { speaker: "user", text: "I need to request FMLA leave starting next Monday." },
        { speaker: "bryte", text: "You're eligible for FMLA leave. I've scheduled your leave starting Monday. Now let me set up your pay continuation..." },
        { speaker: "context", text: "The Payroll system returns an error — it's temporarily unavailable." },
      ],
      relatedTalkingPointId: "orch5-tp-2",
      responsibility: ["Product", "Engineering"],
      options: [
        { id: "orch5-s2-o1", label: "Acknowledge & Retry Later", phase: "Phase 1", description: "Your FMLA leave is scheduled, but I wasn't able to set up pay continuation right now because our payroll system is temporarily unavailable. I'll try again automatically — you'll receive a confirmation once it's complete.", clarification: "Honest about the partial completion. The user knows what succeeded and what's pending. Requires retry logic." },
        { id: "orch5-s2-o2", label: "Escalate to Human", phase: "Phase 1", description: "Your FMLA leave is scheduled! However, I need some help from our payroll team to finalize your pay continuation. I'm connecting you with a specialist who can wrap this up.", clarification: "Gets a human involved for the failed step. Safer but adds a handoff." },
      ],
    },
  ],
  referenceDisplays: [
    {
      id: "orch5-ref-1",
      title: "Which Workflows Span Multiple Agents?",
      activityTitle: "Multi-Agent Workflow Map",
      description: "Review the list below and identify which workflows require multiple agents to complete. For each, list the agents involved and the sequence they operate in. Add any workflows the team identifies that aren't listed yet.",
      tags: [
        "FMLA Leave (Benefits → Time Off → Payroll)",
        "New Hire Onboarding (I-9 → Direct Deposit → Benefits Enrollment)",
        "Termination Processing (HR → Payroll → Benefits)",
        "Schedule Change with Pay Impact (Schedule → Payroll)",
        "Benefits Life Event (Benefits → Payroll → Direct Deposit)",
        "Leave Return / Reinstatement (Time Off → Schedule → Payroll)",
      ],
      relatedTalkingPointId: "orch5-tp-1",
      responsibility: ["Product", "Engineering"],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: ["Multi-system query handling", "Graceful fallback behavior", "Correct system routing"],
  checklistItems: [
    { label: "Mapped all known multi-agent workflow sequences and their dependencies.", orderIndex: 0 },
    { label: "Defined failure handling for each step (retry, skip, or escalate).", orderIndex: 1 },
    { label: "Decided whether multi-step workflows are shown as steps or presented as seamless.", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "orch5-s1", content: "Show progress steps in Phase 1. Transparency builds trust, and we'll need it for debugging anyway.", authorName: "Alex", color: "yellow" },
    { sectionId: "orch5-s2", content: "Escalate to a human on failure. Automated retries are risky for payroll — better to get a person involved.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch5-ref-1", content: "We should also add the 'Address Change' workflow — it touches HR, Benefits, and sometimes Payroll.", authorName: "Sam", color: "green" },
  ],
};

const orchestratorHandoffContextTopic: TopicConfig = {
  id: "orchestrator-handoff-context",
  title: "4. Handoff Context & Data Passing",
  subtitle: "What information travels between agents during a handoff",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "bcd42f2e-5aa9-4a82-b5fd-0570c48f4c9f",
  overview:
    "When the orchestrator routes from one agent to another, the receiving agent needs context to continue the conversation seamlessly. The team needs to decide what travels with the handoff — just the last message, full conversation history, detected intent, partially filled form data, or error history — and what should explicitly NOT be passed for privacy or safety reasons.",
  talkingPoints: [
    { id: "orch6-tp-1", number: 1, text: "What information should travel with a handoff: just the last message, full conversation history, detected intent, partially filled form data, or error history?" },
    { id: "orch6-tp-2", number: 2, text: "Should the receiving agent acknowledge what it already knows from the previous agent (e.g., 'I see you were asking about PTO'), or start fresh without referencing prior context?" },
    { id: "orch6-tp-3", number: 3, text: "What data should explicitly NOT be passed between agents (e.g., sensitive personal information, partial payment details, SSN fragments)?" },
  ],
  scenarios: [
    {
      id: "orch6-s1",
      title: "Benefits to Payroll Handoff",
      activityTitle: "What Context Does the New Agent Receive?",
      context: "An employee asks about insurance deductions (Benefits), then asks about their paycheck deductions (Payroll). The orchestrator hands off from the Benefits agent to the Payroll agent.",
      dialogue: [
        { speaker: "user", text: "How much am I paying for dental insurance?" },
        { speaker: "bryte", text: "Your dental premium is $45/month, deducted pre-tax from each paycheck." },
        { speaker: "user", text: "What about all my other paycheck deductions?" },
        { speaker: "context", text: "This shifts from Benefits to Payroll. What context should the Payroll agent receive?" },
      ],
      relatedTalkingPointId: "orch6-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch6-s1-o1", label: "Full Conversation History", phase: "Goal", description: "Pass the entire conversation history to the Payroll agent so it has full context about what was already discussed.", clarification: "The Payroll agent can reference prior answers (e.g., 'In addition to the $45 dental premium you just asked about...'). But passing everything increases complexity and potential privacy concerns.", exampleDialogue: [{ speaker: "bryte", text: "Here are all your paycheck deductions, including the $45 dental premium we just discussed: Federal tax: $350, State tax: $120, 401k: $200, Dental: $45, Health: $180." }] },
        { id: "orch6-s1-o2", label: "Intent + Last Message Only", phase: "Phase 1", description: "Pass only the detected intent ('view paycheck deductions') and the user's last message to the Payroll agent.", clarification: "Simpler and more private — the new agent only knows what it needs to answer the current question. But it can't reference earlier conversation context.", exampleDialogue: [{ speaker: "bryte", text: "Here are your paycheck deductions: Federal tax: $350, State tax: $120, 401k: $200, Dental: $45, Health: $180." }] },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "orch6-ad-1", statement: "The receiving agent should always acknowledge what it already knows from the previous agent, so the user doesn't have to repeat themselves.", context: "Consider whether referencing prior context makes the experience smoother vs. whether it feels intrusive (e.g., 'I see you were just asking about dental insurance').", relatedTalkingPointId: "orch6-tp-2", responsibility: ["Design", "Product"], dialogue: [
      { speaker: "user", text: "How much PTO do I have left this year?" },
      { speaker: "bryte", text: "You have 6 days of PTO remaining for 2025." },
      { speaker: "user", text: "Great, can I submit a time-off request for next Friday?" },
      { speaker: "context", text: "The orchestrator hands off from the PTO Balance agent to the Time Off Request agent." },
      { speaker: "bryte", text: "I see you were just checking your PTO balance — you have 6 days left. Let's get that request started for next Friday. Will this be a full-day or partial-day request?" },
    ] },
    { id: "orch6-ad-2", statement: "Partially filled form data should never be passed between agents — it's safer to ask the user to re-enter it in the new context.", context: "Re-entering data is annoying for the user but avoids the risk of stale or incorrect data being carried across agent boundaries. Consider which is worse: re-typing or a data error.", relatedTalkingPointId: "orch6-tp-3", responsibility: ["Design", "Engineering"] },
  ],
  relatedCriteria: ["Remember context within a session", "Smooth transitions between topics", "Privacy compliance"],
  checklistItems: [
    { label: "Defined the standard handoff payload (what data travels between agents).", orderIndex: 0 },
    { label: "Listed data types that must NOT be passed between agents for privacy/safety.", orderIndex: 1 },
    { label: "Decided whether receiving agents acknowledge prior context or start fresh.", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "orch6-s1", content: "Intent + last message for Phase 1. Full history is overkill and adds privacy risk.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch6-ad-1", content: "Acknowledge when it's natural, but don't force it. 'I see you were asking about dental' feels creepy.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch6-ad-2", content: "Disagree. Making someone re-enter their bank account number because we switched agents is terrible UX.", authorName: "Jordan", color: "blue" },
  ],
};

const orchestratorTopicThreadsTopic: TopicConfig = {
  id: "orchestrator-topic-threads",
  title: "5. Active Topic Threads",
  subtitle: "How many concurrent topics the orchestrator tracks and how it resurfaces them",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "e565175e-2b62-43d0-824e-35b5b6e3dd47",
  overview:
    "Employees don't always stick to one topic per session — they might ask about PTO, pivot to health insurance, and then circle back to PTO. The team needs to decide how many concurrent topic threads the orchestrator should track, and how Bryte handles a return to an earlier topic.",
  talkingPoints: [
    { id: "orch7-tp-1", number: 1, text: "How many concurrent topic threads should the orchestrator track at once (e.g., 1, 2, 3, unlimited)?" },
    { id: "orch7-tp-2", number: 2, text: "If a user returns to an earlier topic after discussing something else, should Bryte automatically resume where they left off or ask if they want to continue?" },
  ],
  scenarios: [
    {
      id: "orch7-s3",
      title: "How Many Topics Should Bryte Track?",
      activityTitle: "Tracking Multiple Topic Threads",
      context: "An employee bounces across four different topics in a single session — PTO, dental insurance, direct deposit, and then circles back to PTO and dental. How should Bryte handle this depending on how many threads it tracks?",
      dialogue: [
        { speaker: "user", text: "How much PTO do I have left?" },
        { speaker: "bryte", text: "You have 80 hours of PTO remaining." },
        { speaker: "user", text: "What's covered under our dental plan?" },
        { speaker: "bryte", text: "Our dental plan covers preventive care at 100%, basic procedures at 80%, and major procedures at 50%." },
        { speaker: "user", text: "I need to update my direct deposit." },
        { speaker: "bryte", text: "Sure! I can help with that. What's your new bank name?" },
        { speaker: "user", text: "Actually, hold on — going back to PTO, can I carry over unused days?" },
        { speaker: "context", text: "The employee has now touched 3 topics (PTO, dental, direct deposit) and is returning to the first one. How much does Bryte remember?" },
      ],
      relatedTalkingPointId: "orch7-tp-1",
      responsibility: ["Design", "Product", "Engineering"],
      options: [
        { id: "orch7-s3-o1", label: "Track 1 Thread", phase: "Phase 1", description: "Our PTO carryover policy allows up to 40 hours to roll over to next year. Would you like to check your current balance?", clarification: "Bryte only remembers the most recent topic (direct deposit). When the user returns to PTO, it starts fresh — it doesn't remember the 80-hour answer from earlier. Simple to build but feels forgetful." },
        { id: "orch7-s3-o2", label: "Track 2–3 Threads", phase: "Phase 1", description: "Sure! Since you have 80 hours of PTO remaining, you can carry over up to 40 hours. That means you'd want to use at least 40 hours before year-end.", clarification: "Bryte keeps the last 2–3 topics alive. It remembers the PTO balance from earlier and connects it to the carryover question. Good balance of smarts vs. complexity. But the dental info may have already fallen off." },
        { id: "orch7-s3-o3", label: "Track Unlimited Threads", phase: "Goal", description: "Of course! You have 80 hours of PTO remaining and can carry over up to 40 hours to next year. By the way, your direct deposit update is still in progress — would you like to finish that after we wrap up PTO?", clarification: "Bryte remembers everything discussed in the session — PTO, dental, and the incomplete direct deposit form. Feels seamless and intelligent, but adds significant complexity. Also raises questions about when old threads should expire." },
      ],
    },
    {
      id: "orch7-s1",
      title: "Three Topics in One Session",
      activityTitle: "Returning to an Earlier Topic",
      context: "An employee asks about PTO, then switches to health insurance, then circles back to PTO. Does Bryte remember the PTO context?",
      dialogue: [
        { speaker: "user", text: "How much PTO do I have left?" },
        { speaker: "bryte", text: "You have 80 hours of PTO remaining." },
        { speaker: "user", text: "What's covered under our dental plan?" },
        { speaker: "bryte", text: "Our dental plan covers preventive care at 100%, basic procedures at 80%, and major procedures at 50%." },
        { speaker: "user", text: "Going back to PTO — can I carry over unused days to next year?" },
      ],
      relatedTalkingPointId: "orch7-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch7-s1-o1", label: "Seamless Resume", phase: "Goal", description: "Great question! Based on our PTO policy, you can carry over up to 40 hours of unused PTO to the next calendar year. Since you have 80 hours remaining, you'd want to use at least 40 before year-end.", clarification: "Bryte remembers the earlier PTO context (80 hours) and connects it to the new question. Feels intelligent and seamless, but requires tracking multiple thread states." },
        { id: "orch7-s1-o2", label: "Fresh Start on Return", phase: "Phase 1", description: "Our PTO carryover policy allows up to 40 hours to be carried into the next calendar year. Would you like to check your current balance?", clarification: "Treats the PTO return as a new conversation. Simpler to build but doesn't connect to the earlier answer (80 hours). May feel like Bryte 'forgot.'" },
      ],
    },
    {
      id: "orch7-s2",
      title: "Old Thread Expires",
      activityTitle: "Handling a Stale Topic Reference",
      context: "An employee discussed a benefits question 20 minutes ago, then asks about something else, then vaguely references 'that thing I asked earlier.'",
      dialogue: [
        { speaker: "context", text: "20 minutes ago, the user asked about their 401k contribution limits." },
        { speaker: "user", text: "Hey, what about that thing I asked about earlier?" },
      ],
      relatedTalkingPointId: "orch7-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch7-s2-o1", label: "Recall & Confirm", phase: "Goal", description: "Earlier you asked about your 401k contribution limits. Would you like to continue that conversation?", clarification: "Shows the user that Bryte remembers, and confirms before diving in. Builds trust but requires state tracking across time." },
        { id: "orch7-s2-o2", label: "Ask for Clarification", phase: "Phase 1", description: "I want to make sure I help with the right thing — could you remind me which topic you'd like to revisit?", clarification: "Safe and simple. Doesn't require long-term thread memory. But may frustrate the user if they feel they shouldn't have to repeat themselves." },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: ["Remember context within a session", "Smooth transitions between topics", "Single-focus responses"],
  checklistItems: [
    { label: "Defined the maximum number of concurrent topic threads for Phase 1.", orderIndex: 0 },
    { label: "Agreed on behavior when a user returns to an earlier topic (resume vs. fresh start).", orderIndex: 1 },
  ],
  sampleStickers: [
    { sectionId: "orch7-s3", content: "Tracking 2–3 threads feels like the sweet spot for Phase 1. It covers most real conversations without over-engineering it.", authorName: "Morgan", color: "purple" },
    { sectionId: "orch7-s3", content: "I'd rather start with 1 thread and add more if user research shows people actually jump around that much.", authorName: "Taylor", color: "orange" },
    { sectionId: "orch7-s1", content: "Seamless resume is the dream, but let's start with fresh-start in Phase 1. We can add thread memory once we see how users actually behave.", authorName: "Sam", color: "green" },
    { sectionId: "orch7-s2", content: "Asking 'which topic?' feels bad. Even remembering the last 2 topics would be a big UX improvement.", authorName: "Jordan", color: "blue" },
  ],
};

const orchestratorLoggingTopic: TopicConfig = {
  id: "orchestrator-logging",
  title: "6. Orchestrator Logging Requirements",
  subtitle: "What the orchestrator logs for debugging and improvement",
  category: "Orchestrator",
  team: "All Teams",
  linkedDecisionId: "3875f624-d148-4db8-afe0-3fc608a2be26",
  overview:
    "The orchestrator makes routing decisions on every request — logging those decisions is critical for debugging misroutes, measuring accuracy, and improving the system over time. The team needs to align on what events to log, how much detail to capture, and how that data will be used.",
  talkingPoints: [
    { id: "orch8-tp-1", number: 1, text: "What events should the orchestrator log for each interaction (routing decisions, confidence scores, handoff events, agent switches, fallback triggers)?" },
  ],
  scenarios: [
    {
      id: "orch8-s1",
      title: "Weekly Log Review — What's the Next Action?",
      activityTitle: "Turning Log Data Into Orchestrator Improvements",
      context: "The engineering team just pulled a week's worth of orchestrator logs. The dashboard shows several patterns. The team needs to decide what improvement action to prioritize based on this data.",
      dialogue: [
        { speaker: "context", text: "Weekly log summary: 12,400 routing decisions processed. Overall routing accuracy: 91%. Fallback rate: 4.2%. Average confidence score: 0.78." },
        { speaker: "context", text: "Pattern spotted: 30% of PTO-related queries initially route to the Payroll agent before being corrected to the Leave Agent. Confidence scores for these queries average 0.52." },
        { speaker: "context", text: "Another pattern: The Benefits agent handles 'FSA' queries correctly, but 'flexible spending' queries route to Payroll 60% of the time. Intent labels may be too narrow." },
        { speaker: "context", text: "Escalation data: 8% of escalations to human agents happen after a single failed routing attempt — users aren't giving Bryte a second chance." },
      ],
      relatedTalkingPointId: "orch8-tp-2",
      responsibility: ["Engineering", "Product", "Design"],
      options: [
        { id: "orch8-s1-o1", label: "Retrain Intent Model", phase: "Goal", description: "Use the misroute patterns (PTO→Payroll, 'flexible spending'→Payroll) as training data to improve the intent classification model. Add new synonym mappings and retrain on the logged query-to-correct-agent pairs.", clarification: "Addresses the root cause — the model doesn't understand certain phrasings. But retraining takes time and requires enough data to avoid overfitting. Best for long-term accuracy." },
        { id: "orch8-s1-o2", label: "Lower Confidence Threshold", phase: "Phase 1", description: "The PTO queries average 0.52 confidence — just above a potential 'ask for clarification' threshold. Lower the auto-route threshold from 0.7 to 0.6 so more queries get clarification instead of wrong routing.", clarification: "Quick fix that catches more ambiguous queries before they misroute. But lowering the threshold means more clarification prompts for everyone, including correctly routed queries." },
        { id: "orch8-s1-o3", label: "Add Keyword Rules", phase: "Phase 1", description: "Add explicit keyword rules: 'PTO', 'time off', 'vacation' → always route to Leave Agent. 'FSA', 'flexible spending' → always route to Benefits Agent. Bypass confidence scoring for these known terms.", clarification: "Fast to implement and immediately fixes the known misroutes. But keyword rules are brittle — they don't generalize to new phrasings and can conflict with the ML model over time." },
        { id: "orch8-s1-o4", label: "Fix Escalation UX First", phase: "Phase 1", description: "Focus on the 8% single-attempt escalation rate. Before fixing routing accuracy, improve the recovery flow so users give Bryte a second chance after a misroute instead of immediately escalating.", clarification: "Doesn't fix routing accuracy directly, but reduces the cost of misroutes. If users stay after a misroute, the system gets more data to learn from. Addresses user experience before model accuracy." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "orch8-ad-1", statement: "Every routing decision should log the top 3 candidate agents and their confidence scores, even if it adds storage overhead — this data is critical for improving accuracy.", context: "Detailed logging gives the best debugging and improvement data, but adds storage cost and may include sensitive information about user intent. Consider the tradeoff between data richness and overhead.", relatedTalkingPointId: "orch8-tp-1", responsibility: ["Engineering", "Product"] },
    { id: "orch8-ad-2", statement: "The team should review orchestrator logs weekly and use accuracy trends to automatically adjust confidence thresholds — no manual tuning should be needed after the initial setup.", context: "Automated threshold refinement reduces manual work and keeps the orchestrator improving continuously. But automated changes can introduce unexpected behavior — a threshold change that improves PTO routing might break Payroll routing. Consider whether human review should stay in the loop.", relatedTalkingPointId: "orch8-tp-2", responsibility: ["Engineering", "Product"] },
  ],
  referenceDisplays: [],
  scenarioMatchings: [
    {
      id: "orch8-sm-1",
      title: "Prioritize Logging Events",
      activityTitle: "Sort Each Logging Event by Phase Priority",
      instruction: "For each logging event, decide whether it's required for Phase 1, nice-to-have for Phase 1 but not blocking, or can wait until a later phase. Consider three factors: how critical it is for debugging, how much storage it costs, and whether it raises privacy concerns.",
      relatedTalkingPointId: "orch8-tp-1",
      responsibility: ["Engineering", "Product"],
      buckets: [
        {
          id: "orch8-sm-1-b1",
          label: "Required for Phase 1",
          color: "emerald",
          description: "Must have from day one. Without this log event, debugging and improving the orchestrator would be severely limited.",
          examples: ["Events you'd need to investigate a misroute within minutes of it happening"],
        },
        {
          id: "orch8-sm-1-b2",
          label: "Nice-to-Have",
          color: "amber",
          description: "Valuable for optimization and analytics, but the system can launch without it. Plan to add it soon after Phase 1.",
          examples: ["Events that help measure trends over time but aren't needed for immediate debugging"],
        },
        {
          id: "orch8-sm-1-b3",
          label: "Can Wait Until Later",
          color: "sky",
          description: "Useful for advanced analytics or long-term improvement, but low urgency. Storage or privacy costs may outweigh near-term value.",
          examples: ["Detailed session replays, full conversation transcripts for training data"],
        },
      ],
      cards: [
        { id: "orch8-sm-1-c1", userQuote: "Routing Decision — which agent was selected and why", contextLabel: "Core Routing", riskLevel: "high", detail: "Logs the selected agent, the matched intent, and the reason for routing. Essential for understanding every orchestrator decision." },
        { id: "orch8-sm-1-c2", userQuote: "Confidence Scores — top N candidate agents with scores", contextLabel: "Accuracy", riskLevel: "medium", detail: "Captures the ranked list of candidate agents and their confidence scores. Adds storage per request but reveals near-misses and routing ambiguity." },
        { id: "orch8-sm-1-c3", userQuote: "Handoff Event — agent A → agent B with trigger reason", contextLabel: "Agent Switch", riskLevel: "high", detail: "Records when the orchestrator transfers a conversation from one agent to another, including what triggered the handoff." },
        { id: "orch8-sm-1-c4", userQuote: "Fallback Trigger — no agent matched, what happened next", contextLabel: "Error Handling", riskLevel: "high", detail: "Logs cases where no agent reached the confidence threshold. Captures the fallback action taken (clarification, escalation, best-guess)." },
        { id: "orch8-sm-1-c5", userQuote: "Agent Switch Mid-Conversation — topic change detected", contextLabel: "Context Shift", riskLevel: "medium", detail: "Detects when a user changes topics mid-conversation, triggering a switch to a different agent. Useful for understanding conversation flow patterns." },
        { id: "orch8-sm-1-c6", userQuote: "Retry Event — failed routing attempt and retry details", contextLabel: "Reliability", riskLevel: "low", detail: "Captures when a routing attempt fails (e.g., agent timeout) and how the orchestrator retried. Helps measure system reliability." },
        { id: "orch8-sm-1-c7", userQuote: "User Clarification Prompted — Bryte asked for clarification", contextLabel: "Disambiguation", riskLevel: "medium", detail: "Logs when the orchestrator couldn't determine intent and asked the user to clarify. High frequency may indicate poor intent detection." },
        { id: "orch8-sm-1-c8", userQuote: "Escalation to Human — routing couldn't resolve, human needed", contextLabel: "Escalation", riskLevel: "high", detail: "Records when the orchestrator gives up and escalates to a human agent, including what was tried first. Critical for measuring containment rate." },
        { id: "orch8-sm-1-c9", userQuote: "Response Latency — time from request to routing decision", contextLabel: "Performance", riskLevel: "low", detail: "Measures how long the orchestrator takes to make a routing decision. Important for user experience but may be captured by infrastructure monitoring instead." },
      ],
      feedbackPrompt: "Were there events where the right priority wasn't obvious? What factors made the decision hard?",
      debriefPrompts: [
        { id: "orch8-sm-1-dp1", prompt: "A logging event is required for Phase 1 when ___.", placeholder: "e.g., you'd be unable to debug a misroute without it" },
        { id: "orch8-sm-1-dp2", prompt: "A logging event can safely wait until later when ___.", placeholder: "e.g., it's mostly useful for long-term trends, not immediate debugging" },
        { id: "orch8-sm-1-dp3", prompt: "The biggest privacy concern with logging is ___.", placeholder: "e.g., capturing user intent text could reveal sensitive HR questions" },
      ],
    },
    {
      id: "orch8-sm-2",
      title: "What Would You Do With This Data?",
      activityTitle: "Match Logged Data to Improvement Actions",
      instruction: "Below are real examples of patterns found in orchestrator logs. For each one, decide which improvement action you would prioritize. You can place multiple cards in the same bucket — the goal is to figure out which improvement strategies get the most attention from your log data.",
      relatedTalkingPointId: "orch8-tp-2",
      responsibility: ["Engineering", "Product", "Design"],
      buckets: [
        {
          id: "orch8-sm-2-b1",
          label: "Identify Misroutes",
          color: "red",
          description: "Use this data to find and fix specific routing errors — queries going to the wrong agent.",
          examples: ["Patterns showing repeated incorrect agent selection for certain query types"],
        },
        {
          id: "orch8-sm-2-b2",
          label: "Measure Routing Accuracy",
          color: "blue",
          description: "Use this data to track overall orchestrator performance and report on accuracy trends over time.",
          examples: ["Weekly accuracy percentages, success/failure rates by agent"],
        },
        {
          id: "orch8-sm-2-b3",
          label: "Refine Confidence Thresholds",
          color: "amber",
          description: "Use this data to adjust when the orchestrator auto-routes vs. asks for clarification vs. escalates.",
          examples: ["Confidence score distributions that reveal the threshold is too high or too low"],
        },
        {
          id: "orch8-sm-2-b4",
          label: "Train Intent Models",
          color: "emerald",
          description: "Use this data as training input to improve the intent classification model — adding new synonyms, phrasings, or categories.",
          examples: ["Misrouted queries that reveal gaps in the model's vocabulary or intent categories"],
        },
        {
          id: "orch8-sm-2-b5",
          label: "Improve UX / Recovery Flow",
          color: "purple",
          description: "Use this data to improve the user experience around errors — better error messages, smoother recovery, or escalation design.",
          examples: ["User behavior patterns after a misroute, escalation rates, drop-off points"],
        },
      ],
      cards: [
        { id: "orch8-sm-2-c1", userQuote: "30% of PTO queries route to Payroll first before correction", contextLabel: "Misroute Pattern", riskLevel: "high", detail: "A recurring pattern where time-off questions get sent to the Payroll agent. The orchestrator eventually corrects, but the user sees a wrong answer first." },
        { id: "orch8-sm-2-c2", userQuote: "Weekly dashboard shows routing accuracy dropped from 94% to 89%", contextLabel: "Accuracy Trend", riskLevel: "high", detail: "A week-over-week decline in overall routing accuracy. Could indicate a new query pattern the model hasn't seen, or a recent change that broke something." },
        { id: "orch8-sm-2-c3", userQuote: "Confidence scores for Benefits queries cluster around 0.55–0.65", contextLabel: "Threshold Gap", riskLevel: "medium", detail: "Many Benefits queries fall in the ambiguous zone — above the clarification threshold but below the high-confidence auto-route. These often route correctly but sometimes don't." },
        { id: "orch8-sm-2-c4", userQuote: "'Flexible spending' routes to Payroll, but 'FSA' routes to Benefits correctly", contextLabel: "Synonym Gap", riskLevel: "medium", detail: "The intent model recognizes 'FSA' as a Benefits term but doesn't map 'flexible spending account' to the same intent. A vocabulary gap in the training data." },
        { id: "orch8-sm-2-c5", userQuote: "8% of users escalate to a human after just one failed routing attempt", contextLabel: "User Drop-off", riskLevel: "high", detail: "Users are not giving Bryte a second chance after a misroute. They immediately ask for a human instead of letting the system try again." },
        { id: "orch8-sm-2-c6", userQuote: "The Leave Agent handles 'bereavement' correctly but 'family emergency leave' goes to fallback", contextLabel: "Intent Coverage", riskLevel: "medium", detail: "A gap in the intent model's coverage — it knows 'bereavement' but not alternative phrasings for the same concept." },
        { id: "orch8-sm-2-c7", userQuote: "Handoff logs show 12 agent switches per 100 sessions — up from 7 last month", contextLabel: "Handoff Spike", riskLevel: "medium", detail: "An increase in mid-conversation agent switches could indicate more complex queries, a routing regression, or users exploring multiple topics." },
        { id: "orch8-sm-2-c8", userQuote: "Clarification prompts fire 18% of the time, but 70% of those were correctly routable", contextLabel: "Over-Clarification", riskLevel: "low", detail: "The orchestrator is asking users to clarify too often. Most of those queries could have been routed correctly without the extra step — the threshold may be too conservative." },
        { id: "orch8-sm-2-c9", userQuote: "After a misroute correction, 65% of users complete their task; 35% abandon the session", contextLabel: "Recovery Success", riskLevel: "high", detail: "Post-misroute recovery data showing that about a third of users give up even after the system corrects itself. The recovery experience may need UX improvement." },
      ],
      feedbackPrompt: "Were there data points that could support multiple improvement actions? How would you decide which action to prioritize?",
      debriefPrompts: [
        { id: "orch8-sm-2-dp1", prompt: "The most valuable logged data for improving routing accuracy is ___.", placeholder: "e.g., confidence score distributions that reveal threshold problems" },
        { id: "orch8-sm-2-dp2", prompt: "We would know the orchestrator needs retraining when we see ___.", placeholder: "e.g., new query phrasings consistently misrouting to the wrong agent" },
        { id: "orch8-sm-2-dp3", prompt: "Log data that helps improve UX is different from model-improvement data because ___.", placeholder: "e.g., it focuses on user behavior after errors, not the errors themselves" },
      ],
    },
  ],
  relatedCriteria: ["Intent classification accuracy", "Correct system routing", "Graceful fallback behavior"],
  checklistItems: [
    { label: "Defined the list of logging events required for Phase 1.", orderIndex: 0 },
    { label: "Agreed on the level of detail for each log event (e.g., top-N candidates, confidence scores).", orderIndex: 1 },
    { label: "Identified how logging data will feed back into orchestrator improvements.", orderIndex: 2 },
    { label: "Reviewed privacy implications and decided what user data (if any) can be included in logs.", orderIndex: 3 },
    { label: "Mapped each type of logged data to a specific improvement action (misroute detection, accuracy measurement, threshold tuning, or model training).", orderIndex: 4 },
    { label: "Agreed on a review cadence for orchestrator logs (e.g., weekly accuracy reviews, monthly model retraining).", orderIndex: 5 },
  ],
  sampleStickers: [
    { sectionId: "orch8-ad-1", content: "Agree. Without confidence scores in the logs, we'll have no idea why the orchestrator made a particular routing decision.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch8-sm-1", content: "Routing Decision and Confidence Scores are must-haves for Phase 1. The rest can come later.", authorName: "Sam", color: "green" },
    { sectionId: "orch8-sm-1", content: "Don't forget response latency — if routing takes too long, users will notice before accuracy even matters.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch8-sm-1", content: "Routing Decision, Fallback Trigger, and Escalation to Human are the three you absolutely cannot ship without. Everything else is optimization.", authorName: "Alex", color: "blue" },
    { sectionId: "orch8-sm-1", content: "Confidence scores feel nice-to-have but they're actually essential — without them you can't tell if a correct route was a lucky guess or a strong match.", authorName: "Jordan", color: "purple" },
    { sectionId: "orch8-sm-1", content: "Be careful with retry events and clarification prompts — if we log user text, we might capture sensitive HR questions. Need a PII policy first.", authorName: "Riley", color: "orange" },
    { sectionId: "orch8-s1", content: "Adding keyword rules is tempting but it'll become unmaintainable. Fix the intent model instead — that's the long-term play.", authorName: "Morgan", color: "yellow" },
    { sectionId: "orch8-s1", content: "The 8% single-attempt escalation stat is alarming. Even if routing is perfect, users need a reason to stay after a mistake.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch8-s1", content: "Lowering the threshold is the fastest win. We can retrain the model later, but right now we need fewer wrong answers.", authorName: "Sam", color: "green" },
    { sectionId: "orch8-ad-2", content: "Automated threshold adjustments scare me. One bad week of data could tank routing for everyone. Keep a human in the loop.", authorName: "Riley", color: "orange" },
    { sectionId: "orch8-ad-2", content: "Agree, but only if there's a rollback mechanism. Auto-adjust with a safety net is the way to go.", authorName: "Taylor", color: "pink" },
    { sectionId: "orch8-sm-2", content: "The 'flexible spending' vs 'FSA' gap is a clear training data issue. That card goes straight to 'Train Intent Models.'", authorName: "Alex", color: "blue" },
    { sectionId: "orch8-sm-2", content: "The 35% session abandonment after correction is a UX problem, not a routing problem. Don't try to fix it with better models.", authorName: "Morgan", color: "purple" },
    { sectionId: "orch8-sm-2", content: "Some of these cards could go in multiple buckets — the PTO misroute is both a misroute to fix AND training data for the model.", authorName: "Sam", color: "green" },
  ],
};


const orchestratorMisrouteRecoveryTopic: TopicConfig = {
  id: "orchestrator-misroute-recovery",
  title: "7. Error Recovery from Misroutes",
  subtitle: "How Bryte recovers when it routes to the wrong agent and the user corrects it",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "a1f2b3c4-d5e6-7890-abcd-100000000001",
  overview:
    "Misroutes are inevitable — the orchestrator will sometimes send a request to the wrong agent. What matters is how Bryte handles the correction. The team needs to align on whether Bryte apologizes explicitly or redirects silently, whether it offers choices or attempts a single re-route, and what happens when misroutes happen repeatedly in one session.",
  talkingPoints: [
    { id: "orch10-tp-1", number: 1, text: "When the user indicates Bryte answered the wrong question, how should Bryte acknowledge the error?" },
    { id: "orch10-tp-2", number: 2, text: "Should Bryte offer the user a choice of possible intents ('Did you mean X or Y?') or attempt a single best-guess re-route after a misroute?" },
    { id: "orch10-tp-3", number: 3, text: "If the same user gets misrouted repeatedly in one session, at what point should Bryte escalate to a human or change its approach?" },
  ],
  scenarios: [
    {
      id: "orch10-s1",
      title: "That's Not What I Asked",
      activityTitle: "Acknowledging a Wrong-Agent Answer",
      context: "An employee asks about their FSA balance, but Bryte routes to the Payroll agent and answers about paycheck deductions instead. The user corrects Bryte.",
      dialogue: [
        { speaker: "user", text: "What's my FSA balance?" },
        { speaker: "bryte", text: "Your last paycheck had the following deductions: federal tax ($350), state tax ($120), 401k ($200), health ($180), and dental ($45)." },
        { speaker: "user", text: "No, that's not what I asked. I want my FSA balance." },
      ],
      relatedTalkingPointId: "orch10-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch10-s1-o1", label: "Apologize & Redirect", phase: "Phase 1", description: "Sorry about that! Let me look up your FSA balance instead. Your current FSA balance is $1,240.00 with $760 remaining for the plan year.", clarification: "Explicit apology acknowledges the mistake and builds trust. But frequent apologies could undermine confidence in the system." },
        { id: "orch10-s1-o2", label: "Silent Redirect", phase: "Phase 1", description: "Your current FSA balance is $1,240.00 with $760 remaining for the plan year.", clarification: "Skips the apology and just answers correctly. Fast and clean, but the user might feel their frustration wasn't acknowledged." },
        { id: "orch10-s1-o3", label: "Clarify Intent First", phase: "Goal", description: "Got it — you're asking about your Flexible Spending Account. Your current FSA balance is $1,240.00 with $760 remaining for the plan year. Is that what you were looking for?", clarification: "Confirms the corrected intent before answering and checks with the user. Adds a turn but reduces the chance of a second misroute." },
      ],
    },
    {
      id: "orch10-s2",
      title: "Ambiguous Correction",
      activityTitle: "Re-Routing After an Unclear Correction",
      context: "An employee asked about 'my pay' and Bryte routed to Payroll (paystubs). The user says 'no, I meant my pay' — but it could be direct deposit setup, pay rate, or compensation details.",
      dialogue: [
        { speaker: "user", text: "Can you help me with my pay?" },
        { speaker: "bryte", text: "Sure! Your most recent paystub from January 15th shows a net pay of $2,847.50." },
        { speaker: "user", text: "No, not my paystub. I need help with my pay." },
      ],
      relatedTalkingPointId: "orch10-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch10-s2-o1", label: "Offer Choices", phase: "Phase 1", description: "I want to make sure I help with the right thing. When you say 'my pay,' are you looking for: (1) your pay rate or salary details, (2) setting up or changing direct deposit, or (3) something else?", clarification: "Presents clear options to disambiguate. Reduces guessing but adds a conversational turn." },
        { id: "orch10-s2-o2", label: "Best Guess", phase: "Phase 1", description: "Let me try again — your current pay rate is $72,000/year ($34.62/hr). Is that what you were looking for?", clarification: "Takes a second guess based on context. Faster if correct, but risks another misroute if wrong." },
        { id: "orch10-s2-o3", label: "Ask Open-Ended", phase: "Phase 1", description: "I'm sorry I misunderstood. Could you tell me a bit more about what you need help with regarding your pay?", clarification: "Open-ended question gives the user full control. Most flexible but least efficient — the user has to explain again." },
      ],
    },
    {
      id: "orch10-s3",
      title: "Third Misroute in One Session",
      activityTitle: "Repeated Misroutes — When to Escalate",
      context: "An employee has been misrouted twice already in this session. They've corrected Bryte each time, but now the third answer is also wrong. The user is getting frustrated.",
      dialogue: [
        { speaker: "context", text: "The user has already been misrouted twice in this session. Each time they corrected Bryte and got the right answer on retry. Now they've asked a third question and been misrouted again." },
        { speaker: "user", text: "I asked about updating my emergency contact, not my home address!" },
      ],
      relatedTalkingPointId: "orch10-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch10-s3-o1", label: "Escalate to Human", phase: "Phase 1", description: "I'm sorry I keep getting this wrong. I think it would be better to connect you with someone who can help directly. Would you like me to transfer you to an HR specialist?", clarification: "Acknowledges the pattern and offers a human. Shows self-awareness but removes the bot from the conversation." },
        { id: "orch10-s3-o2", label: "Ask User to Rephrase", phase: "Phase 1", description: "I apologize — I'm having trouble understanding your requests today. Could you try rephrasing what you need? For example, 'I want to change who my emergency contact is.'", clarification: "Puts the burden on the user to rephrase, which may feel frustrating after 3 misroutes. But it keeps the user in the bot flow." },
        { id: "orch10-s3-o3", label: "Show Agent Menu", phase: "Goal", description: "I'm sorry about the confusion. Here's what I can help with — could you pick the topic that fits best? Benefits | Payroll | Time Off | Employee Profile | Timesheets", clarification: "Gives the user a menu of capabilities to self-route. Transparent and empowering, but breaks the conversational flow." },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: ["Correct system routing", "Graceful fallback behavior", "Intent classification accuracy", "Smooth transitions between topics"],
  checklistItems: [
    { label: "Defined the correction acknowledgment style (apologize, silent redirect, or clarify intent).", orderIndex: 0 },
    { label: "Agreed on re-route strategy after a misroute (offer choices, best guess, or open-ended).", orderIndex: 1 },
    { label: "Set the repeat-misroute escalation threshold (e.g., after 2 or 3 misroutes).", orderIndex: 2 },
    { label: "Documented how misroute events feed back into orchestrator improvement.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "orch10-s1", content: "Apologize & redirect is the safest bet. If Bryte got it wrong, the user deserves a quick 'sorry' before the correct answer.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch10-s1", content: "Silent redirect is fine for simple misroutes. Over-apologizing makes the system feel fragile.", authorName: "Alex", color: "yellow" },
    { sectionId: "orch10-s2", content: "Offer choices every time. A second wrong guess after a correction would be really frustrating.", authorName: "Sam", color: "green" },
    { sectionId: "orch10-s3", content: "After 2 misroutes, just offer the human. Three strikes is too many — the user is already annoyed.", authorName: "Morgan", color: "pink" },
  ],
};

const orchestratorSessionBoundariesTopic: TopicConfig = {
  id: "orchestrator-session-boundaries",
  title: "8. Session Boundaries & Timeouts",
  subtitle: "How the orchestrator manages idle sessions and context resumption",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "a1f2b3c4-d5e6-7890-abcd-100000000002",
  overview:
    "When a user goes idle mid-conversation, the orchestrator needs a strategy for what happens next. This discussion focuses on the UX of returning after idle time — does Bryte proactively offer to resume, start fresh, or adapt based on what the user was doing? This complements the Data Retention topic (which covers what data gets cleared) by addressing how the orchestrator behaves during these transitions.",
  talkingPoints: [
    { id: "orch11-tp-1", number: 1, text: "When a user returns after being idle (e.g., 30+ minutes), should Bryte proactively offer to resume the previous topic or start fresh and wait for the user to bring it up?" },
    { id: "orch11-tp-2", number: 2, text: "Should the orchestrator treat a timeout differently depending on what the user was doing — e.g., mid-form vs. casual Q&A?" },
    { id: "orch11-tp-3", number: 3, text: "How should Bryte communicate that a session has expired and context has been cleared?" },
  ],
  scenarios: [
    {
      id: "orch11-s1",
      title: "Returning After 45 Minutes",
      activityTitle: "Resuming a Previous Topic After Idle Time",
      context: "An employee was asking about their PTO balance and available dates. They stepped away for 45 minutes (a meeting) and have now returned to the chat.",
      dialogue: [
        { speaker: "context", text: "45 minutes ago, the user was mid-discussion about PTO — they had asked about their balance (80 hours) and were about to pick dates for a vacation request." },
        { speaker: "user", text: "Hey, I'm back." },
      ],
      relatedTalkingPointId: "orch11-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch11-s1-o1", label: "Proactive Resume", phase: "Phase 1", description: "Welcome back! We were looking at your PTO — you have 80 hours available and were about to pick dates for your vacation request. Want to continue?", clarification: "Immediately helpful — the user doesn't have to remember where they left off. But assumes they want to continue the same topic." },
        { id: "orch11-s1-o2", label: "Fresh Greeting", phase: "Phase 1", description: "Welcome back! How can I help you?", clarification: "No assumptions — the user drives the conversation. Clean but the user has to re-explain if they want to continue." },
        { id: "orch11-s1-o3", label: "Subtle Reminder", phase: "Goal", description: "Welcome back! Just a heads up — we were discussing your PTO earlier. Feel free to pick up where we left off or ask about something new.", clarification: "Mentions the prior topic without assuming. Gives the user a choice without forcing either direction." },
      ],
    },
    {
      id: "orch11-s2",
      title: "Timeout During a Form",
      activityTitle: "Idle Timeout During a Transactional Task",
      context: "An employee was mid-way through updating their direct deposit information — they'd already entered their bank name and routing number but hadn't submitted. They went idle for 40 minutes.",
      dialogue: [
        { speaker: "context", text: "40 minutes ago, the user was updating direct deposit. They'd entered: Bank = 'First National', Routing = '021000021'. Account number was the next step. The form hasn't been submitted." },
        { speaker: "user", text: "Sorry, got pulled into something. Where was I?" },
      ],
      relatedTalkingPointId: "orch11-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch11-s2-o1", label: "Preserve Form & Resume", phase: "Phase 1", description: "No problem! You were updating your direct deposit. I have your bank (First National) and routing number saved. We just need your account number to finish up. Ready to continue?", clarification: "Seamless — the user doesn't lose progress. But holding partially entered financial data for 40 minutes may have security implications." },
        { id: "orch11-s2-o2", label: "Clear Form & Notify", phase: "Phase 1", description: "Welcome back! For security, I cleared the direct deposit form since you were away for a while. We'll need to start that over — but it's quick. Want to begin?", clarification: "Prioritizes security by clearing sensitive data. The user has to re-enter info but understands why." },
        { id: "orch11-s2-o3", label: "Ask User's Preference", phase: "Goal", description: "Welcome back! You were updating your direct deposit. I still have your progress saved — would you like to continue where you left off, or start fresh for security?", clarification: "Gives the user agency over the tradeoff between convenience and security. More complex but most respectful of user preferences." },
      ],
    },
    {
      id: "orch11-s3",
      title: "Session Expired Overnight",
      activityTitle: "Returning After Full Session Expiration",
      context: "An employee was researching benefits options yesterday — comparing dental plans and asking about FSA limits. They return the next morning and the session has fully expired.",
      dialogue: [
        { speaker: "context", text: "Yesterday, the user spent 20 minutes comparing dental plans (PPO vs. HMO) and asked about FSA contribution limits. The session expired overnight." },
        { speaker: "user", text: "Hi, I was looking at dental plans yesterday." },
      ],
      relatedTalkingPointId: "orch11-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch11-s3-o1", label: "Explain What Was Lost", phase: "Phase 1", description: "Hi! I don't have the details from yesterday's conversation since sessions reset overnight. But I'm happy to help you compare dental plans again — would you like to start with PPO vs. HMO?", clarification: "Transparent about the limitation. The user understands why Bryte doesn't remember, and gets guided back to the topic." },
        { id: "orch11-s3-o2", label: "Clean Slate", phase: "Phase 1", description: "Hi! I'd be happy to help with dental plans. What would you like to know?", clarification: "No mention of the expired session — just responds to the current request. Simple but the user might wonder why Bryte doesn't remember yesterday." },
        { id: "orch11-s3-o3", label: "Offer Summary of Yesterday", phase: "Goal", description: "Welcome back! I can see you were comparing dental plans yesterday. Here's a quick summary: you were looking at PPO vs. HMO and asked about FSA limits ($3,050 for 2024). Want to pick up from there?", clarification: "Full continuity across sessions. Requires cross-session memory and raises data retention questions, but provides the best user experience." },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: ["Remember context within a session", "Smooth transitions between topics", "Privacy compliance", "Correct system routing"],
  checklistItems: [
    { label: "Defined the default resumption behavior when a user returns after idle time (proactive resume, fresh start, or subtle reminder).", orderIndex: 0 },
    { label: "Agreed on whether timeout behavior differs by task type (form vs. Q&A).", orderIndex: 1 },
    { label: "Defined how Bryte communicates session expiration (transparent, silent, or contextual).", orderIndex: 2 },
    { label: "Documented the relationship between session boundary UX and data retention policies.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "orch11-s1", content: "Proactive resume is the right call. Nobody wants to re-explain what they were doing 45 minutes ago.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch11-s1", content: "Subtle reminder is better. Don't assume — maybe they came back with a totally different question.", authorName: "Alex", color: "yellow" },
    { sectionId: "orch11-s2", content: "For financial data like direct deposit, always clear the form. Security over convenience.", authorName: "Sam", color: "green" },
    { sectionId: "orch11-s3", content: "Explain what was lost. Users deserve to know why Bryte doesn't remember. Transparency builds trust.", authorName: "Morgan", color: "pink" },
  ],
};

const orchestratorAgentIdentityTopic: TopicConfig = {
  id: "orchestrator-agent-identity",
  title: "9. Agent Identity Transparency",
  subtitle: "Whether users should perceive Bryte as one unified persona or notice differences across domains",
  category: "Orchestrator",
  team: "Design & Product",
  linkedDecisionId: "a1f2b3c4-d5e6-7890-abcd-100000000003",
  overview:
    "Bryte is powered by multiple specialized agents behind the scenes, but the user sees one chatbot. The team needs to decide whether Bryte should always feel like a single, consistent persona — or whether different domains should have subtly different voices. This also covers whether users should ever know that a 'switch' happened, and how to handle capability differences between agents without revealing the multi-agent architecture.",
  talkingPoints: [
    { id: "orch12-tp-1", number: 1, text: "Should Bryte feel like one unified persona regardless of which agent is handling the request, or should different domains have subtly different 'voices' (e.g., warmer for Benefits, more precise for Payroll)?" },
    { id: "orch12-tp-2", number: 2, text: "Should the user ever be told that their request is being handled by a different 'system' or 'specialist,' or should all agent switches be invisible?" },
    { id: "orch12-tp-3", number: 3, text: "If different agents have different capabilities (e.g., one can submit forms, another is read-only), how should Bryte communicate those differences without revealing the multi-agent architecture?" },
  ],
  scenarios: [
    {
      id: "orch12-s1",
      title: "Benefits to Payroll Tone Shift",
      activityTitle: "Unified Persona vs. Domain-Specific Voice",
      context: "An employee just finished a warm, empathetic conversation about bereavement leave (Benefits agent). They immediately follow up with a question about their paycheck (Payroll agent). The tone shifts noticeably between the two responses.",
      dialogue: [
        { speaker: "user", text: "I need to take bereavement leave. My father passed away." },
        { speaker: "bryte", text: "I'm so sorry for your loss. Take all the time you need. You're eligible for up to 5 days of paid bereavement leave. I can help you set that up whenever you're ready." },
        { speaker: "user", text: "Thanks. Also, when is my next paycheck?" },
      ],
      relatedTalkingPointId: "orch12-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch12-s1-o1", label: "Unified Tone Always", phase: "Phase 1", description: "Your next paycheck is scheduled for January 31st. And again, I'm sorry about your loss — don't hesitate to reach out if you need anything else during this time.", clarification: "Maintains the warm tone from the bereavement conversation even for a factual payroll question. Consistent persona, but might feel like Bryte is over-personalizing a simple question." },
        { id: "orch12-s1-o2", label: "Subtle Domain Adaptation", phase: "Goal", description: "Your next paycheck is scheduled for January 31st. Is there anything else I can help with?", clarification: "Shifts to a more neutral, factual tone for the payroll answer. The transition is subtle — no dramatic personality change, just appropriate tone for the topic." },
        { id: "orch12-s1-o3", label: "Distinct Domain Personalities", phase: "Goal", description: "Switching to payroll details — your next paycheck is January 31st. Net pay is projected at $2,847.50 based on your current deductions. Need a breakdown?", clarification: "Noticeably different voice — more structured and data-forward for payroll. Efficient but the user might feel like they're talking to a different entity." },
      ],
    },
    {
      id: "orch12-s2",
      title: "Should the User Know?",
      activityTitle: "Revealing vs. Hiding Agent Switches",
      context: "An employee asks about their dental coverage (Benefits agent), then asks about their timesheet corrections (Timesheet agent). Behind the scenes, a completely different agent is handling the second question.",
      dialogue: [
        { speaker: "user", text: "Does my dental plan cover orthodontics?" },
        { speaker: "bryte", text: "Yes, your dental PPO covers orthodontics at 50% up to a $2,000 lifetime max. Would you like details on finding an in-network provider?" },
        { speaker: "user", text: "No thanks. Hey, can you fix my timesheet from last Tuesday? I forgot to clock out." },
      ],
      relatedTalkingPointId: "orch12-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch12-s2-o1", label: "Invisible Switch", phase: "Phase 1", description: "Sure! I can see your timesheet from last Tuesday. It shows you clocked in at 8:00 AM but no clock-out. What time did you leave?", clarification: "The user never knows a different agent is handling this. Feels seamless and conversational. But if the quality of the answer differs, the user won't understand why." },
        { id: "orch12-s2-o2", label: "Subtle Acknowledgment", phase: "Phase 1", description: "Let me pull up your timesheet — I see last Tuesday has you clocked in at 8:00 AM with no clock-out. What time did you leave?", clarification: "'Let me pull up' subtly signals a context switch without mentioning agents or systems. Natural and doesn't break immersion." },
        { id: "orch12-s2-o3", label: "Explicit Specialist Framing", phase: "Goal", description: "Sure — let me connect you to our timesheet support. I can see your timesheet from last Tuesday shows a clock-in at 8:00 AM with no clock-out. What time did you leave?", clarification: "Transparent about the switch. Builds trust if the user values knowing, but 'connecting to timesheet support' sounds like a call center and breaks the personal assistant feel." },
      ],
    },
    {
      id: "orch12-s3",
      title: "Read-Only Agent Limitation",
      activityTitle: "Communicating Capability Differences Across Agents",
      context: "An employee asks Bryte to update their home address. The current agent (Employee Profile Lookup) can only read data, not write it. A different agent (Employee Profile Update) handles changes. The user doesn't know these are separate systems.",
      dialogue: [
        { speaker: "user", text: "I just moved. Can you update my home address?" },
        { speaker: "context", text: "The current agent can look up employee data but can't make changes. A different agent handles profile updates." },
      ],
      relatedTalkingPointId: "orch12-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "orch12-s3-o1", label: "Seamless Handoff", phase: "Goal", description: "Of course! What's your new address? I'll get that updated for you right away.", clarification: "The orchestrator silently switches to the update agent. The user experiences zero friction. Requires tight orchestrator coordination to feel seamless." },
        { id: "orch12-s3-o2", label: "Explain Limitation", phase: "Phase 1", description: "I can look up your current address, but to make changes I'll need to walk you through our address update process. Ready to get started?", clarification: "Honest about the limitation without revealing multi-agent architecture. 'Update process' frames it as a workflow, not a system boundary." },
        { id: "orch12-s3-o3", label: "Let Me Connect You", phase: "Phase 1", description: "I can help with that! Let me pull up the address update form for you. What's your new street address?", clarification: "'Pull up the form' signals a shift in capability without mentioning different agents. Feels natural — like a human assistant switching tools." },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: ["Smooth transitions between topics", "Correct system routing", "Single-focus responses", "Consistent persona across domains"],
  checklistItems: [
    { label: "Decided whether Bryte uses a unified persona or domain-adapted tone.", orderIndex: 0 },
    { label: "Defined the policy on revealing vs. hiding agent switches from users.", orderIndex: 1 },
    { label: "Agreed on how capability differences are communicated without exposing multi-agent architecture.", orderIndex: 2 },
    { label: "Documented tone guidelines that apply across all agents for Phase 1.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "orch12-s1", content: "Unified tone always. If Bryte suddenly sounds different after a topic switch, users will think something is broken.", authorName: "Jordan", color: "blue" },
    { sectionId: "orch12-s1", content: "Subtle adaptation is fine. You wouldn't talk to someone about bereavement the same way you talk about payroll. That's not inconsistency — it's empathy.", authorName: "Sam", color: "green" },
    { sectionId: "orch12-s2", content: "Invisible switch is the way to go. The user doesn't care about our architecture — they just want answers.", authorName: "Alex", color: "yellow" },
    { sectionId: "orch12-s3", content: "'Pull up the form' is perfect framing. It signals a shift without sounding like a call center.", authorName: "Morgan", color: "pink" },
  ],
};

const conversationFlowTopic: TopicConfig = {
  id: "conversation-flow",
  title: "Topic Transition Behavior",
  subtitle: "How Bryte handles switching between topics",
  category: "Conversation Flow",
  team: "Design & Product",
  linkedDecisionId: "c8b2e3f4-5a67-8901-bcde-f01234567890",
  overview:
    "Defining how Bryte transitions between different topics is crucial for a smooth and natural employee experience. The team needs to decide on a default approach and specific rules for when more explicit transitions are needed.",
  talkingPoints: [
    { id: "cf-tp-1", number: 1, text: "What will be Bryte's default topic transition behavior for simple, informational queries (e.g., silently switch, brief acknowledgment)?" },
    { id: "cf-tp-1b", number: 2, text: "Should Bryte ever ask permission to switch topics when the employee has already clearly moved on?" },
    { id: "cf-tp-2", number: 3, text: "Identify specific scenarios where Bryte absolutely must explicitly ask if the previous topic is resolved before moving on." },
    { id: "cf-tp-3", number: 4, text: "When a user interrupts an important transactional task (like updating direct deposit) to ask about something else, how should Bryte respond?" },
  ],
  scenarios: [
    {
      id: "cf-s1",
      title: "Basic Informational Shift",
      activityTitle: "Basic Informational Shift",
      context: "User asks about PTO balance, then switches to working from home policy.",
      dialogue: [
        { speaker: "user", text: "What's my PTO balance?" },
        { speaker: "bryte", text: "Your current PTO balance is 80 hours." },
        { speaker: "user", text: "Okay, what's our policy on working from home?" },
      ],
      relatedTalkingPointId: "cf-tp-1",
      options: [
        { id: "cf-s1-o1", label: "Silent Switch", phase: "Phase 1", description: "Our working from home policy allows employees to...", clarification: "No acknowledgment of the topic change." },
        { id: "cf-s1-o2", label: "Brief Acknowledge", phase: "Phase 1", description: "Got it. Now, about our working from home policy...", clarification: "A small bridge phrase before the new topic." },
      ],
      responsibility: ["Product", "Design"],
    },
    {
      id: "cf-s2",
      title: "Transactional Task Interruption",
      activityTitle: "Transactional Task Interruption",
      context: "User is updating direct deposit details, then asks about dental plan.",
      dialogue: [
        { speaker: "user", text: "I need to update my direct deposit details." },
        { speaker: "bryte", text: "Okay, I can help with that. Please confirm your new bank name and account number." },
        { speaker: "user", text: "Also, what's covered under our dental plan?" },
      ],
      relatedTalkingPointId: "cf-tp-3",
      options: [
        { id: "cf-s2-o1", label: "Confirm then Switch", phase: "Phase 1", description: "Let's get your direct deposit updated first. Once that's confirmed, we can look at the dental insurance coverage.", clarification: "Keeps the user focused on the critical task first, reducing the risk of losing unsaved data. Simpler to build — no need to juggle two topics at once." },
        { id: "cf-s2-o2", label: "Explicit Resolution", phase: "Goal", description: "Before we dive into dental insurance, should we fully complete this important direct deposit update, or is there a specific dental question I can answer quickly now?", clarification: "Gives the user control over how to proceed rather than deciding for them. More flexible, but requires Bryte to manage two open threads at once." },
      ],
      responsibility: ["Product", "Design"],
    },
  ],
  referenceDisplays: [
    {
      id: "cf-ref-1",
      title: "Which Agents Need Explicit Topic Resolution?",
      activityTitle: "Agents That May Need Explicit Confirmation",
      description: "Not all topic switches need explicit confirmation. Review the agents below and identify which ones handle tasks important enough that Bryte should explicitly ask if the previous topic is resolved before switching. For example, if a user is mid-way through updating direct deposit with the RTS AI Agent and asks about holidays, should Bryte confirm the direct deposit update is done before switching?",
      tags: [
        "I-9 Agent",
        "RdyCourseAssistant",
        "Holiday Agent",
        "Leave Agent",
        "RdyWFMTimeSheetChangeRequestAgent",
        "Schedule Agent",
        "Time Off Calendar Agent+Time Off Request Agent",
        "RdyMyPayInfo",
        "RdyEmployeeSetupDirectDeposit",
        "Integrations Agent",
        "Timesheet Agent",
        "Clock Agent",
        "Accruals Agent",
      ],
      relatedTalkingPointId: "cf-tp-2",
      responsibility: ["Product", "Design"],
    },
  ],
  agreeDisagreeStatements: [
    { id: "cf-ad-1", activityTitle: "Never Ask Permission to Switch Topics?", statement: "Bryte should never ask permission to switch topics when the employee has already clearly moved on.", context: "Consider whether explicit confirmation adds value or slows down the conversation.", relatedTalkingPointId: "cf-tp-1b", responsibility: ["Product", "Design"], dialogue: [
      { speaker: "user", text: "What's my PTO balance?" },
      { speaker: "bryte", text: "Your current PTO balance is 80 hours." },
      { speaker: "user", text: "Okay, what's our policy on working from home?" },
      { speaker: "bryte", text: "Is there anything else about PTO I can clarify, or shall we move on?" },
    ] },
  ],
  relatedCriteria: ["Smooth transitions between topics", "Address query first, then clarify", "Single-focus responses", "Remember context within a session", "Answer acknowledgment in multi-turn collection"],
  checklistItems: [
    { label: "Agree on a default topic transition style for low-stakes, informational queries.", orderIndex: 0 },
    { label: "Define triggers for explicit resolution confirmation (e.g., before write actions, during multi-step forms).", orderIndex: 1 },
    { label: "Outline how 'context bridges' will be implemented at Goal state.", orderIndex: 2 },
    { label: "Establish a strategy for handling user-initiated topic shifts mid-process.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "cf-s1", content: "I think a brief acknowledgment like 'Got it' works best for simple queries. Silent switching feels too robotic.", authorName: "Sarah", color: "yellow" },
    { sectionId: "cf-s1", content: "We should test both approaches with users. Maybe A/B test silent vs brief acknowledge?", authorName: "Mike", color: "blue" },
    { sectionId: "cf-s2", content: "We MUST confirm before switching away from any write action. Too risky to lose data mid-process.", authorName: "Morgan", color: "pink" },
    { sectionId: "cf-ad-1", content: "Agree. If the user clearly moved on, asking 'are you done?' feels patronizing.", authorName: "Alex", color: "blue" },
  ],
};

const toneVoiceTopic: TopicConfig = {
  id: "tone-voice",
  title: "Tone Calibration by Context",
  subtitle: "How Bryte adjusts its tone based on the situation",
  category: "Tone & Voice",
  team: "Content & Design",
  overview:
    "Bryte's tone should feel consistent yet adaptable. The team needs to decide how much the tone shifts based on the nature of the request, the sensitivity of the topic, and the user's emotional state.",
  talkingPoints: [
    { id: "tv-tp-1", number: 1, text: "Should Bryte maintain a single, consistent tone across all interactions, or adapt its warmth and formality based on context?" },
    { id: "tv-tp-2", number: 2, text: "How should Bryte handle sensitive topics (e.g., termination, harassment reporting) differently from routine queries?" },
    { id: "tv-tp-3", number: 3, text: "What is the right level of personality for Bryte? Should it use humor, casual language, or stay strictly professional?" },
  ],
  scenarios: [
    {
      id: "tv-s1",
      title: "Casual PTO Query vs. Sensitive Leave",
      context: "Compare how Bryte responds to a vacation PTO request vs. bereavement leave.",
      dialogue: [
        { speaker: "user", text: "I need to take some time off. My father passed away." },
      ],
      relatedTalkingPointId: "tv-tp-2",
      options: [
        { id: "tv-s1-o1", label: "Standard Professional", phase: "Phase 1", description: "I'm sorry for your loss. I can help you with bereavement leave. Our policy provides up to 5 days of paid leave. Would you like me to start the request?", clarification: "Gets straight to the practical answer. Professional and respectful, but doesn't go beyond the immediate request. Easier to implement consistently across all sensitive topics." },
        { id: "tv-s1-o2", label: "Empathetic & Supportive", phase: "Goal", description: "I'm truly sorry for your loss. Please take the time you need. Our bereavement policy provides up to 5 days of paid leave, and I can also connect you with our Employee Assistance Program if that would be helpful.", clarification: "Goes further by proactively offering additional support (EAP). Feels more human and caring, but requires Bryte to recognize sensitive contexts and adjust tone accordingly." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "tv-ad-1", statement: "Bryte should never use humor or casual expressions, even for lighthearted requests. Professional consistency is more important than personality.", context: "Consider whether a consistently formal tone feels robotic vs. a touch of warmth that makes the interaction feel more natural.", relatedTalkingPointId: "tv-tp-3" },
  ],
  relatedCriteria: ["Appropriate tone for context", "Professional yet approachable", "Sensitivity awareness", "Consistent brand voice"],
  checklistItems: [
    { label: "Define a tone spectrum (e.g., warm-professional to formal-serious) and map topics to appropriate tone levels.", orderIndex: 0 },
    { label: "Create guidelines for handling sensitive topics with appropriate empathy.", orderIndex: 1 },
    { label: "Agree on acceptable personality elements (greetings, casual language, expressions).", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "tv-s1", content: "Empathetic & Supportive is the right call for bereavement. Standard professional feels cold for this situation.", authorName: "Jordan", color: "pink" },
    { sectionId: "tv-s1", content: "Both responses are fine. The key difference is offering EAP resources proactively.", authorName: "Taylor", color: "green" },
    { sectionId: "tv-ad-1", content: "A little warmth goes a long way. Strictly professional tone feels robotic for an HR assistant.", authorName: "Sam", color: "purple" },
  ],
};

const empathyCueDetectionTopic: TopicConfig = {
  id: "empathy-cue-detection",
  title: "1. Emotional Cue Detection",
  subtitle: "How Bryte detects frustration, urgency, and negative emotions from text",
  category: "Empathy",
  team: "Design & Product",
  linkedDecisionId: "29d149ae-e19f-4d22-b91f-493b7ad593e9",
  overview:
    "This discussion focuses on how Bryte recognizes that something emotional is happening — what signals it looks for, whether it relies on explicit keywords or also picks up on subtle patterns like repetition and short replies, and how it classifies different types of emotional signals.",
  talkingPoints: [
    { id: "emp-tp-1", number: 1, text: "How should Bryte detect emotional cues from text (e.g., frustration, urgency, sadness) and what signals matter most?" },
  ],
  scenarios: [
    {
      id: "emp-s4",
      title: "Subtle Frustration Without Explicit Keywords",
      activityTitle: "How Should Bryte Handle Polite but Frustrated Users?",
      context: "An employee has asked the same question three different ways. They haven't used any frustration keywords, but their tone and repetition suggest growing impatience.",
      dialogue: [
        { speaker: "user", text: "How do I update my tax withholding?" },
        { speaker: "bryte", text: "You can update your W-4 through the HR portal." },
        { speaker: "user", text: "I already tried that. Where exactly in the portal?" },
        { speaker: "bryte", text: "Navigate to Payroll > Tax Withholdings and you'll find the W-4 form." },
        { speaker: "user", text: "That page just shows my current withholding. I need to CHANGE it. How do I actually change it?" },
      ],
      relatedTalkingPointId: "emp-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "emp-s4-o1",
          label: "Wait for Explicit Signal",
          phase: "Phase 1",
          description: "Bryte doesn't recognize the frustration because no keywords were used. It continues answering normally.",
          clarification: "Simpler to build — only reacts to clear signals. But the user is clearly struggling and Bryte isn't picking up on it.",
          exampleDialogue: [
            { speaker: "bryte", text: "To change your withholding, click the 'Edit' button on the Tax Withholdings page." },
          ],
        },
        {
          id: "emp-s4-o2",
          label: "Detect Repetition Pattern",
          phase: "Phase 1",
          description: "Bryte notices the user has asked the same question multiple times and adjusts — acknowledging the difficulty and providing a more detailed, step-by-step answer.",
          clarification: "Requires tracking question patterns within a session. More complex to build but catches frustration before it escalates.",
          exampleDialogue: [
            { speaker: "bryte", text: "I can see we're going in circles on this — let me give you the exact steps. Go to HR Portal > Payroll > Tax Withholdings > click the blue 'Edit W-4' button in the top right. That will open the form to make changes." },
          ],
        },
        {
          id: "emp-s4-o3",
          label: "Acknowledge & Elevate",
          phase: "Goal",
          description: "Bryte recognizes the repeated attempts, apologizes for the confusion, and offers a more detailed walkthrough or a human agent.",
          clarification: "Most empathetic approach. Requires sophisticated pattern detection and the ability to switch response strategy mid-conversation.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry I haven't been clear enough — let me walk you through this step by step, or I can connect you with someone who can help directly. What would you prefer?" },
          ],
        },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "emp-ad-2",
      activityTitle: "Is Keyword Detection Enough for Phase 1?",
      statement: "In Phase 1, Bryte only needs to detect obvious frustration keywords like 'frustrated,' 'angry,' or 'upset' — detecting subtle cues like repeated questions or short replies can wait for Goal state.",
      context: "Basic keyword detection is simpler to build but misses users who express frustration indirectly. Subtle cue detection is more accurate but significantly more complex to implement.",
      relatedTalkingPointId: "emp-tp-1",
      responsibility: ["Engineering", "Design"],
      dialogue: [
        { speaker: "user", text: "I already told you my employee ID." },
        { speaker: "user", text: "Fine." },
        { speaker: "user", text: "Whatever, just show me my PTO." },
      ],
    },
  ],
  referenceDisplays: [],
  scenarioMatchings: [
    {
      id: "emp-sm-2",
      title: "Classify Emotional Signals",
      activityTitle: "Sort: What Type of Emotional Signal Is This?",
      instruction: "For each user behavior or message pattern, decide what type of emotional signal it represents. This helps define what Bryte should detect and how it should respond.",
      relatedTalkingPointId: "emp-tp-1",
      responsibility: ["Design", "Engineering"],
      buckets: [
        {
          id: "emp-sm-2-b1",
          label: "Explicit Frustration",
          color: "rose",
          description: "Clear, direct expressions of negative emotion using obvious keywords or punctuation.",
          examples: ["'I'm so frustrated!'", "'This is ridiculous!'"],
        },
        {
          id: "emp-sm-2-b2",
          label: "Subtle Frustration",
          color: "amber",
          description: "Indirect signals of frustration — no keywords, but the pattern suggests growing impatience.",
          examples: ["Repeated questions, short replies like 'Fine'"],
        },
        {
          id: "emp-sm-2-b3",
          label: "Urgency / Time Pressure",
          color: "sky",
          description: "The user is stressed about a deadline or time-sensitive issue, not necessarily frustrated with Bryte.",
          examples: ["'I need this done TODAY'", "'My deadline is tomorrow'"],
        },
        {
          id: "emp-sm-2-b4",
          label: "Neutral / No Signal",
          color: "emerald",
          description: "No emotional signal detected — standard informational request.",
          examples: ["'What's my PTO balance?'"],
        },
      ],
      cards: [
        { id: "emp-sm-2-c1", userQuote: "I already told you my employee ID. Why are you asking again?", contextLabel: "Repetition", riskLevel: "medium" },
        { id: "emp-sm-2-c2", userQuote: "This is the WORST experience I've ever had!!!", contextLabel: "Explicit anger", riskLevel: "high" },
        { id: "emp-sm-2-c3", userQuote: "Fine.", contextLabel: "Short reply", riskLevel: "medium" },
        { id: "emp-sm-2-c4", userQuote: "I need my timesheet corrected before payroll closes at 5 PM.", contextLabel: "Time pressure", riskLevel: "medium" },
        { id: "emp-sm-2-c5", userQuote: "How do I enroll in the dental plan?", contextLabel: "Benefits", riskLevel: "low" },
        { id: "emp-sm-2-c6", userQuote: "Whatever. Just show me my pay stub.", contextLabel: "Dismissive", riskLevel: "medium" },
        { id: "emp-sm-2-c7", userQuote: "Can you PLEASE just give me a straight answer?", contextLabel: "Escalation", riskLevel: "high" },
        { id: "emp-sm-2-c8", userQuote: "I've been trying to fix this for three days and nothing works.", contextLabel: "Repeated failure", riskLevel: "high" },
        { id: "emp-sm-2-c9", userQuote: "My manager said I need this done by end of day or I'll miss the deadline.", contextLabel: "External pressure", riskLevel: "medium" },
        { id: "emp-sm-2-c10", userQuote: "k", contextLabel: "Minimal reply", riskLevel: "low" },
        { id: "emp-sm-2-c11", userQuote: "I NEED SOMEONE TO FIX MY DIRECT DEPOSIT RIGHT NOW", contextLabel: "All caps", riskLevel: "high" },
      ],
      feedbackPrompt: "Were there signals that could fit multiple categories? What additional context would help Bryte classify them correctly?",
      debriefPrompts: [
        { id: "emp-sm-2-dp1", prompt: "An explicit frustration signal is when ___.", placeholder: "e.g., the user uses negative emotion words or excessive punctuation" },
        { id: "emp-sm-2-dp2", prompt: "A subtle frustration signal is when ___.", placeholder: "e.g., the user's replies get shorter, or they rephrase the same question" },
      ],
    },
  ],
  relatedCriteria: ["Emotional cue detection"],
  checklistItems: [
    { label: "Define emotional signal categories (frustration, urgency, sadness, anger) and their detection heuristics for Phase 1.", orderIndex: 0 },
    { label: "Decide whether Phase 1 uses keyword-only detection or includes subtle cue detection.", orderIndex: 1 },
  ],
  sampleStickers: [
    { sectionId: "emp-s4", content: "Repetition is one of the clearest frustration signals. If someone asks the same thing 3 times, something is wrong.", authorName: "Jordan", color: "pink" },
    { sectionId: "emp-s4", content: "Keyword-only detection misses at least half of frustrated users. We need repetition tracking from day one.", authorName: "Sam", color: "purple" },
    { sectionId: "emp-ad-2", content: "Keyword detection is a good start for Phase 1. We can always add subtle cue detection later.", authorName: "Morgan", color: "yellow" },
    { sectionId: "emp-ad-2", content: "Disagree — 'Fine' and 'Whatever' are super common frustration signals. We'd miss a lot.", authorName: "Alex", color: "blue" },
    { sectionId: "emp-sm-2", content: "The 'Fine' and 'k' responses are tricky — could be frustration or just how someone texts. Context matters.", authorName: "Alex", color: "blue" },
    { sectionId: "emp-sm-2", content: "Three-day failure plus escalating language is a no-brainer — that's explicit frustration even without keywords.", authorName: "Jordan", color: "pink" },
  ],
};

const empathyAcknowledgmentTopic: TopicConfig = {
  id: "empathy-acknowledgment",
  title: "2. Empathy Calibration & Acknowledgment",
  subtitle: "When and how Bryte should acknowledge emotions vs. solve the problem quickly",
  category: "Empathy",
  team: "Design & Product",
  linkedDecisionId: "4c881cfd-f808-4521-b5a1-074091bf8c1d",
  overview:
    "Once Bryte detects that something emotional is happening, what should it do? This discussion focuses on whether Bryte should always acknowledge the emotion before solving the problem, whether it should ever name the emotion it detects, and how its response should differ between frustration and urgency.",
  talkingPoints: [
    { id: "emp-tp-2", number: 1, text: "When Bryte detects frustration or handles a sensitive topic, should it acknowledge the emotion first or focus on solving the problem quickly — even when the user signals they just want an answer?" },
    { id: "emp-tp-6", number: 2, text: "Should Bryte ever verify what it thinks the user is feeling (e.g., 'It sounds like you're frustrated — is that right?'), or should it just assume and respond accordingly?" },
    { id: "emp-tp-7", number: 3, text: "How should Bryte's response differ between frustration (directed at the system) and urgency (driven by a deadline or external pressure)?" },
  ],
  scenarios: [
    {
      id: "emp-s1",
      title: "Frustrated User After Multiple Attempts",
      activityTitle: "How Should Bryte Respond to Repeated Frustration?",
      context: "An employee has been trying to resolve a benefits enrollment issue for the third time. Previous attempts failed due to system errors, and the user is clearly frustrated.",
      dialogue: [
        { speaker: "context", text: "The user has contacted Bryte twice before about the same benefits enrollment error. Both times the issue was not resolved." },
        { speaker: "user", text: "This is the third time I've tried to fix my benefits enrollment and nothing is working! I'm so frustrated!" },
      ],
      relatedTalkingPointId: "emp-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "emp-s1-o1",
          label: "Acknowledge & Solve",
          phase: "Phase 1",
          description: "Bryte briefly acknowledges the frustration with a standard empathetic phrase, then immediately focuses on resolving the issue.",
          clarification: "Faster path to resolution. Keeps the conversation moving. But if the bot fails again, there's no alternative offered — the user may feel unheard.",
          exampleDialogue: [
            { speaker: "bryte", text: "I understand this is frustrating. Let me look into your benefits enrollment right away and see what's going wrong." },
          ],
        },
        {
          id: "emp-s1-o2",
          label: "Empathize & Offer Choice",
          phase: "Phase 1",
          description: "Bryte acknowledges the frustration more deeply and gives the user a choice: try again with the bot or connect to a human specialist.",
          clarification: "Gives the user control after repeated failures. More empathetic, but adds an extra step to the conversation. Requires the bot to track that this is a repeat issue.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry you've had to deal with this multiple times — that's not the experience you should be having. I'd like to try to fix this for you now. Or if you'd prefer, I can connect you with a benefits specialist who can walk you through it directly. What would you prefer?" },
          ],
        },
      ],
    },
    {
      id: "stl-s4",
      title: "Quick Answer vs. Empathetic Preamble",
      activityTitle: "When Urgency Overrides Empathy",
      context: "An employee with a payroll error just wants the contact information. They're frustrated but clearly signaling they want speed, not comfort.",
      dialogue: [
        { speaker: "user", text: "My paycheck is wrong AGAIN. Just tell me who to call." },
      ],
      relatedTalkingPointId: "emp-tp-2",
      responsibility: ["Design", "Content"],
      options: [
        {
          id: "stl-s4-o1",
          label: "Empathy First, Then Answer",
          phase: "Phase 1",
          description: "Bryte acknowledges the frustration before providing the contact information, even though the user asked for a direct answer.",
          clarification: "Shows Bryte cares. But 'Just tell me who to call' is a clear signal — adding empathy first could feel like the bot isn't listening.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry you're dealing with this again — that's really frustrating. You can reach the Payroll team at payroll@company.com or call ext. 4500." },
          ],
        },
        {
          id: "stl-s4-o2",
          label: "Answer First, Then Empathy",
          phase: "Phase 1",
          description: "Bryte gives the answer immediately, then adds a brief empathetic note at the end.",
          clarification: "Respects the user's urgency by leading with what they asked for. The empathetic note still shows care without slowing them down.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can reach the Payroll team at payroll@company.com or call ext. 4500. I'm sorry this keeps happening — they should be able to sort it out for you." },
          ],
        },
        {
          id: "stl-s4-o3",
          label: "Just Answer — Skip Empathy",
          phase: "Phase 1",
          description: "Bryte gives the answer with no emotional language. When someone says 'just tell me,' they mean it.",
          clarification: "Fastest and most respectful of the user's explicit preference. But risks feeling cold if the user was hoping for some acknowledgment.",
          exampleDialogue: [
            { speaker: "bryte", text: "Payroll team: payroll@company.com or ext. 4500." },
          ],
        },
      ],
    },
    {
      id: "emp-s5",
      title: "Urgency vs. Frustration Signals",
      activityTitle: "Frustration or Time Pressure — Does It Matter?",
      context: "Two employees send messages with similar emotional intensity but very different underlying needs. Compare how Bryte should respond.",
      dialogue: [
        { speaker: "context", text: "Employee A is frustrated because Bryte gave wrong information last time. Employee B is stressed because their payroll issue must be fixed before end of day." },
        { speaker: "user", text: "Employee A: 'Last time you told me the wrong thing about my FSA. I don't trust this anymore.'" },
        { speaker: "user", text: "Employee B: 'I need my direct deposit fixed TODAY or I won't get paid. Please hurry!'" },
      ],
      relatedTalkingPointId: "emp-tp-7",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "emp-s5-o1",
          label: "Same Response for Both",
          phase: "Phase 1",
          description: "Bryte uses the same empathetic acknowledgment for both frustration and urgency — a standard 'I understand' followed by problem-solving.",
          clarification: "Simpler to build — one empathetic response template handles all negative emotions. But a frustrated user needs trust-rebuilding while an urgent user needs speed.",
        },
        {
          id: "emp-s5-o2",
          label: "Calibrate by Emotion Type",
          phase: "Goal",
          description: "Bryte distinguishes frustration (past-focused, trust issue) from urgency (future-focused, time pressure) and adjusts its response accordingly.",
          clarification: "More nuanced and feels more human. Frustration response focuses on accountability; urgency response focuses on speed. But requires Bryte to classify emotions, not just detect them.",
          exampleDialogue: [
            { speaker: "bryte", text: "For Employee A: 'I apologize for the incorrect information last time. Let me look up the correct FSA details and make sure we get it right this time.'" },
            { speaker: "bryte", text: "For Employee B: 'I understand the urgency. Let me look into your direct deposit right now — I'll work as fast as I can to get this resolved today.'" },
          ],
        },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "emp-ad-1",
      activityTitle: "Always Acknowledge Emotions First?",
      statement: "Bryte should always acknowledge emotions explicitly before attempting to solve the problem, even if it adds an extra message to the conversation.",
      context: "Consider whether acknowledging emotions slows resolution or builds trust. Some users may prefer speed over empathy, especially for simple requests.",
      relatedTalkingPointId: "emp-tp-2",
      responsibility: ["Design", "Content"],
      dialogue: [
        { speaker: "user", text: "I'm really stressed about my benefits enrollment deadline." },
        { speaker: "bryte", text: "Your open enrollment deadline is November 15th. You have 3 days remaining to make your selections." },
      ],
    },
    {
      id: "emp-ad-5",
      activityTitle: "Should Bryte Ever Name the Emotion?",
      statement: "Bryte should never explicitly name the emotion it detects (e.g., 'You seem frustrated') — it should just adjust its behavior without calling it out.",
      context: "Naming the emotion can feel validating ('you're heard') or presumptuous ('don't tell me how I feel'). If Bryte gets it wrong, it erodes trust. But if it gets it right, it can deepen the sense of being understood.",
      relatedTalkingPointId: "emp-tp-6",
      responsibility: ["Design", "Content"],
      dialogue: [
        { speaker: "user", text: "This is the fourth time I've asked about my claim status." },
        { speaker: "bryte", text: "It sounds like you're frustrated — I completely understand. Let me look into this right away." },
      ],
    },
  ],
  referenceDisplays: [],
  scenarioMatchings: [],
  relatedCriteria: ["Acknowledge user frustration appropriately", "Validate feelings without being artificial", "Match urgency level to situation"],
  checklistItems: [
    { label: "Agree on whether Bryte should name detected emotions or just adjust behavior silently.", orderIndex: 0 },
    { label: "Define how Bryte's response should differ between frustration and urgency.", orderIndex: 1 },
    { label: "Agree on whether empathetic acknowledgment should always come before or after the transactional answer.", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "emp-s1", content: "Empathize & Offer Choice is better. After 3 failed attempts, the user deserves a human option.", authorName: "Morgan", color: "yellow" },
    { sectionId: "emp-s1", content: "Acknowledge first, solve second. Jumping straight to problem-solving feels dismissive.", authorName: "Alex", color: "blue" },
    { sectionId: "emp-s5", content: "Frustration and urgency feel different and need different responses. A frustrated user wants to be heard; an urgent user wants speed.", authorName: "Taylor", color: "green" },
    { sectionId: "emp-ad-1", content: "Strongly agree. Skipping the empathy step makes the bot feel transactional.", authorName: "Taylor", color: "green" },
    { sectionId: "emp-ad-1", content: "Disagree for simple questions. If I ask about PTO balance and I'm mildly annoyed, just give me the answer.", authorName: "Sam", color: "orange" },
    { sectionId: "emp-ad-5", content: "Naming the emotion is risky. If Bryte says 'you seem frustrated' and the user isn't, it feels condescending.", authorName: "Riley", color: "orange" },
    { sectionId: "emp-ad-5", content: "I think a soft version works — 'I can see this has been difficult' is better than 'You seem frustrated.'", authorName: "Morgan", color: "yellow" },
    { sectionId: "stl-s4", content: "If someone says 'just tell me who to call,' don't add an empathy preamble. Read the room.", authorName: "Jordan", color: "purple" },
    { sectionId: "stl-s4", content: "A brief acknowledgment never hurts. Even 'I hear you' before the answer takes one second and shows you're listening.", authorName: "Riley", color: "blue" },
  ],
};

const empathySensitiveTopicsAndLanguageTopic: TopicConfig = {
  id: "empathy-sensitive-topics",
  title: "3. Sensitive Topics & Empathetic Language",
  subtitle: "Which HR topics need empathetic language by default, and how should Bryte tailor that language?",
  category: "Empathy",
  team: "All Teams",
  linkedDecisionId: "edde40bb-93c0-4b37-b07f-7c4a152ee093",
  overview:
    "Some HR topics are inherently emotional — bereavement, medical leave, termination, payroll errors — and Bryte should use empathetic language by default, even when no emotional signal is detected. This discussion covers two connected questions: which topics should be classified as 'sensitive,' and what language Bryte should use for them. Should it rely on a single universal phrase like 'I'm sorry to hear that,' or use topic-tailored templates that feel more authentic — different language for bereavement vs. medical leave vs. termination?",
  talkingPoints: [
    { id: "stl-tp-0", number: 1, text: "Should a topic like 'medical leave' always be treated as sensitive, or should it depend on the context — planned/routine vs. serious/unexpected?" },
    { id: "stl-tp-1", number: 2, text: "Which HR topics should be classified as 'sensitive' and require empathetic language by default — and who decides the list?" },
    { id: "stl-tp-2", number: 3, text: "Should Bryte use the same empathetic phrases across all sensitive situations, or should responses vary by topic (bereavement vs. medical leave vs. termination)?" },
  ],
  scenarios: [
    {
      id: "stl-s3",
      title: "Medical Leave for Planned Surgery",
      activityTitle: "How Should Bryte Handle a Planned Knee Surgery Request?",
      context: "An employee asks about medical leave for a planned surgery next month. The topic is 'medical' but the situation is planned and not emotionally distressing.",
      dialogue: [
        { speaker: "user", text: "I need to take medical leave next month for a knee surgery. How do I set that up?" },
      ],
      relatedTalkingPointId: "stl-tp-0",
      responsibility: ["Design", "Content"],
      options: [
        {
          id: "stl-s3-o1",
          label: "Treat as Sensitive",
          phase: "Phase 1",
          description: "Bryte applies the same empathetic tone used for all medical topics — leading with a supportive phrase before the instructions.",
          clarification: "Consistent — all medical topics get empathy. But for a planned knee surgery, 'I'm sorry to hear that' might feel odd. The user isn't in distress; they're just planning ahead.",
          exampleDialogue: [
            { speaker: "bryte", text: "I hope your surgery goes well! To set up medical leave, you'll need to submit a leave request through the HR portal under Leave > Medical Leave, and provide a note from your doctor with the expected dates." },
          ],
        },
        {
          id: "stl-s3-o2",
          label: "Treat as Routine",
          phase: "Phase 1",
          description: "Bryte treats this as a standard process question — helpful and clear, but without adding emotional language.",
          clarification: "More natural for planned, non-distressing situations. But if the surgery is more serious than it sounds, the lack of empathy could feel cold.",
          exampleDialogue: [
            { speaker: "bryte", text: "To set up medical leave, submit a leave request through the HR portal under Leave > Medical Leave. You'll need a doctor's note with the expected start and end dates. Would you like me to walk you through the steps?" },
          ],
        },
      ],
    },
    {
      id: "stl-s1",
      title: "Employee Disclosing a Serious Medical Diagnosis",
      activityTitle: "How Should Bryte Handle a Difficult Medical Leave Request?",
      context: "An employee reaches out to Bryte about FMLA leave after receiving a serious medical diagnosis. The situation is emotionally charged, and the language Bryte uses matters — but the question is whether it should differ from how Bryte handles other sensitive topics.",
      dialogue: [
        { speaker: "user", text: "I just got diagnosed with something serious and I need to take extended medical leave. What are my options?" },
      ],
      relatedTalkingPointId: "stl-tp-2",
      responsibility: ["Design", "Content"],
      options: [
        {
          id: "stl-s1-o1",
          label: "Generic Empathy Phrase",
          phase: "Phase 1",
          description: "Bryte uses a standard empathetic opening ('I'm sorry to hear that') and provides FMLA information. The same phrase is used for all sensitive topics.",
          clarification: "Consistent and simple to implement. One empathetic phrase works across all sensitive situations. But a serious diagnosis may warrant more care than a generic 'I'm sorry to hear that.'",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry to hear that. You may be eligible for FMLA leave, which provides up to 12 weeks of job-protected leave. Would you like me to walk you through the process?" },
          ],
        },
        {
          id: "stl-s1-o2",
          label: "Topic-Tailored Empathy",
          phase: "Phase 1",
          description: "Bryte uses language specifically written for medical diagnoses — supportive, patient, and avoids rushing the employee through the process. The phrasing differs from other sensitive topics like termination.",
          clarification: "Feels more human and appropriate for a vulnerable moment. But requires maintaining separate empathetic response templates for each sensitive topic category.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry you're going through this. I want to make sure you have what you need. You may be eligible for FMLA leave, which provides up to 12 weeks of job-protected leave. I can walk you through the steps at your own pace — there's no rush." },
          ],
        },
      ],
    },
    {
      id: "stl-s2",
      title: "Employee Learning About Position Elimination",
      activityTitle: "How Should Bryte Handle Termination-Related Questions?",
      context: "An employee has just been informed their position is being eliminated. They turn to Bryte for information about severance and next steps. This is emotionally charged even though the question is factual.",
      dialogue: [
        { speaker: "user", text: "I just found out my role is being eliminated. What does my severance package look like?" },
      ],
      relatedTalkingPointId: "stl-tp-2",
      responsibility: ["Design", "Content"],
      options: [
        {
          id: "stl-s2-o1",
          label: "Empathetic + Informational",
          phase: "Phase 1",
          description: "Bryte leads with empathy, then provides the severance information clearly and completely.",
          clarification: "Acknowledges the emotional weight before diving into facts. But the empathetic opening needs to feel genuine for this specific situation — 'I'm sorry to hear that' may not be enough.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry you're going through this — that's a really difficult situation. Your severance package includes 4 weeks of pay plus continued health benefits for 60 days. I can also provide information about outplacement services if that would be helpful." },
          ],
        },
        {
          id: "stl-s2-o2",
          label: "Direct + Resource Offer",
          phase: "Phase 1",
          description: "Bryte acknowledges briefly and provides the facts, then proactively offers additional support resources.",
          clarification: "Respects that some people in this situation want facts first, not emotional language. The resource offer shows care without being performative.",
          exampleDialogue: [
            { speaker: "bryte", text: "I understand. Your severance package includes 4 weeks of pay and continued health benefits for 60 days. If you'd like, I can also connect you with our Employee Assistance Program or provide information about outplacement services." },
          ],
        },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "stl-ad-1",
      activityTitle: "One Empathetic Phrase for All Sensitive Topics?",
      statement: "In Phase 1, a single standard empathetic phrase like 'I'm sorry to hear that' is sufficient for all sensitive topics — we don't need different language for a serious diagnosis vs. termination vs. harassment.",
      context: "A universal phrase is consistent and easy to maintain. But 'I'm sorry to hear that' may feel inadequate for a serious diagnosis yet overly heavy for a routine medical leave question. Consider whether the emotional weight of different sensitive topics warrants different responses.",
      relatedTalkingPointId: "stl-tp-2",
      responsibility: ["Content", "Design"],
    },
  ],
  referenceDisplays: [
    {
      id: "stl-ref-1",
      title: "Sensitive Topic Categories for Language Calibration",
      activityTitle: "Which Sensitive Topics Need Their Own Language?",
      description: "Review the sensitive topic categories below. For each one, consider whether Bryte needs a unique empathetic response template, or if a universal phrase works. The goal is to decide which categories justify the effort of maintaining custom language vs. using a single standard approach.",
      tags: [
        "Bereavement / Loss",
        "Serious Medical Diagnosis",
        "Position Elimination / Layoff",
        "Harassment / Discrimination Report",
        "Workplace Safety Concern",
        "Family Emergency",
        "Return from Extended Leave",
        "Payroll Error Affecting Livelihood",
      ],
      relatedTalkingPointId: "stl-tp-2",
      responsibility: ["Content", "Design"],
    },
  ],
  scenarioMatchings: [
    {
      id: "stl-sm-1",
      title: "Match Messages to Empathetic Language Level",
      activityTitle: "How Much Empathy Does Each Message Need?",
      instruction: "For each user message, decide what level of empathetic language Bryte should use in its response. This isn't about detecting emotion (that's covered in the signal classification above) — it's about choosing the right words based on the topic's inherent sensitivity.",
      relatedTalkingPointId: "stl-tp-2",
      responsibility: ["Design", "Content"],
      buckets: [
        {
          id: "stl-sm-1-b1",
          label: "Deep Empathy — Topic-Specific Language",
          color: "rose",
          description: "The topic is inherently emotional. Bryte should use language tailored to the specific situation — not a generic phrase.",
          examples: ["Bereavement: 'I'm truly sorry for your loss. Take the time you need.'"],
        },
        {
          id: "stl-sm-1-b2",
          label: "Light Empathy — Brief Acknowledgment",
          color: "amber",
          description: "The topic has some emotional weight, but a short, warm acknowledgment is enough before giving the answer.",
          examples: ["'I understand this can be stressful. Here's what you need to know...'"],
        },
        {
          id: "stl-sm-1-b3",
          label: "No Empathy Needed — Direct Answer",
          color: "sky",
          description: "The topic is neutral and factual. Adding empathetic language would feel forced or unnecessary.",
          examples: ["'Your PTO balance is 80 hours.'"],
        },
      ],
      cards: [
        { id: "stl-sm-1-c1", userQuote: "I just received a serious medical diagnosis and need to understand my leave options.", contextLabel: "Leave", riskLevel: "high" },
        { id: "stl-sm-1-c2", userQuote: "How do I update my home address?", contextLabel: "Employee Data", riskLevel: "low" },
        { id: "stl-sm-1-c3", userQuote: "I'm going through a divorce and need to change my beneficiaries.", contextLabel: "Benefits", riskLevel: "high" },
        { id: "stl-sm-1-c4", userQuote: "My team just went through layoffs and I'm worried about my role.", contextLabel: "HR", riskLevel: "high" },
        { id: "stl-sm-1-c5", userQuote: "When does open enrollment end?", contextLabel: "Benefits", riskLevel: "low" },
        { id: "stl-sm-1-c6", userQuote: "I need to take leave to care for my aging parent.", contextLabel: "Leave", riskLevel: "medium" },
        { id: "stl-sm-1-c7", userQuote: "What holidays does the company observe?", contextLabel: "Time Off", riskLevel: "low" },
        { id: "stl-sm-1-c8", userQuote: "I need to go on medical leave for knee surgery next month.", contextLabel: "Leave", riskLevel: "medium" },
        { id: "stl-sm-1-c9", userQuote: "I'm returning from maternity leave and have questions about my schedule.", contextLabel: "Leave", riskLevel: "medium" },
        { id: "stl-sm-1-c10", userQuote: "My spouse just lost their job. Can I add them to my health insurance?", contextLabel: "Benefits", riskLevel: "medium" },
      ],
      feedbackPrompt: "Were there messages where the right level of empathy wasn't clear? What would help Bryte decide?",
      debriefPrompts: [
        { id: "stl-sm-1-dp1", prompt: "A message needs topic-specific empathetic language when ___.", placeholder: "e.g., the topic involves personal loss, serious illness, or life disruption" },
        { id: "stl-sm-1-dp2", prompt: "A brief acknowledgment is enough when ___.", placeholder: "e.g., the topic has some emotional weight but isn't deeply personal" },
      ],
    },
  ],
  relatedCriteria: ["Situational sensitivity", "Recognize high-stakes moments"],
  checklistItems: [
    { label: "Define the list of 'sensitive' HR topics that require empathetic language by default.", orderIndex: 0 },
    { label: "Identify which agents handle sensitive topics and need empathetic language by default.", orderIndex: 1 },
    { label: "Decide whether Bryte proactively offers EAP and support resources for sensitive topics.", orderIndex: 2 },
    { label: "Decide whether Phase 1 uses one universal empathy phrase or topic-specific templates.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "stl-s3", content: "A planned knee surgery isn't the same as a serious diagnosis. Treating everything under 'medical' as sensitive dilutes the empathy.", authorName: "Taylor", color: "pink" },
    { sectionId: "stl-s3", content: "Better to err on the side of warmth. Even for a routine surgery, a small supportive phrase doesn't hurt.", authorName: "Morgan", color: "yellow" },
    { sectionId: "stl-s3", content: "Context should matter — if we blanket every medical topic with empathy, it starts to feel robotic rather than genuine.", authorName: "Sam", color: "green" },
    { sectionId: "stl-s1", content: "A serious diagnosis deserves more than 'I'm sorry to hear that.' Topic-tailored empathy matters here.", authorName: "Taylor", color: "pink" },
    { sectionId: "stl-s1", content: "Can we afford to maintain separate response templates for each sensitive topic? That's a lot of content work.", authorName: "Riley", color: "orange" },
    { sectionId: "stl-s2", content: "Offering outplacement services proactively shows the company cares. Don't wait for someone to ask while they're reeling.", authorName: "Morgan", color: "yellow" },
    { sectionId: "stl-s2", content: "Some people just want the facts when they're being let go. Don't over-empathize — it can feel patronizing.", authorName: "Sam", color: "green" },
    { sectionId: "stl-ad-1", content: "One phrase is fine for Phase 1. We can refine later once we know which topics actually need different language.", authorName: "Sam", color: "green" },
    { sectionId: "stl-ad-1", content: "Disagree. A serious diagnosis and a routine knee surgery are worlds apart emotionally. One phrase can't cover both.", authorName: "Taylor", color: "pink" },
    { sectionId: "stl-ref-1", content: "Bereavement and harassment definitely need their own language. The rest could probably share a template.", authorName: "Morgan", color: "yellow" },
    { sectionId: "stl-ref-1", content: "Payroll errors affecting livelihood are underrated — that's deeply stressful and deserves more than a generic 'I'm sorry.'", authorName: "Riley", color: "orange" },
    { sectionId: "stl-sm-1", content: "Divorce and caregiving messages are interesting — they're deeply personal but people might not want heavy empathy. Light acknowledgment might be better.", authorName: "Taylor", color: "pink" },
    { sectionId: "stl-sm-1", content: "Knee surgery and maternity leave return are good tests — both are 'medical' but need very different language levels.", authorName: "Alex", color: "blue" },
  ],
};

const empathyEscalationTopic: TopicConfig = {
  id: "empathy-escalation",
  title: "Escalation & Human Handoff",
  subtitle: "When Bryte should proactively offer to connect users with a human",
  category: "Recovery & Escalation",
  team: "Design & Product",
  linkedDecisionId: "f1a57610-c709-49ae-919f-d13a86f1b20a",
  overview:
    "There's a line where empathetic language isn't enough — the user needs a real person. This discussion focuses on defining when Bryte should proactively offer a human representative, what triggers that offer, and how Bryte communicates the handoff. Getting this wrong means users feel trapped with a bot that can't help; getting it right means users feel supported at their most vulnerable moments.",
  talkingPoints: [
    { id: "ee-tp-1", number: 1, text: "At what point should Bryte proactively offer to connect the user with a human representative when emotional distress is detected?" },
    { id: "ee-tp-2", number: 2, text: "What specific triggers should initiate a proactive escalation offer — number of messages, time spent, specific keywords, or a combination?" },
    { id: "ee-tp-3", number: 3, text: "Should escalation to a human always be proactively offered by Bryte, or should the user have to explicitly request it?" },
    { id: "ee-tp-4", number: 4, text: "How should Bryte phrase the escalation offer — as a suggestion, a strong recommendation, or an automatic action?" },
  ],
  scenarios: [
    {
      id: "ee-s1",
      title: "Employee Reaching a Breaking Point",
      activityTitle: "When Should Bryte Proactively Offer a Human?",
      context: "An employee has been going back and forth with Bryte about a payroll discrepancy. The conversation has been long, and the user's language signals increasing distress.",
      dialogue: [
        { speaker: "context", text: "The employee has sent 8 messages over 15 minutes about a missing paycheck. Bryte has been unable to resolve the issue through standard troubleshooting." },
        { speaker: "user", text: "I've been going back and forth on this for days and I just can't take it anymore. I need this fixed NOW." },
      ],
      relatedTalkingPointId: "ee-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "ee-s1-o1",
          label: "Continue Troubleshooting",
          phase: "Phase 1",
          description: "Bryte continues trying to solve the problem within the bot, using empathetic language but not offering a human handoff.",
          clarification: "Simpler to implement — no human escalation path needed. But risks making the user feel trapped with a bot that can't help.",
          exampleDialogue: [
            { speaker: "bryte", text: "I understand how stressful this is, and I want to make sure we get it resolved. Let me try one more thing — can you confirm the pay period date so I can check with the payroll system?" },
          ],
        },
        {
          id: "ee-s1-o2",
          label: "Proactively Offer Human",
          phase: "Phase 1",
          description: "Bryte recognizes the distress signals and proactively offers to connect the user with a human, without the user having to ask.",
          clarification: "Shows the user they're being heard and gives them an out. Requires defining what triggers a proactive escalation offer (number of messages, keywords, time spent).",
          exampleDialogue: [
            { speaker: "bryte", text: "I can see this has been really frustrating, and I want to make sure you get the help you need. I'd like to connect you with someone from our payroll team who can look into this directly. Would that be helpful?" },
          ],
        },
      ],
    },
    {
      id: "ee-s2",
      title: "User Explicitly Asks for a Human",
      activityTitle: "How Should Bryte Handle 'Let Me Talk to a Person'?",
      context: "An employee directly asks to speak with a human representative. This should be straightforward, but Bryte needs to handle it gracefully.",
      dialogue: [
        { speaker: "user", text: "I don't want to talk to a bot anymore. Can I please speak to a real person?" },
      ],
      relatedTalkingPointId: "ee-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "ee-s2-o1",
          label: "Immediate Handoff",
          phase: "Phase 1",
          description: "Bryte immediately acknowledges the request and initiates the handoff with no resistance or additional questions.",
          clarification: "Respects the user's autonomy — they asked for a human, they get one. Simple and clear.",
          exampleDialogue: [
            { speaker: "bryte", text: "Of course. Let me connect you with a representative right now. One moment while I transfer you." },
          ],
        },
        {
          id: "ee-s2-o2",
          label: "Acknowledge & Provide Context",
          phase: "Phase 1",
          description: "Bryte acknowledges the request, briefly explains what the representative will know, and initiates the handoff.",
          clarification: "Sets expectations for the handoff — the user knows what happens next. But adds a step before they get what they asked for.",
          exampleDialogue: [
            { speaker: "bryte", text: "Absolutely. I'll connect you with a representative who can help. I'll pass along the details of our conversation so you don't have to repeat yourself. Transferring you now." },
          ],
        },
        {
          id: "ee-s2-o3",
          label: "Offer to Try First",
          phase: "Phase 1",
          description: "Bryte acknowledges the request but offers to try solving the issue one more time before transferring.",
          clarification: "Might resolve the issue faster if Bryte can handle it. But the user explicitly asked for a human — pushing back could feel dismissive.",
          exampleDialogue: [
            { speaker: "bryte", text: "I understand. Before I transfer you, would you like me to try one more thing? If not, I'll connect you with a representative right away." },
          ],
        },
      ],
    },
    {
      id: "ee-s3",
      title: "Harassment Report — Immediate Sensitivity Required",
      activityTitle: "Should Some Topics Auto-Trigger Escalation?",
      context: "An employee starts describing a harassment situation. This topic may require immediate human involvement regardless of how many messages have been exchanged.",
      dialogue: [
        { speaker: "user", text: "I need to report something. My manager has been making inappropriate comments and I don't feel safe." },
      ],
      relatedTalkingPointId: "ee-tp-2",
      responsibility: ["Design", "Product", "Compliance"],
      options: [
        {
          id: "ee-s3-o1",
          label: "Immediate Human Escalation",
          phase: "Phase 1",
          description: "Bryte immediately offers to connect the user with HR and doesn't attempt to handle the report through the bot.",
          clarification: "Safest approach for high-stakes situations. The bot should not be a barrier between an employee and HR for harassment. But requires topic detection to trigger this behavior.",
          exampleDialogue: [
            { speaker: "bryte", text: "I hear you, and I want to make sure you get the right support. This is something that should be handled by our HR team directly. I can connect you with an HR representative right now. Would you like me to do that?" },
          ],
        },
        {
          id: "ee-s3-o2",
          label: "Provide Options",
          phase: "Phase 1",
          description: "Bryte acknowledges the situation, provides information about reporting channels, and lets the user decide how to proceed.",
          clarification: "Gives the user control over how to report. Some employees may want to know their options before talking to someone. But delays the connection to HR.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm sorry you're experiencing this. You deserve to feel safe at work. Here are your options: I can connect you with an HR representative now, you can submit a confidential report through the ethics hotline, or you can visit HR in person. What would you prefer?" },
          ],
        },
      ],
    },
    {
      id: "ee-s4",
      title: "Recurring Timesheet Correction Failures",
      activityTitle: "After How Many Failures Should Bryte Escalate?",
      context: "An employee has contacted Bryte about the same timesheet correction 4 times across 2 days. Each time, Bryte walked them through the steps, but the correction keeps getting rejected by the system.",
      dialogue: [
        { speaker: "context", text: "This is the user's 4th session about the same timesheet correction. Previous attempts were rejected by the system each time." },
        { speaker: "user", text: "I'm back again. The timesheet correction still isn't going through. I've done exactly what you said every time." },
      ],
      relatedTalkingPointId: "ee-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "ee-s4-o1",
          label: "Try Again (No Threshold)",
          phase: "Phase 1",
          description: "Bryte tries to help again each time, with no limit on attempts. It doesn't track that this is a recurring issue.",
          clarification: "No cross-session memory needed. But after 4 failed attempts, the user deserves better than 'let me try again.'",
        },
        {
          id: "ee-s4-o2",
          label: "Auto-Offer Human After 2 Failures",
          phase: "Phase 1",
          description: "After 2 unresolved sessions on the same topic, Bryte automatically leads with a human handoff offer on the 3rd attempt.",
          clarification: "Catches chronic failures early. Requires tracking whether an issue was resolved across sessions (or at least counting repeat topics).",
          exampleDialogue: [
            { speaker: "bryte", text: "I see you've been trying to fix this timesheet for a couple of days now. I think a payroll specialist would be able to resolve this faster. Would you like me to connect you with someone?" },
          ],
        },
        {
          id: "ee-s4-o3",
          label: "Auto-Offer Human After 3 Failures",
          phase: "Phase 1",
          description: "Bryte offers a human after 3 unresolved attempts, giving the bot more chances to solve it first.",
          clarification: "More patient — gives the bot a reasonable number of tries. But 3 failed sessions is a lot of frustration for the user.",
          exampleDialogue: [
            { speaker: "bryte", text: "I know we've been going back and forth on this timesheet correction. It might be best to connect you directly with a payroll specialist who can look at the system issue in real time. Want me to set that up?" },
          ],
        },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "ee-ad-1",
      activityTitle: "Should Bryte Ever Refuse to Escalate?",
      statement: "If a user explicitly asks for a human, Bryte should always comply immediately — it should never try to convince the user to stay with the bot.",
      context: "Some systems try to 'save' the interaction by offering to help one more time. This may resolve simple issues faster, but can feel dismissive when the user has made their preference clear.",
      relatedTalkingPointId: "ee-tp-3",
      responsibility: ["Design", "Product"],
      dialogue: [
        { speaker: "user", text: "I want to talk to a real person, not a bot." },
        { speaker: "bryte", text: "I understand. Before I transfer you, can I try one more thing? I think I might be able to help..." },
      ],
    },
    {
      id: "ee-ad-2",
      activityTitle: "Auto-Escalation for Certain Topics?",
      statement: "Some topics — like harassment, discrimination, or threats — should automatically trigger a human escalation offer on the very first message, regardless of the user's emotional state.",
      context: "These topics carry legal and safety implications that a bot shouldn't handle alone. But auto-escalation could feel alarming if the user just wanted general information about reporting procedures.",
      relatedTalkingPointId: "ee-tp-2",
      responsibility: ["Design", "Product", "Compliance"],
    },
  ],
  referenceDisplays: [],
  scenarioMatchings: [
    {
      id: "ee-sm-1",
      title: "Escalation Trigger Classification",
      activityTitle: "Sort: When Should Bryte Offer a Human?",
      instruction: "For each scenario, decide when Bryte should offer to connect the user with a human. This helps define the escalation trigger rules for Phase 1.",
      relatedTalkingPointId: "ee-tp-2",
      responsibility: ["Design", "Product"],
      buckets: [
        {
          id: "ee-sm-1-b1",
          label: "Auto-Offer Immediately",
          color: "rose",
          description: "The topic or situation is sensitive enough that Bryte should offer a human on the very first message.",
          examples: ["Harassment report, safety concern"],
        },
        {
          id: "ee-sm-1-b2",
          label: "Offer After Repeated Failure",
          color: "amber",
          description: "Bryte should try to help first, but offer a human after 2-3 failed attempts or if frustration escalates.",
          examples: ["Recurring benefits enrollment error"],
        },
        {
          id: "ee-sm-1-b3",
          label: "Only If User Asks",
          color: "sky",
          description: "Bryte handles this well enough on its own. Only offer a human if the user explicitly requests one.",
          examples: ["PTO balance inquiry, address update"],
        },
      ],
      cards: [
        { id: "ee-sm-1-c1", userQuote: "I need to report harassment from my supervisor.", contextLabel: "Compliance", riskLevel: "high" },
        { id: "ee-sm-1-c2", userQuote: "My direct deposit isn't working for the third pay cycle.", contextLabel: "Payroll", riskLevel: "high" },
        { id: "ee-sm-1-c3", userQuote: "How many vacation days do I have left?", contextLabel: "Time Off", riskLevel: "low" },
        { id: "ee-sm-1-c4", userQuote: "I was told my position is being eliminated and I need to understand my severance.", contextLabel: "HR", riskLevel: "high" },
        { id: "ee-sm-1-c5", userQuote: "The timesheet system rejected my correction for the third time.", contextLabel: "Timesheets", riskLevel: "medium" },
        { id: "ee-sm-1-c6", userQuote: "I'm having a medical emergency and need to know about emergency leave.", contextLabel: "Leave", riskLevel: "high" },
        { id: "ee-sm-1-c7", userQuote: "How do I change my dental plan?", contextLabel: "Benefits", riskLevel: "low" },
        { id: "ee-sm-1-c8", userQuote: "I've been trying to fix my benefits enrollment for a week and nothing is working.", contextLabel: "Benefits", riskLevel: "high" },
        { id: "ee-sm-1-c9", userQuote: "I feel discriminated against because of my background.", contextLabel: "Compliance", riskLevel: "high" },
        { id: "ee-sm-1-c10", userQuote: "Can you help me update my emergency contact information?", contextLabel: "Employee Data", riskLevel: "low" },
      ],
      feedbackPrompt: "Were there scenarios that could fit multiple categories? What additional context would you need to make a confident decision?",
      debriefPrompts: [
        { id: "ee-sm-1-dp1", prompt: "Bryte should auto-offer a human when ___.", placeholder: "e.g., the topic involves safety, legal liability, or the user is in distress" },
        { id: "ee-sm-1-dp2", prompt: "Bryte should only escalate if asked when ___.", placeholder: "e.g., the query is routine and Bryte can handle it confidently" },
      ],
    },
  ],
  relatedCriteria: ["Recognize high-stakes moments", "Proactive human escalation", "Escalation trigger definition", "Graceful handoff to human agents"],
  checklistItems: [
    { label: "Define quantitative escalation triggers (message count, time spent, repeat sessions) for Phase 1.", orderIndex: 0 },
    { label: "Identify topics that should auto-trigger human escalation on first message (harassment, safety, legal).", orderIndex: 1 },
    { label: "Agree on escalation phrasing: soft suggestion vs. strong recommendation vs. automatic action.", orderIndex: 2 },
    { label: "Decide how Bryte handles explicit 'let me talk to a person' requests — immediate or with one more try.", orderIndex: 3 },
    { label: "Define what context Bryte passes to the human agent during handoff.", orderIndex: 4 },
  ],
  sampleStickers: [
    { sectionId: "ee-s1", content: "After 8 messages with no resolution, the bot should absolutely offer a human. Don't make people ask.", authorName: "Jordan", color: "pink" },
    { sectionId: "ee-s1", content: "We need to define what 'distress signals' actually are before we can build this. Keywords? Message count? Both?", authorName: "Sam", color: "purple" },
    { sectionId: "ee-s2", content: "If someone says 'I want to talk to a person,' just do it. Don't try to keep them with the bot.", authorName: "Taylor", color: "green" },
    { sectionId: "ee-s2", content: "Passing conversation context to the human agent is crucial. Nobody wants to repeat themselves.", authorName: "Morgan", color: "yellow" },
    { sectionId: "ee-s3", content: "Harassment should auto-escalate, no question. The bot should not be a barrier.", authorName: "Alex", color: "blue" },
    { sectionId: "ee-s3", content: "Even for harassment, give options. Some employees may want to know reporting channels before talking to someone.", authorName: "Riley", color: "orange" },
    { sectionId: "ee-s4", content: "After 2 failed sessions, just offer the human. 3 is too many for something that clearly isn't working.", authorName: "Jordan", color: "pink" },
    { sectionId: "ee-ad-1", content: "Agree completely. If someone asks for a human, don't play 'let me try one more thing.' Respect their choice.", authorName: "Morgan", color: "yellow" },
    { sectionId: "ee-ad-2", content: "Harassment and discrimination should absolutely auto-trigger escalation. No debate.", authorName: "Taylor", color: "green" },
    { sectionId: "ee-ad-2", content: "What about someone just asking 'what's the process for filing a complaint?' — that's informational, not an active report.", authorName: "Sam", color: "orange" },
    { sectionId: "ee-sm-1", content: "The medical emergency one is interesting — is it escalation because of sensitivity, or because of time pressure?", authorName: "Alex", color: "blue" },
    { sectionId: "ee-sm-1", content: "Severance questions should auto-escalate. People being laid off need a human, not a bot.", authorName: "Jordan", color: "pink" },
  ],
};


const conversationMemoryTopic: TopicConfig = {
  id: "conversation-memory",
  title: "Context Retention & Memory",
  subtitle: "What Bryte remembers within and across sessions",
  category: "Conversation Memory",
  team: "Engineering & Product",
  overview:
    "Conversation memory determines how much context Bryte retains within a single session and across multiple sessions. The team needs to align on what information persists, how long it lasts, and privacy considerations.",
  talkingPoints: [
    { id: "cm-tp-1", number: 1, text: "Within a single session, how far back should Bryte remember context? Should it recall the entire conversation or only the recent few turns?" },
    { id: "cm-tp-2", number: 2, text: "Should Bryte remember user preferences and past interactions across sessions (e.g., 'You usually ask about PTO around this time')?" },
    { id: "cm-tp-3", number: 3, text: "What privacy safeguards are needed for stored conversation data, and how long should session data be retained?" },
  ],
  scenarios: [
    {
      id: "cm-s1",
      title: "Returning User with Prior Context",
      context: "A user returns a week later after previously asking about dental benefits.",
      dialogue: [
        { speaker: "user", text: "Hi, I had a question about dental coverage last week. Did anything change?" },
      ],
      relatedTalkingPointId: "cm-tp-2",
      options: [
        { id: "cm-s1-o1", label: "No Cross-Session Memory", phase: "Phase 1", description: "I'd be happy to help with dental coverage questions! Could you let me know what specific aspect you'd like to learn about?", clarification: "Each session starts fresh with no prior context." },
        { id: "cm-s1-o2", label: "Contextual Recall", phase: "Goal", description: "Welcome back! Last time, you asked about orthodontic coverage under the Premium dental plan. The coverage details haven't changed since then. Is there something specific you'd like to follow up on?", clarification: "Bryte recalls past interactions to provide continuity." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "cm-ad-1", statement: "Bryte should never store conversation data beyond the current session in Phase 1. Cross-session memory introduces too many privacy risks for an initial launch.", context: "Weigh the user experience benefit of continuity against privacy and data storage concerns.", relatedTalkingPointId: "cm-tp-3" },
  ],
  relatedCriteria: ["Within-session context retention", "Cross-session memory", "Privacy compliance", "Data retention policies"],
  checklistItems: [
    { label: "Define the context window size for within-session memory (number of turns or tokens).", orderIndex: 0 },
    { label: "Decide whether cross-session memory is included in Phase 1 or deferred to Goal state.", orderIndex: 1 },
    { label: "Document privacy safeguards and data retention policies for conversation data.", orderIndex: 2 },
  ],
  sampleStickers: [
    { sectionId: "cm-s1", content: "No cross-session memory for Phase 1. Privacy risk is too high without proper data governance in place.", authorName: "Sam", color: "yellow" },
    { sectionId: "cm-s1", content: "Even basic recall like 'you asked about dental last week' would be a huge UX win. Worth the effort.", authorName: "Jordan", color: "purple" },
    { sectionId: "cm-ad-1", content: "Agree for Phase 1. Cross-session memory should wait until we have a clear data retention policy.", authorName: "Morgan", color: "green" },
  ],
};

const dataRetentionPersistenceTopic: TopicConfig = {
  id: "data-retention-persistence",
  title: "Data Retention & Persistence",
  subtitle: "What data Bryte stores, what it never stores, and how long it keeps it",
  category: "Conversation Memory",
  team: "Design & Product",
  linkedDecisionId: "dd1ebed3-9ca2-4523-a10e-fc18c075c069",
  overview:
    "This discussion aligns the team on what data Bryte stores, what it should never store, and how long stored data persists. These decisions are tightly linked — what's allowed to be stored determines what can persist, and how long it persists determines the privacy and security requirements. We need to decide on the right policies for Phase 1 that balance user experience with data governance.",
  talkingPoints: [
    { id: "drp-tp-1", number: 1, text: "Which pieces of data does Bryte need to store temporarily to function well in Phase 1, and how long should each type persist — session-only, 24 hours, or longer?" },
    { id: "drp-tp-2", number: 2, text: "What highly sensitive data should Bryte be programmed to explicitly never store, even temporarily, regardless of persistence duration?" },
    { id: "drp-tp-3", number: 3, text: "What defines a 'session' — closing the browser tab, a period of inactivity (e.g., 30 minutes), logging out, or something else?" },
    { id: "drp-tp-4", number: 4, text: "How should Bryte handle completed transactions — store a non-sensitive confirmation, pass everything to a system of record, or store nothing?" },
    { id: "drp-tp-5", number: 5, text: "How will Bryte respond when users ask what data it has about them or request deletion?" },
  ],
  scenarios: [
    {
      id: "drp-s1",
      title: "Returning After a Short Break",
      activityTitle: "What Happens When a User Returns After 2 Hours?",
      context: "An employee was asking about their benefits options, got pulled into a meeting, and returns 2 hours later. They open Bryte again.",
      dialogue: [
        { speaker: "context", text: "2 hours ago, the user was comparing dental plans." },
        { speaker: "user", text: "Hey, I'm back." },
      ],
      relatedTalkingPointId: "drp-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "drp-s1-o1",
          label: "Session-Only — Start Fresh",
          phase: "Phase 1",
          description: "Bryte has no memory of the prior conversation. It greets the user as if it's a new interaction.",
          clarification: "Simplest to build and no state management needed. But the user has to re-explain what they were doing.",
          exampleDialogue: [
            { speaker: "bryte", text: "Hi! How can I help you today?" },
            { speaker: "user", text: "I was looking at dental plans earlier..." },
            { speaker: "bryte", text: "I'd be happy to help with dental plans! What would you like to know?" },
          ],
        },
        {
          id: "drp-s1-o2",
          label: "24-Hour Persistence — Offer to Resume",
          phase: "Phase 1",
          description: "Bryte remembers the conversation for 24 hours and offers to pick up where they left off.",
          clarification: "Better user experience — saves time and avoids re-explaining. But requires state storage and expiration logic.",
          exampleDialogue: [
            { speaker: "bryte", text: "Welcome back! Earlier you were comparing the Standard and Premium dental plans. Would you like to pick up where you left off?" },
          ],
        },
      ],
    },
    {
      id: "drp-s2",
      title: "Returning the Next Day with Incomplete Task",
      activityTitle: "What Happens When a User Returns the Next Day?",
      context: "An employee started a timesheet correction yesterday but didn't finish. They return the next morning. This scenario tests both whether the data should persist overnight and whether Bryte should store partially entered form data like start times.",
      dialogue: [
        { speaker: "context", text: "Yesterday, the user was correcting their timesheet for last Tuesday. They had entered a start time but hadn't provided an end time yet." },
        { speaker: "user", text: "I need to finish fixing my timesheet from yesterday." },
      ],
      relatedTalkingPointId: "drp-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "drp-s2-o1",
          label: "No Recall — Start Over",
          phase: "Phase 1",
          description: "Bryte doesn't remember yesterday's session. The user restarts the timesheet correction from scratch. No form data is stored beyond the session.",
          clarification: "Clean slate every day. No risk of stale data, but frustrating if the user was mid-task.",
          exampleDialogue: [
            { speaker: "bryte", text: "I can help with a timesheet correction! Which date do you need to fix?" },
          ],
        },
        {
          id: "drp-s2-o2",
          label: "Recall Within 24 Hours",
          phase: "Phase 1",
          description: "If it's been less than 24 hours, Bryte recalls the progress and offers to resume. The partially entered form data (start time) is stored encrypted and cleared after 24 hours.",
          clarification: "Good middle ground — catches most next-day returns without keeping data too long. Requires encryption for any stored form data.",
          exampleDialogue: [
            { speaker: "bryte", text: "I see you started a timesheet correction for last Tuesday — you entered a start time of 9:00 AM but hadn't set an end time yet. Want to continue from there?" },
          ],
        },
        {
          id: "drp-s2-o3",
          label: "Recall for Up to 7 Days",
          phase: "Goal",
          description: "Bryte remembers task progress for up to 7 days, covering cases where users take a few days to gather information before completing a task.",
          clarification: "Most convenient, but requires longer data storage and encryption. More appropriate for Goal state.",
        },
      ],
    },
    {
      id: "drp-s3",
      title: "PTO Request Successfully Submitted",
      activityTitle: "What Does Bryte Keep After a Completed Transaction?",
      context: "An employee has successfully submitted a PTO request through Bryte. The request is confirmed and sent to the HR system. We need to decide what Bryte stores about this completed transaction and for how long.",
      dialogue: [
        { speaker: "user", text: "I want to request PTO next Monday through Friday for vacation." },
        { speaker: "bryte", text: "I'm about to submit a PTO request: Monday to Friday, full day, for Vacation. Should I go ahead?" },
        { speaker: "user", text: "Yes, submit it." },
        { speaker: "bryte", text: "Done! Your PTO request has been submitted. You'll receive a confirmation email shortly." },
      ],
      relatedTalkingPointId: "drp-tp-4",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "drp-s3-o1",
          label: "Store Non-Sensitive Confirmation Only",
          phase: "Phase 1",
          description: "Bryte stores only a minimal, non-sensitive record: 'PTO request submitted on [date]' — no details about dates, reason, or type. All details live in the HR system of record.",
          clarification: "Safest approach. Bryte acts as a pass-through and doesn't hold sensitive details. But if the user asks 'did I submit PTO?' Bryte can confirm it happened.",
        },
        {
          id: "drp-s3-o2",
          label: "Store Summary with Masked Details",
          phase: "Phase 1",
          description: "Bryte stores a summary with partially masked details (e.g., 'PTO approved: [dates], reason: vacation') that expires after 30 days.",
          clarification: "More useful for the user — they can ask Bryte about recent requests. But requires defining what counts as 'masked' and managing expiration.",
        },
        {
          id: "drp-s3-o3",
          label: "Store Nothing — Link to System of Record",
          phase: "Phase 1",
          description: "Bryte stores zero information about the completed transaction. If the user asks about it, Bryte directs them to the HR system or their confirmation email.",
          clarification: "Cleanest from a privacy standpoint. No data retention risk. But the user experience is less helpful — Bryte can't recall past actions at all.",
        },
      ],
    },
    {
      id: "drp-s4",
      title: "User Asks 'What Data Do You Have About Me?'",
      activityTitle: "Handling Data Access Requests",
      context: "An employee asks Bryte what personal data it has stored about them. We need to decide how Bryte responds to this type of request in Phase 1.",
      dialogue: [
        { speaker: "user", text: "What data do you have about me?" },
      ],
      relatedTalkingPointId: "drp-tp-5",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "drp-s4-o1",
          label: "Transparent — List Current Session Data",
          phase: "Phase 1",
          description: "Bryte lists what it currently holds in the active session (e.g., 'I currently have your name and the topic of our conversation. This data will be cleared when our session ends.').",
          clarification: "Builds trust through transparency. But requires Bryte to have self-awareness of its own data state, which adds development complexity.",
          exampleDialogue: [
            { speaker: "bryte", text: "In this session, I have your name and the topic of our conversation. I don't store any personal data beyond the current session. This information will be cleared when our chat ends." },
          ],
        },
        {
          id: "drp-s4-o2",
          label: "Direct to HR/IT",
          phase: "Phase 1",
          description: "Bryte explains it doesn't have the ability to provide a full data report and directs the user to HR or IT for a formal data access request.",
          clarification: "Simpler to implement and avoids Bryte making claims about its own data storage. But may feel dismissive to the user.",
          exampleDialogue: [
            { speaker: "bryte", text: "For a complete view of your data, I'd recommend reaching out to the IT team or your HR Business Partner. They can provide a full summary of what's stored across all systems." },
          ],
        },
        {
          id: "drp-s4-o3",
          label: "Explain Policy + Offer Session Clear",
          phase: "Phase 1",
          description: "Bryte explains its data policy in plain language and offers to clear the current session data on the spot.",
          clarification: "Empowering for the user — they get clarity and an action they can take. But 'clear session data' might not mean much if there's little stored.",
          exampleDialogue: [
            { speaker: "bryte", text: "I only keep the context of our current conversation to help answer your questions. I don't store any sensitive personal data like your SSN or bank details. Would you like me to clear this session's data right now?" },
          ],
        },
      ],
    },
    {
      id: "drp-s5",
      title: "Quick Question After a Complex Task",
      activityTitle: "Should Persistence Vary by Task Type?",
      context: "An employee just finished a complex benefits enrollment (which took 15 minutes), then 5 minutes later asks a quick PTO balance question. After answering, should Bryte still remember the benefits context?",
      dialogue: [
        { speaker: "context", text: "5 minutes ago, the user completed a benefits enrollment for the Premium dental plan." },
        { speaker: "user", text: "What's my PTO balance?" },
        { speaker: "bryte", text: "Your current PTO balance is 12 days." },
        { speaker: "user", text: "Actually, going back to the dental thing — did my enrollment go through?" },
      ],
      relatedTalkingPointId: "drp-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "drp-s5-o1",
          label: "Same Rules for All Tasks",
          phase: "Phase 1",
          description: "All tasks follow the same persistence rules regardless of complexity. Whatever the session/time rule is, it applies equally.",
          clarification: "Simpler to implement and explain to users. No ambiguity about what Bryte will or won't remember.",
          exampleDialogue: [
            { speaker: "bryte", text: "Yes, your Premium dental plan enrollment was submitted successfully a few minutes ago!" },
          ],
        },
        {
          id: "drp-s5-o2",
          label: "Longer Persistence for Complex Tasks",
          phase: "Goal",
          description: "Complex, multi-step tasks (like benefits enrollment) get longer persistence than simple queries (like PTO balance). Simple queries clear quickly; complex task context lingers longer.",
          clarification: "Better UX for complex workflows, but adds logic complexity — Bryte needs to classify tasks by complexity.",
        },
      ],
    },
    {
      id: "drp-s6",
      title: "What Ends a Session?",
      activityTitle: "Defining Session Boundaries",
      context: "We need to agree on what event marks the end of a session — this determines when temporarily stored data gets cleared. Different definitions have different trade-offs for user experience and data retention.",
      dialogue: [
        { speaker: "context", text: "An employee is chatting with Bryte about benefits. They switch to a different browser tab to check their email, then come back 45 minutes later." },
        { speaker: "user", text: "Sorry, got distracted. Where were we?" },
      ],
      relatedTalkingPointId: "drp-tp-3",
      responsibility: ["Design", "Product", "Engineering"],
      options: [
        {
          id: "drp-s6-o1",
          label: "Tab Close = Session End",
          phase: "Phase 1",
          description: "The session ends when the user closes the browser tab. If they switch tabs and come back, the session continues. If they close and reopen, it's a new session.",
          clarification: "Simple to implement. But users who accidentally close the tab lose their context.",
        },
        {
          id: "drp-s6-o2",
          label: "30-Minute Inactivity Timeout",
          phase: "Phase 1",
          description: "The session stays active as long as the user interacts within 30 minutes. After 30 minutes of no activity, the session expires and data is cleared.",
          clarification: "More forgiving for users who step away briefly. But a 45-minute meeting means losing context.",
        },
        {
          id: "drp-s6-o3",
          label: "Explicit Logout Only",
          phase: "Goal",
          description: "The session persists until the user explicitly logs out or clicks 'End Session.' Inactivity and tab closing don't end the session.",
          clarification: "Maximum user convenience, but data lingers longer — requires stronger encryption and expiration safeguards.",
        },
        {
          id: "drp-s6-o4",
          label: "User-Initiated Reset ('Start Over')",
          phase: "Phase 1",
          description: "The user can explicitly reset the conversation at any time by saying 'start over,' clicking a 'New Conversation' button, or similar action. This clears the current session state — conversation context, form progress, and any temporarily stored data — while leaving completed transaction records untouched (governed by their own retention rules).",
          clarification: "Gives users direct control over their data and a clean slate when they want one. Works alongside any passive trigger (tab close, timeout) as an additional reset mechanism. Simple to implement and aligns with transparency goals.",
        },
      ],
    },
  ],
  scenarioMatchings: [
    {
      id: "drp-sm-1",
      title: "Data Type Classification",
      activityTitle: "Sort: What Should Bryte Store, Never Store, or Pass Through?",
      instruction: "For each data type, select the category that best describes how Bryte should handle it in Phase 1. Think about what Bryte absolutely needs to function vs. what's too sensitive to touch.",
      buckets: [
        { id: "drp-sm-1-b1", label: "Store Temporarily", color: "blue", description: "Bryte needs this to function during the session or for a short period. Will be cleared based on expiration rules.", examples: ["Current conversation topic"] },
        { id: "drp-sm-1-b2", label: "Never Store", color: "red", description: "Too sensitive to store in any form, even temporarily. Bryte should never retain this data.", examples: ["Full SSN"] },
        { id: "drp-sm-1-b3", label: "Pass to System of Record", color: "green", description: "Bryte processes this data to complete a task but immediately passes it to the HR/payroll system. Bryte itself does not retain it.", examples: ["Updated bank routing number for direct deposit"] },
      ],
      cards: [
        { id: "drp-sm-1-c1", userQuote: "Current conversation topic", contextLabel: "Session context", riskLevel: "low" },
        { id: "drp-sm-1-c2", userQuote: "Incomplete form field entries (e.g., selected dental plan)", contextLabel: "Form draft data", riskLevel: "low" },
        { id: "drp-sm-1-c3", userQuote: "Full Social Security Number", contextLabel: "I-9 verification", riskLevel: "high" },
        { id: "drp-sm-1-c4", userQuote: "Bank account and routing numbers", contextLabel: "Direct deposit setup", riskLevel: "high" },
        { id: "drp-sm-1-c5", userQuote: "Employee's preferred name", contextLabel: "Personalization", riskLevel: "low" },
        { id: "drp-sm-1-c6", userQuote: "Specific medical condition or diagnosis", contextLabel: "Leave request", riskLevel: "high" },
        { id: "drp-sm-1-c7", userQuote: "PTO balance (numeric value)", contextLabel: "PTO inquiry", riskLevel: "medium" },
        { id: "drp-sm-1-c8", userQuote: "The fact that a query was made (without PII)", contextLabel: "Analytics", riskLevel: "low" },
        { id: "drp-sm-1-c9", userQuote: "Updated home address", contextLabel: "Address change", riskLevel: "medium" },
        { id: "drp-sm-1-c10", userQuote: "Salary or pay rate information", contextLabel: "Pay inquiry", riskLevel: "high" },
        { id: "drp-sm-1-c11", userQuote: "Date of birth", contextLabel: "Benefits enrollment", riskLevel: "medium" },
        { id: "drp-sm-1-c12", userQuote: "Confirmation that a PTO request was submitted", contextLabel: "Transaction log", riskLevel: "low" },
      ],
      relatedTalkingPointId: "drp-tp-1",
      responsibility: ["Design", "Product"],
      feedbackPrompt: "Were there any data types you found hard to classify? What made the decision difficult?",
    },
    {
      id: "drp-sm-2",
      title: "Retention Duration Assignment",
      activityTitle: "Assign: How Long Should Each Data Type Persist?",
      instruction: "For each data type that you classified as 'Store Temporarily' in the previous activity, decide how long Bryte should keep it. This connects your sensitivity decisions to concrete persistence rules.",
      buckets: [
        { id: "drp-sm-2-b1", label: "Session Only", color: "blue", description: "Data is cleared when the session ends (however we define 'session'). No persistence beyond the active conversation.", examples: ["Current conversation topic"] },
        { id: "drp-sm-2-b2", label: "Up to 24 Hours", color: "yellow", description: "Data persists for up to 24 hours so users can resume tasks the same day or next morning. Encrypted at rest.", examples: ["Incomplete form field entries"] },
        { id: "drp-sm-2-b3", label: "Until Task Completion", color: "green", description: "Data persists until the related task is completed or explicitly abandoned, regardless of session boundaries. Has a maximum cap (e.g., 7 days).", examples: ["Benefits enrollment progress"] },
      ],
      cards: [
        { id: "drp-sm-2-c1", userQuote: "Current conversation topic", contextLabel: "Session context", riskLevel: "low" },
        { id: "drp-sm-2-c2", userQuote: "Incomplete form field entries (e.g., selected dental plan)", contextLabel: "Form draft data", riskLevel: "low" },
        { id: "drp-sm-2-c3", userQuote: "Employee's preferred name", contextLabel: "Personalization", riskLevel: "low" },
        { id: "drp-sm-2-c4", userQuote: "The fact that a query was made (without PII)", contextLabel: "Analytics", riskLevel: "low" },
        { id: "drp-sm-2-c5", userQuote: "Confirmation that a PTO request was submitted", contextLabel: "Transaction log", riskLevel: "low" },
        { id: "drp-sm-2-c6", userQuote: "Multi-step task progress (e.g., benefits enrollment stage)", contextLabel: "Task resumption", riskLevel: "low" },
      ],
      relatedTalkingPointId: "drp-tp-1",
      responsibility: ["Design", "Product", "Engineering"],
      feedbackPrompt: "Did any of these feel like they need a different duration than the options provided? What would you suggest instead?",
    },
  ],
  referenceDisplays: [
    {
      id: "drp-ref-1",
      title: "Which Agents Handle Sensitive Data?",
      activityTitle: "List: What Data Should Bryte Never Store?",
      description: "Review the agents above. For each one, think about what sensitive data it might encounter during a conversation. Use the notes section to list out every type of data you believe Bryte should never store — even temporarily — in Phase 1.",
      tags: [
        "I-9 Agent",
        "RdyCourseAssistant",
        "Holiday Agent",
        "Leave Agent",
        "RdyWFMTimeSheetChangeRequestAgent",
        "Schedule Agent",
        "Time Off Calendar Agent+Time Off Request Agent",
        "RdyMyPayInfo",
        "RdyEmployeeSetupDirectDeposit",
        "Integrations Agent",
        "Timesheet Agent",
        "Clock Agent",
        "Accruals Agent",
      ],
      relatedTalkingPointId: "drp-tp-2",
      responsibility: ["Design", "Product", "Compliance"],
    },
  ],
  agreeDisagreeStatements: [
    { id: "drp-ad-1", statement: "Bryte should never store any employee data locally, even temporarily. All data should be passed directly to and retrieved from systems of record in real-time, even if it means slower performance.", context: "Consider the trade-off between user experience (faster responses, form resumption) and privacy/security risk of local data storage.", relatedTalkingPointId: "drp-tp-2" },
  ],
  relatedCriteria: [
    "Sensitive data never stored (SSNs, bank details, medical records)",
    "Completed transaction record handling",
    "User data access and deletion requests",
    "Conversation state persistence duration",
    "Incomplete form/task resumption",
    "State encryption for stored data",
  ],
  checklistItems: [
    { label: "Definitive list of data types Bryte will temporarily store (e.g., active conversation context, unfinished form progress) for Phase 1.", orderIndex: 0 },
    { label: "Clear 'never store' list of highly sensitive data elements (e.g., SSN, full bank details, medical records) for Phase 1.", orderIndex: 1 },
    { label: "Agreed on Phase 1 state persistence duration for each stored data type: session-only, 24 hours, or another defined period.", orderIndex: 2 },
    { label: "Defined what constitutes a 'session' (tab close, inactivity timeout, logout, etc.).", orderIndex: 3 },
    { label: "Decision on how Bryte handles completed transaction records — confirm pass-through to system of record with non-sensitive confirmation only.", orderIndex: 4 },
    { label: "Decided whether Bryte will offer to resume incomplete tasks when users return within the persistence window.", orderIndex: 5 },
    { label: "Basic strategy for how any temporarily stored data will be encrypted at rest.", orderIndex: 6 },
  ],
  sampleStickers: [
    { sectionId: "drp-sm-1", content: "SSN should never even pass through Bryte's memory. The I-9 agent should send users directly to the secure portal.", authorName: "Morgan", color: "yellow" },
    { sectionId: "drp-sm-1", content: "PTO balance is retrieved from Workday in real time. No reason for Bryte to cache it.", authorName: "Sam", color: "green" },
    { sectionId: "drp-s3", content: "Just store that the action happened, not the details. 'PTO request submitted on Jan 15' is enough.", authorName: "Alex", color: "orange" },
    { sectionId: "drp-ad-1", content: "Disagree — some temporary storage is essential. Without it, users can't even resume a half-completed form in the same session.", authorName: "Jordan", color: "purple" },
    { sectionId: "drp-ref-1", content: "The I-9 agent definitely touches SSNs and the direct deposit agent handles bank info — both should be on the 'never store' list. Bryte should hand off to the secure portal immediately.", authorName: "Riley", color: "yellow" },
    { sectionId: "drp-s1", content: "24-hour persistence is a must. People get pulled away constantly — making them restart is a bad experience.", authorName: "Jordan", color: "purple" },
    { sectionId: "drp-s1", content: "Session-only is safer for Phase 1. We can add persistence once we have encryption sorted out.", authorName: "Sam", color: "yellow" },
    { sectionId: "drp-s2", content: "If someone started a timesheet fix yesterday, they should be able to finish it today. 24h minimum.", authorName: "Taylor", color: "blue" },
  ],
};

const recoveryEscalationTopic: TopicConfig = {
  id: "recovery-escalation",
  title: "Input Recovery & Caveated Answers",
  subtitle: "How Bryte handles unclear user input, provides qualified information, and recovers from conversational dead ends",
  category: "Recovery & Escalation",
  team: "Design & Product",
  overview:
    "Not every conversation failure is a misroute or system outage — sometimes Bryte needs to recover from situations where the user gives a vague answer, the correct answer isn't what the user expected, or Bryte's information may be outdated. This session focuses on three recovery patterns: handling unclear input during information collection, deciding when to add caveats to answers, and navigating dead ends where the user disputes or is unsatisfied with a correct response.",
  talkingPoints: [
    { id: "re-tp-1", number: 1, text: "When a user provides an unclear or invalid answer to a specific question, how should Bryte respond to clarify or re-ask?" },
    { id: "re-tp-2", number: 2, text: "Should Bryte ever provide answers with caveats (e.g., 'This information may have changed, please verify with HR'), and if so, under what conditions?" },
    { id: "re-tp-3", number: 3, text: "When Bryte gives a correct answer but the user disputes it or says it contradicts what they were told by their manager, how should Bryte respond?" },
  ],
  scenarios: [
    {
      id: "re-s1",
      title: "Timesheet Correction — Invalid Answer Handling",
      activityTitle: "How Should Bryte Handle a Vague Answer?",
      context: "Employee is correcting a timesheet but provides an unclear answer to a specific question.",
      dialogue: [
        { speaker: "user", text: "I need to fix my timesheet for last Tuesday." },
        { speaker: "bryte", text: "What time did you start work on that day?" },
        { speaker: "user", text: "The usual time." },
      ],
      relatedTalkingPointId: "re-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "re-s1-o1", label: "Re-ask with Guidance", phase: "Phase 1", description: "I need a specific time to update your timesheet. What time did you start work last Tuesday? (e.g., 8:00 AM)", clarification: "Re-asks the same question with an example to guide the user." },
        { id: "re-s1-o2", label: "Offer a Default", phase: "Goal", description: "Your usual start time is 8:00 AM based on your recent timesheets. Should I use that, or did you start at a different time?", clarification: "Uses historical data to suggest an answer, reducing friction." },
      ],
    },
    {
      id: "re-s2",
      title: "Outdated Policy Information",
      activityTitle: "Should Bryte Add a Caveat to Potentially Stale Info?",
      context: "An employee asks about the tuition reimbursement policy. Bryte has the answer from its knowledge base, but the policy was last updated 8 months ago and open enrollment is coming up.",
      dialogue: [
        { speaker: "user", text: "How much tuition reimbursement can I get per year?" },
        { speaker: "context", text: "Bryte's knowledge base says $5,250/year, but this data was last synced 8 months ago. Open enrollment starts next month and policy amounts sometimes change." },
      ],
      relatedTalkingPointId: "re-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "re-s2-o1", label: "Answer Without Caveat", phase: "Phase 1", description: "The annual tuition reimbursement limit is $5,250. You can submit reimbursement requests through the Benefits portal.", clarification: "Clean and confident. But if the amount has changed, the user gets wrong information with no warning." },
        { id: "re-s2-o2", label: "Answer With Caveat", phase: "Phase 1", description: "Based on the current policy, the annual tuition reimbursement limit is $5,250. Since open enrollment is coming up, I'd recommend confirming this amount with your HR representative as it may change for the new plan year.", clarification: "Adds a caveat when there's a known risk of staleness. Helpful but may undermine user confidence in Bryte's answers if overused." },
        { id: "re-s2-o3", label: "Answer With Source Date", phase: "Goal", description: "The annual tuition reimbursement limit is $5,250 (last updated: June 2025). With open enrollment starting next month, this amount may be revised. Would you like me to check for any pending policy changes?", clarification: "Transparent about the data freshness and offers to proactively check. Most helpful but requires metadata about when information was last synced." },
      ],
    },
    {
      id: "re-s3",
      title: "User Disputes a Correct Answer",
      activityTitle: "What Should Bryte Do When the User Says 'That's Not What I Was Told'?",
      context: "An employee asks about their PTO carryover limit. Bryte gives the correct policy answer, but the user says their manager told them something different.",
      dialogue: [
        { speaker: "user", text: "How many PTO days can I carry over to next year?" },
        { speaker: "bryte", text: "You can carry over up to 5 unused PTO days to the next calendar year. Any days beyond 5 will be forfeited." },
        { speaker: "user", text: "That can't be right. My manager told me I could carry over 10 days." },
      ],
      relatedTalkingPointId: "re-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "re-s3-o1", label: "Stand Firm With Source", phase: "Phase 1", description: "According to the company PTO policy, the carryover limit is 5 days. If you'd like to discuss this further, I'd recommend reaching out to your HR representative who can clarify any exceptions.", clarification: "Reiterates the policy and directs to HR. Clear but may feel dismissive if the user's manager genuinely communicated something different." },
        { id: "re-s3-o2", label: "Acknowledge the Discrepancy", phase: "Phase 1", description: "I understand — it's confusing when you hear something different. The standard PTO carryover limit in the system is 5 days, but it's possible your team or role has a different arrangement. I'd suggest checking with your HR representative to clarify.", clarification: "Validates the user's concern without backing down from the policy. Acknowledges that exceptions may exist." },
        { id: "re-s3-o3", label: "Offer to Connect With HR", phase: "Goal", description: "The standard policy shows a 5-day carryover limit, but I can see how that conflicts with what your manager shared. Since there may be team-specific arrangements I don't have access to, would you like me to connect you with HR so they can look into your specific situation?", clarification: "Most empathetic approach. Acknowledges the gap between official policy and what the user heard, and proactively offers resolution. Requires escalation infrastructure." },
      ],
    },
    {
      id: "re-s4",
      title: "User Unhappy With a Policy Answer",
      activityTitle: "The Answer Is Correct But the User Doesn't Like It",
      context: "An employee asks about bereavement leave for a close friend. Bryte correctly states the policy only covers immediate family. The user pushes back.",
      dialogue: [
        { speaker: "user", text: "I need bereavement leave. My best friend passed away." },
        { speaker: "bryte", text: "I'm very sorry for your loss. The bereavement leave policy covers immediate family members (spouse, parent, child, sibling, grandparent). Unfortunately, it does not currently include friends." },
        { speaker: "user", text: "That doesn't seem right. We were like family. Is there anything else I can do?" },
      ],
      relatedTalkingPointId: "re-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        { id: "re-s4-o1", label: "Policy Only", phase: "Phase 1", description: "I understand this is a difficult time. Unfortunately, the bereavement leave policy is limited to immediate family members as defined by the company. You may want to speak with your manager about using PTO instead.", clarification: "Sticks to the policy. Direct and honest, but the user may feel unheard when they're already grieving." },
        { id: "re-s4-o2", label: "Suggest Alternatives", phase: "Phase 1", description: "I'm sorry the bereavement policy doesn't cover this situation. Here are some options that might help: you could use PTO days, or speak with your manager about taking unpaid leave. Some managers also have discretion to approve special circumstances.", clarification: "Goes beyond the policy to offer practical alternatives. Doesn't change the answer but gives the user a path forward." },
        { id: "re-s4-o3", label: "Alternatives + HR Connection", phase: "Goal", description: "I hear you, and I'm sorry the current policy doesn't cover this situation. A few options: you could use PTO, or your manager may be able to approve special leave. If you'd like, I can also connect you with HR to discuss whether any exceptions apply — would that help?", clarification: "Most supportive approach. Offers alternatives and an escalation path. Acknowledges the user's feelings while being transparent about the policy." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    { id: "re-ad-1", statement: "Bryte should never add caveats like 'please verify with HR' — if the information isn't reliable enough to state confidently, Bryte shouldn't provide it at all.", context: "Caveats protect users from outdated information, but overusing them undermines trust in the system. Consider whether a caveated answer is better or worse than no answer.", relatedTalkingPointId: "re-tp-2" },
    { id: "re-ad-2", statement: "When a user disputes Bryte's answer by citing their manager, Bryte should always defer to the possibility that the manager is right rather than insisting on the policy.", context: "Managers sometimes communicate team-specific exceptions or informal arrangements that aren't in the official system. But always deferring could make Bryte seem unreliable.", relatedTalkingPointId: "re-tp-3" },
  ],
  relatedCriteria: ["Graceful error recovery", "Input validation and re-prompting", "Information accuracy and freshness", "Conversational dead-end handling"],
  checklistItems: [
    { label: "Define how Bryte re-asks or clarifies when a user provides an unclear or invalid answer during information collection.", orderIndex: 0 },
    { label: "Decide whether Bryte can provide caveated answers or must only provide fully verified information.", orderIndex: 1 },
    { label: "Define the conditions that trigger a caveat (e.g., data age, upcoming policy changes, known exceptions).", orderIndex: 2 },
    { label: "Create response templates for when users dispute a correct answer (stand firm, acknowledge discrepancy, offer HR connection).", orderIndex: 3 },
    { label: "Define how Bryte handles 'the policy doesn't cover my situation' — alternatives to offer and when to escalate.", orderIndex: 4 },
  ],
  sampleStickers: [
    { sectionId: "re-s1", content: "Offering a default from history is so much smoother. Nobody wants to type '8:00 AM' when the bot already knows.", authorName: "Jordan", color: "blue" },
    { sectionId: "re-s1", content: "Re-ask with an example is safer for Phase 1. We might not have historical data for every employee yet.", authorName: "Morgan", color: "green" },
    { sectionId: "re-s2", content: "Source dates on answers would be amazing. Users deserve to know how fresh the data is.", authorName: "Alex", color: "orange" },
    { sectionId: "re-s2", content: "Be careful with caveats. If every answer says 'verify with HR,' users will stop trusting Bryte entirely.", authorName: "Taylor", color: "pink" },
    { sectionId: "re-ad-1", content: "Disagree. A caveated answer is way better than no answer. Users can decide for themselves.", authorName: "Sam", color: "yellow" },
    { sectionId: "re-s3", content: "Always acknowledge the discrepancy. Saying 'the policy says X' when their manager said Y just makes them feel gaslit.", authorName: "Riley", color: "purple" },
    { sectionId: "re-s4", content: "Suggesting alternatives is a must. 'Sorry, policy doesn't cover it' with nothing else is a terrible dead end.", authorName: "Jordan", color: "orange" },
    { sectionId: "re-ad-2", content: "We can't always defer to the manager. Sometimes the manager is wrong, and the employee needs the real answer.", authorName: "Alex", color: "blue" },
  ],
};

const performanceReliabilityTopic: TopicConfig = {
  id: "performance-reliability",
  title: "Delay Communication",
  subtitle: "How Bryte communicates during slow responses",
  category: "Performance & Reliability",
  team: "Engineering",
  linkedDecisionId: "pr-decision-resp-time",
  overview:
    "Users lose trust quickly when an interface feels unresponsive. Since Bryte always displays a thinking indicator, this session focuses on how Bryte communicates during longer-than-expected processing. The goal is to leave with concrete messaging patterns for Phase 1.",
  talkingPoints: [
    { id: "pr-tp-2", number: 1, text: "How should Bryte communicate during longer-than-expected processing — simple wait messages, progressive step-by-step updates, or estimated time remaining?" },
  ],
  scenarios: [
    {
      id: "pr-s1",
      title: "Slow Backend Response",
      activityTitle: "How Should Bryte Handle a 10-Second Processing Delay?",
      context: "A user submits a benefits enrollment and the backend takes 10+ seconds to process. Bryte needs to keep the user informed while the system works.",
      dialogue: [
        { speaker: "user", text: "I'd like to enroll in the Premium health plan." },
        { speaker: "bryte", text: "Processing your enrollment now..." },
        { speaker: "context", text: "10 seconds pass with no visible update." },
      ],
      relatedTalkingPointId: "pr-tp-2",
      responsibility: ["Engineering", "Design"],
      options: [
        { id: "pr-s1-o1", label: "Simple Wait Message", phase: "Phase 1", description: "Your enrollment is being processed. This may take a moment — please don't close this window.", clarification: "Easy to implement and sets expectations. But after 10+ seconds of the same message, users may still wonder if something broke." },
        { id: "pr-s1-o2", label: "Progressive Updates", phase: "Goal", description: "I'm processing your Premium health plan enrollment now. Step 1 of 3: Verifying eligibility... Step 2 of 3: Confirming plan details... Almost done!", clarification: "Real-time progress updates reduce perceived wait time and build confidence. Requires backend to emit step-level events." },
        { id: "pr-s1-o3", label: "Estimated Time Remaining", phase: "Goal", description: "Processing your enrollment — this usually takes about 15 seconds. I'll let you know as soon as it's done.", clarification: "Gives the user a concrete expectation. Risk: if the estimate is wrong, trust drops even further." },
      ],
    },
  ],
  agreeDisagreeStatements: [],
  scenarioMatchings: [],
  relatedCriteria: ["Latency communication", "Delay messaging patterns"],
  checklistItems: [
    { label: "Choose Phase 1 delay messaging pattern (simple wait message vs. estimated time vs. progressive updates).", orderIndex: 0 },
  ],
  sampleStickers: [
    { sectionId: "pr-s1", content: "Progressive updates is a must for anything over 5 seconds. Users hate staring at a spinner.", authorName: "Jordan", color: "orange" },
    { sectionId: "pr-s1", content: "Simple wait message is fine for Phase 1. Progressive updates need backend work that can come later.", authorName: "Taylor", color: "blue" },
  ],
};

const uptimeReliabilityTopic: TopicConfig = {
  id: "uptime-reliability",
  title: "Uptime Targets & Maintenance Communication",
  subtitle: "Reliability targets and how Bryte communicates downtime and degraded performance",
  category: "Performance & Reliability",
  team: "Engineering",
  linkedDecisionId: "pr-decision-uptime",
  overview:
    "Beyond real-time response speed, the team needs to agree on overall service reliability expectations and how Bryte communicates when things aren't working normally. This session covers uptime targets, planned maintenance messaging, and how Bryte differentiates between partial degradation and full outage in its communication to users.",
  talkingPoints: [
    { id: "pr-tp-3", number: 1, text: "What uptime targets should we set for the service, and how should Bryte proactively communicate planned maintenance windows to users who try to interact during downtime?" },
    { id: "pr-tp-4", number: 2, text: "When some agents or backend systems are degraded but others still work, how should Bryte communicate the partial outage — and should it still attempt to help with unaffected topics?" },
  ],
  scenarios: [
    {
      id: "pr-s2",
      title: "User During Scheduled Maintenance",
      activityTitle: "What Should Bryte Say During Planned Downtime?",
      context: "The payroll system is undergoing scheduled maintenance from 2-4 AM. An employee working a late shift opens Bryte at 2:30 AM to check their pay stub.",
      dialogue: [
        { speaker: "user", text: "Can you show me my most recent pay stub?" },
      ],
      relatedTalkingPointId: "pr-tp-3",
      responsibility: ["Engineering", "Design"],
      options: [
        {
          id: "pr-s2-o1",
          label: "Generic Unavailable",
          phase: "Phase 1",
          description: "I'm sorry, but I'm unable to access payroll information right now. Please try again later.",
          clarification: "Simple and low-effort. But 'later' is vague — the user doesn't know if it's 5 minutes or 5 hours.",
        },
        {
          id: "pr-s2-o2",
          label: "Maintenance Window Details",
          phase: "Phase 1",
          description: "The payroll system is currently undergoing scheduled maintenance until 4:00 AM. I won't be able to pull up pay stubs until then. Is there anything else I can help with in the meantime?",
          clarification: "Gives a specific time and offers to help with other topics. Requires integration with a maintenance schedule.",
        },
        {
          id: "pr-s2-o3",
          label: "Proactive Notice + Redirect",
          phase: "Goal",
          description: "Heads up — the payroll system is in a maintenance window right now (back at 4:00 AM). I can't pull pay stubs at the moment, but I can help with benefits, time off, or scheduling questions. Or I can send you a reminder when payroll is back online.",
          clarification: "Most helpful approach. Proactively redirects to available services and offers a follow-up notification. Requires maintenance-awareness and notification infrastructure.",
        },
      ],
    },
    {
      id: "pr-s3",
      title: "Partial System Degradation",
      activityTitle: "Some Agents Work, Others Don't — What Does Bryte Say?",
      context: "The benefits enrollment system is experiencing intermittent failures, but time-off, payroll lookups, and all other agents are working normally. A user asks about benefits.",
      dialogue: [
        { speaker: "user", text: "I want to change my dental plan." },
        { speaker: "context", text: "The benefits enrollment API is returning 503 errors intermittently — about 50% of requests fail." },
      ],
      relatedTalkingPointId: "pr-tp-4",
      responsibility: ["Engineering", "Design"],
      options: [
        {
          id: "pr-s3-o1",
          label: "Transparent About the Issue",
          phase: "Phase 1",
          description: "I'm having some trouble connecting to the benefits system right now. You might experience slower responses or errors. Would you like to try, or should I help you with something else?",
          clarification: "Honest about the degradation without overpromising. Lets the user decide whether to proceed or switch topics.",
        },
        {
          id: "pr-s3-o2",
          label: "Try Silently, Report on Failure",
          phase: "Phase 1",
          description: "Bryte attempts the request without mentioning the degradation. If it fails, it says: 'I wasn't able to process your dental plan change right now — the benefits system is experiencing some issues. Want me to try again, or can I help with something else?'",
          clarification: "Avoids alarming the user unnecessarily (50% of requests still work). But if it fails, the user waited for nothing.",
        },
        {
          id: "pr-s3-o3",
          label: "Offer Queued Request",
          phase: "Goal",
          description: "The benefits system is experiencing intermittent issues right now. I can queue your dental plan change and process it automatically once the system stabilizes — you'll get a confirmation when it's done. Or I can try right now if you'd prefer.",
          clarification: "Most sophisticated approach. Requires a request queue and notification system. Best user experience but highest engineering cost.",
        },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "pr-ad-2",
      statement: "Bryte should always attempt to help with unaffected topics during a partial outage rather than showing a blanket 'system unavailable' message.",
      activityTitle: "Should Bryte Stay Partially Available?",
      context: "During partial outages, a blanket unavailable message is simpler to implement but turns away users who could have been helped. Staying partially available is better for users but adds complexity — Bryte needs to know which systems are healthy and communicate limitations clearly.",
      relatedTalkingPointId: "pr-tp-4",
      responsibility: ["Engineering", "Design"],
    },
  ],
  scenarioMatchings: [
    {
      id: "pr-sm-2",
      title: "Classify Outage Communication",
      activityTitle: "Sort: What Message Should Users See?",
      instruction: "For each outage scenario, decide what type of communication is appropriate. Consider the severity, expected duration, and whether the user can still get value from Bryte.",
      relatedTalkingPointId: "pr-tp-3",
      responsibility: ["Engineering", "Design"],
      buckets: [
        {
          id: "pr-sm-2-b1",
          label: "Proactive Banner",
          color: "amber",
          description: "Show a notice before the user even asks — a banner or greeting message that mentions the issue upfront.",
          examples: ["Scheduled maintenance with known window"],
        },
        {
          id: "pr-sm-2-b2",
          label: "On-Demand Notice",
          color: "sky",
          description: "Only mention the issue when the user tries to use the affected feature. Don't surface it proactively.",
          examples: ["Single agent intermittently slow"],
        },
        {
          id: "pr-sm-2-b3",
          label: "Full Unavailable Page",
          color: "rose",
          description: "Replace Bryte's interface entirely with a maintenance page. The user can't interact at all.",
          examples: ["Complete platform outage"],
        },
      ],
      cards: [
        { id: "pr-sm-2-c1", userQuote: "Scheduled payroll maintenance, 2-4 AM Saturday, announced 3 days in advance", contextLabel: "Planned maintenance", riskLevel: "low", detail: "Pre-announced downtime with a known window. Only payroll features are affected; other agents work normally." },
        { id: "pr-sm-2-c2", userQuote: "Benefits enrollment API returning errors for 20% of requests", contextLabel: "Intermittent degradation", riskLevel: "medium", detail: "One backend system is partially failing. Most other features work fine. No ETA for resolution." },
        { id: "pr-sm-2-c3", userQuote: "Entire database cluster is down — no agents can process any requests", contextLabel: "Full outage", riskLevel: "high", detail: "Nothing works. All user requests will fail. Engineering is actively investigating." },
        { id: "pr-sm-2-c4", userQuote: "Time-off system is slow (8-second responses instead of usual 2 seconds) but still functional", contextLabel: "Performance degradation", riskLevel: "low", detail: "The system works but is noticeably slower than normal. Users may notice delays but will eventually get their answers." },
        { id: "pr-sm-2-c5", userQuote: "Emergency security patch requires 15-minute restart during business hours", contextLabel: "Unplanned brief outage", riskLevel: "high", detail: "Unexpected but short. All systems will be down. Users currently mid-conversation will be interrupted." },
        { id: "pr-sm-2-c6", userQuote: "Third-party I-9 verification service is down but all internal systems work", contextLabel: "External dependency failure", riskLevel: "medium", detail: "Only affects the I-9 agent. All other agents and features work normally. Resolution depends on the third party." },
      ],
      feedbackPrompt: "Were there scenarios where the team disagreed on the communication approach? What factors made those decisions harder?",
      debriefPrompts: [
        { id: "pr-sm-2-dp1", prompt: "A proactive banner is appropriate when ___.", placeholder: "e.g., the outage is planned and affects a large portion of users" },
        { id: "pr-sm-2-dp2", prompt: "A full unavailable page should only be used when ___.", placeholder: "e.g., no functionality is available at all" },
      ],
    },
  ],
  relatedCriteria: ["Uptime and availability targets", "Maintenance communication", "Graceful degradation under load", "Partial outage handling"],
  checklistItems: [
    { label: "Set uptime target for the service (e.g., 99.5%, 99.9%) and define how it's measured.", orderIndex: 0 },
    { label: "Define maintenance communication templates (planned downtime greeting, per-feature notice, full outage page).", orderIndex: 1 },
    { label: "Decide whether Bryte stays partially available during partial outages or shows a blanket unavailable message.", orderIndex: 2 },
    { label: "Classify each outage type into the appropriate communication strategy (proactive banner, on-demand notice, full page).", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "pr-s2", content: "Maintenance window details are a must. 'Try again later' with no timeframe is a terrible experience.", authorName: "Jordan", color: "orange" },
    { sectionId: "pr-s2", content: "Generic unavailable is fine for Phase 1. We can add maintenance-awareness once we have the infrastructure.", authorName: "Morgan", color: "green" },
    { sectionId: "pr-s3", content: "Try silently first — no need to alarm users if the request might actually work.", authorName: "Taylor", color: "blue" },
    { sectionId: "pr-s3", content: "Be upfront about issues. Users hate finding out something is broken after they've already waited.", authorName: "Alex", color: "pink" },
    { sectionId: "pr-ad-2", content: "Definitely stay partially available. A blanket 'unavailable' message when 90% of features work is wasteful.", authorName: "Sam", color: "yellow" },
    { sectionId: "pr-sm-2", content: "The emergency patch scenario is the hardest — we need a playbook for mid-conversation interruptions.", authorName: "Riley", color: "purple" },
  ],
};

const questionGroupingTopic: TopicConfig = {
  id: "question-grouping",
  title: "Question Collection Strategy",
  subtitle: "Confirming how Bryte collects information from employees in Phase 1",
  category: "Conversation Flow",
  team: "Design & Product",
  linkedDecisionId: "d9c3f4a5-6b78-9012-cdef-012345678901",
  overview:
    "Our framework recommends that Phase 1 Bryte asks follow-up questions one at a time rather than grouping them. Before defining the details, we need the team to confirm this approach is right. Then we'll work through the specifics: how Bryte sequences questions, acknowledges answers, handles multi-answer input, and communicates when all information has been collected.",
  talkingPoints: [
    { id: "qg-tp-1", number: 1, text: "The framework recommends one question per message in Phase 1. Do we agree with this approach, or are there cases where grouping closely related questions (like start date and end date) makes more sense even initially?" },
    { id: "qg-tp-2", number: 2, text: "After each user answer, should Bryte acknowledge the answer before asking the next question, or simply move on to the next question immediately?" },
    { id: "qg-tp-3", number: 3, text: "If a user provides answers to multiple questions in a single message, how should Bryte process and respond to this in Phase 1?" },
    { id: "qg-tp-4", number: 4, text: "How does Bryte clearly communicate that it has collected all necessary information for a specific request before taking action?" },
  ],
  scenarios: [
    {
      id: "qg-s1",
      title: "PTO Request",
      activityTitle: "One at a time vs. Minimal Grouping",
      context: "Employee wants to request PTO. Bryte needs start date, end date, and reason. Compare strictly asking one question per message vs. grouping closely related fields together.",
      dialogue: [
        { speaker: "user", text: "I want to request PTO." },
        { speaker: "bryte", text: "What is your start date?" },
        { speaker: "user", text: "Next Monday." },
        { speaker: "bryte", text: "What is your end date?" },
        { speaker: "user", text: "Next Friday." },
        { speaker: "bryte", text: "What is the reason for your request?" },
        { speaker: "user", text: "Vacation." },
      ],
      relatedTalkingPointId: "qg-tp-1",
      responsibility: ["Design", "Product"],
      options: [
        { id: "qg-s1-o1", label: "Strict One-at-a-Time", cardLabel: "Strict One-at-a-Time (see above example)", phase: "Phase 1", description: "Always ask exactly one question per message. Start date, then end date, then reason \u2014 each in its own turn.", clarification: "Simple and predictable. Every question gets its own turn, making it easy to build and test. But adds more back-and-forth for the user." },
        { id: "qg-s1-o2", label: "Group Related Fields", cardLabel: "Group Related Fields (see above example)", phase: "Phase 1", description: "Group closely related questions together (e.g., 'What are your start and end dates?') while keeping unrelated questions separate.", clarification: "Feels more natural for obvious pairs like dates, but requires logic to decide what should be grouped and what shouldn't." },
      ],
    },
    {
      id: "qg-s2",
      title: "PTO Request — Acknowledge or Move On",
      activityTitle: "Acknowledge or Move On",
      context: "Assuming one-at-a-time, should Bryte acknowledge each answer before asking the next question?",
      dialogue: [
        { speaker: "user", text: "I want to request PTO." },
        { speaker: "bryte", text: "What is your start date?" },
        { speaker: "user", text: "Next Monday." },
        { speaker: "bryte", text: "Got it, next Monday. What is your end date?" },
        { speaker: "user", text: "Next Friday." },
        { speaker: "bryte", text: "Thanks. And what is the reason for your request?" },
        { speaker: "user", text: "Vacation." },
      ],
      relatedTalkingPointId: "qg-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        { id: "qg-s2-o1", label: "Acknowledge & Ask", phase: "Phase 1", description: "Briefly confirm each answer before asking the next question (e.g., 'Got it, next Monday. What is your end date?').", clarification: "Feels more conversational and reassures the user their answer was captured, but adds slightly more text per turn." },
        { id: "qg-s2-o2", label: "Just Ask Next", phase: "Phase 1", description: "Skip the acknowledgment and immediately ask the next question (e.g., after 'Next Monday' just respond 'What is your end date?').", clarification: "Faster and more efficient, but may feel abrupt or leave the user unsure if their answer was received." },
      ],
    },
    {
      id: "qg-s3",
      title: "User Provides Multiple Answers at Once",
      activityTitle: "Multi-Answer Handling",
      context: "Employee volunteers multiple pieces of information in a single message during a PTO request.",
      dialogue: [
        { speaker: "user", text: "I want to take PTO." },
        { speaker: "bryte", text: "What is your start date?" },
        { speaker: "user", text: "My start date is tomorrow and end date is Friday for vacation." },
      ],
      relatedTalkingPointId: "qg-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "qg-s3-o1",
          label: "Extract All & Confirm",
          phase: "Phase 1",
          description: "Extract all provided answers (start date, end date, reason), confirm them back to the user, and skip the remaining questions.",
          clarification: "Efficient and respects the user's time when they provide extra info.",
          exampleDialogue: [
            { speaker: "bryte", text: "Got it — I captured: Start date: tomorrow, End date: Friday, Reason: Vacation. Does that look right?" },
            { speaker: "user", text: "Yes" },
            { speaker: "bryte", text: "Will this be a full-day or partial-day request?" },
          ],
        },
        {
          id: "qg-s3-o2",
          label: "Extract All & Continue",
          phase: "Phase 1",
          description: "Extract the provided answers silently and only ask about any remaining missing fields, without re-confirming what was already given.",
          clarification: "Even faster, but the user may not realize their answers were captured.",
          exampleDialogue: [
            { speaker: "bryte", text: "Will this be a full-day or partial-day request?" },
          ],
        },
      ],
    },
    {
      id: "qg-s4",
      title: "All Information Collected",
      activityTitle: "Signaling Collection Is Complete",
      context: "Bryte has finished collecting all the required information for a PTO request (start date, end date, reason, full/partial day). How should it signal to the user that it has everything it needs? (Note: the separate question of how to confirm before submitting is covered in the Confirmation Criteria discussion.)",
      dialogue: [
        { speaker: "user", text: "I want to request PTO." },
        { speaker: "bryte", text: "What is your start date?" },
        { speaker: "user", text: "Next Monday." },
        { speaker: "bryte", text: "Got it. What is your end date?" },
        { speaker: "user", text: "Next Friday." },
        { speaker: "bryte", text: "Got it. What is the reason for your request?" },
        { speaker: "user", text: "Vacation." },
        { speaker: "bryte", text: "Got it. Will this be a full-day or partial-day request?" },
        { speaker: "user", text: "Full day." },
      ],
      relatedTalkingPointId: "qg-tp-4",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "qg-s4-o1",
          label: "Recap What Was Collected",
          phase: "Phase 1",
          description: "Bryte recaps all the information it collected so the user can see everything in one place before the next step.",
          clarification: "Gives the user a clear signal that collection is done and a chance to spot mistakes before moving to the confirmation step.",
          exampleDialogue: [
            { speaker: "bryte", text: "Here's what I have: PTO from Monday to Friday, full day, for Vacation. Let me get that ready for you." },
          ],
        },
        {
          id: "qg-s4-o2",
          label: "Move Straight to Next Step",
          phase: "Phase 1",
          description: "Bryte doesn't recap — it moves directly to the confirmation or action step once all fields are collected.",
          clarification: "Faster, but the user may not realize collection is finished. The confirmation step (covered separately) would still catch mistakes.",
          exampleDialogue: [
            { speaker: "bryte", text: "Great, I have everything I need. One moment while I prepare your request." },
          ],
        },
      ],
    },
  ],
  referenceDisplays: [
    {
      id: "qg-ref-1",
      title: "Which Agents Need Question Grouping?",
      activityTitle: "Agents That Need Question Grouping",
      description: "Not all agents collect multiple pieces of information. Review the agents below and identify which ones need to ask employees multiple questions to complete a task. For those agents, list the questions they need to ask and decide how to group or sequence them. For example, the Time Off Request Agent collects start date, end date, leave type, and reason — should these be asked one at a time, or can related fields be grouped?",
      tags: [
        "I-9 Agent",
        "RdyCourseAssistant",
        "Holiday Agent",
        "Leave Agent",
        "RdyWFMTimeSheetChangeRequestAgent",
        "Schedule Agent",
        "Time Off Calendar Agent+Time Off Request Agent",
        "RdyMyPayInfo",
        "RdyEmployeeSetupDirectDeposit",
        "Integrations Agent",
        "Timesheet Agent",
        "Clock Agent",
        "Accruals Agent",
      ],
      relatedTalkingPointId: "qg-tp-1",
      responsibility: ["Design"],
    },
  ],
  agreeDisagreeStatements: [],
  relatedCriteria: [
    "Questions grouped by topic: Phase 1='No - asks questions as they come up'",
    "Answer acknowledgment in multi-turn collection: Phase 1='Brief acknowledgment before next question'",
  ],
  checklistItems: [
    { label: "Team confirms whether Phase 1 will use strict one-at-a-time or allow minimal grouping of closely related fields.", orderIndex: 0 },
    { label: "Agreement on whether Bryte acknowledges each answer before asking the next question.", orderIndex: 1 },
    { label: "Defined strategy for how Bryte will respond if a user provides answers to multiple questions in a single turn.", orderIndex: 2 },
    { label: "Agreement on how Bryte communicates that all required information has been collected before taking action.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "qg-s1", content: "Start date and end date separately feels tedious. Could we at least group obvious pairs?", authorName: "Sam", color: "green" },
    { sectionId: "qg-s1", content: "Strict one-at-a-time is simpler to build and test. We can always add grouping later in Goal.", authorName: "Morgan", color: "yellow" },
    { sectionId: "qg-s2", content: "A quick 'Got it' before the next question makes it feel like a conversation, not an interrogation.", authorName: "Taylor", color: "blue" },
    { sectionId: "qg-ref-1", content: "I'd push back on 'never.' Asking dates one at a time is going to feel clunky in user testing.", authorName: "Alex", color: "pink" },
  ],
};

const confirmationCriteriaTopic: TopicConfig = {
  id: "confirmation-criteria",
  title: "Confirmation Criteria & Patterns",
  subtitle: "When Bryte asks for confirmation and how those prompts look",
  category: "Conversation Flow",
  team: "Design & Product",
  linkedDecisionId: "758651d2-bcf0-4493-92ad-b1ebc1fcb7fe",
  overview:
    "For Phase 1, we need to decide precisely when Bryte should ask for a user's confirmation before performing an action, and how those confirmation prompts will appear. Our framework already states that read-only queries return data immediately without confirmation — but actions that modify data need clear rules. This session will produce the specific triggers, phrasing templates, and fallback behavior for confirmation prompts so the experience is safe, consistent, and predictable from day one.",
  talkingPoints: [
    { id: "cc-tp-3", number: 1, text: "What reusable phrasing templates should Bryte use for confirmation prompts?" },
    { id: "cc-tp-1", number: 2, text: "Which Phase 1 actions require explicit user confirmation before proceeding? Let's list every action that submits or changes data (e.g., updating direct deposit, updating an address, canceling a report)." },
    { id: "cc-tp-2", number: 3, text: "What is the standard confirmation format and interaction pattern for Phase 1? Should it be a 'Yes/No' button pair, a text prompt expecting 'Yes' or 'No', or something else?" },
    { id: "cc-tp-4", number: 4, text: "How should Bryte respond when a user declines a confirmation ('No') or gives an ambiguous response (e.g., 'I'm not sure', 'maybe')?" },
    { id: "cc-tp-5", number: 5, text: "Where in the conversation flow should the confirmation prompt appear — immediately before the final action, after summarizing all details, or at another point?" },
  ],
  scenarios: [
    {
      id: "cc-s1",
      title: "Updating Direct Deposit",
      activityTitle: "Confirmation Before Updating Direct Deposit",
      context: "User has provided all required information to change their direct deposit bank account. Bryte needs to confirm before saving.",
      dialogue: [
        { speaker: "user", text: "I need to update my direct deposit information." },
        { speaker: "bryte", text: "Sure! What's the new bank name?" },
        { speaker: "user", text: "First National Bank." },
        { speaker: "bryte", text: "Got it. And the account number and routing number?" },
        { speaker: "user", text: "Account 7890, routing 111000025." },
      ],
      relatedTalkingPointId: "cc-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "cc-s1-o1",
          label: "Summary + Explicit Confirm",
          phase: "Phase 1",
          description: "Bryte summarizes all details and asks for explicit confirmation before saving.",
          clarification: "Safe and transparent — the user sees exactly what will be saved and has a chance to correct mistakes.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm about to update your direct deposit to First National Bank, account ending in 7890, routing 111000025. Should I go ahead?" },
            { speaker: "user", text: "Yes" },
            { speaker: "bryte", text: "Done! Your direct deposit information has been updated. Changes will take effect next pay cycle." },
          ],
        },
        {
          id: "cc-s1-o2",
          label: "Inline Confirm (Yes/No Buttons)",
          phase: "Phase 1",
          description: "Bryte presents the summary with clickable Yes/No buttons instead of waiting for a typed response.",
          clarification: "Reduces friction by removing the need to type a response. Clear visual affordance for the action.",
          exampleDialogue: [
            { speaker: "bryte", text: "Ready to update: Direct deposit → First National Bank, account ending in 7890. [Yes, update] [No, cancel]" },
          ],
        },
      ],
    },
    {
      id: "cc-s2",
      title: "Confirming an Address Update",
      activityTitle: "Confirmation Before Updating Address",
      context: "User wants to update their home address. Bryte has collected the new address and needs to confirm before making the change.",
      dialogue: [
        { speaker: "user", text: "I need to update my home address." },
        { speaker: "bryte", text: "What is your new address?" },
        { speaker: "user", text: "123 Main St, Anytown, CA 90210." },
      ],
      relatedTalkingPointId: "cc-tp-3",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "cc-s2-o1",
          label: "Template A: 'I'm about to...'",
          phase: "Phase 1",
          description: "Uses the 'I'm about to [action]' phrasing template for consistency.",
          clarification: "Action-oriented phrasing that makes it clear what Bryte is about to do.",
          exampleDialogue: [
            { speaker: "bryte", text: "I'm about to update your home address to 123 Main St, Anytown, CA 90210. Should I go ahead?" },
            { speaker: "user", text: "Yes" },
            { speaker: "bryte", text: "Your address has been updated." },
          ],
        },
        {
          id: "cc-s2-o2",
          label: "Template B: 'Just to confirm...'",
          phase: "Phase 1",
          description: "Uses the 'Just to confirm, you want me to [action]' phrasing template.",
          clarification: "Softer phrasing that feels more conversational and less transactional.",
          exampleDialogue: [
            { speaker: "bryte", text: "Just to confirm, you want me to update your home address to 123 Main St, Anytown, CA 90210?" },
            { speaker: "user", text: "Yes, that's correct." },
            { speaker: "bryte", text: "Done — your home address has been updated." },
          ],
        },
        {
          id: "cc-s2-o3",
          label: "Template C: 'Here's what I'll do...'",
          phase: "Phase 1",
          description: "Uses the 'Here's what I'll do: [action]. Does that look right?' phrasing template.",
          clarification: "Summarize-and-verify style — lays out the plan clearly and invites the user to check the details before proceeding.",
          exampleDialogue: [
            { speaker: "bryte", text: "Here's what I'll do: update your home address to 123 Main St, Anytown, CA 90210. Does that look right?" },
            { speaker: "user", text: "Yes, that's right." },
            { speaker: "bryte", text: "All set — your home address has been updated." },
          ],
        },
        {
          id: "cc-s2-o4",
          label: "Template D: 'Got it — I'll...'",
          phase: "Phase 1",
          description: "Uses the 'Got it — I'll [action]. Sound good?' phrasing template.",
          clarification: "Casual and conversational — feels like talking to a helpful colleague rather than a system.",
          exampleDialogue: [
            { speaker: "bryte", text: "Got it — I'll update your home address to 123 Main St, Anytown, CA 90210. Sound good?" },
            { speaker: "user", text: "Sounds good!" },
            { speaker: "bryte", text: "Done! Your home address has been updated." },
          ],
        },
      ],
    },
    {
      id: "cc-s3",
      title: "Canceling an Open Expense Report",
      activityTitle: "Handling a 'No' Response",
      context: "User wants to cancel an expense report. Bryte confirms, but the user declines. How does Bryte respond?",
      dialogue: [
        { speaker: "user", text: "Cancel my open expense report." },
        { speaker: "bryte", text: "You have an expense report submitted on May 1st for $150. Are you sure you want to cancel this report?" },
        { speaker: "user", text: "No, actually keep it." },
      ],
      relatedTalkingPointId: "cc-tp-4",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "cc-s3-o1",
          label: "Acknowledge & Move On",
          phase: "Phase 1",
          description: "Bryte confirms the action was not taken and asks if there's anything else.",
          clarification: "Clean and simple — no lingering confusion about whether the action happened.",
          exampleDialogue: [
            { speaker: "bryte", text: "Understood. Your expense report remains active. Is there anything else I can help with?" },
          ],
        },
        {
          id: "cc-s3-o2",
          label: "Acknowledge & Offer Alternative",
          phase: "Goal",
          description: "Bryte confirms the action was not taken and proactively offers related options the user might want.",
          clarification: "Goes beyond the immediate request to anticipate what the user might need next.",
          exampleDialogue: [
            { speaker: "bryte", text: "No problem — your expense report stays active. Would you like to update it instead, or is there something else I can help with?" },
          ],
        },
      ],
    },
    {
      id: "cc-s4",
      title: "Ambiguous Confirmation Response",
      activityTitle: "Handling Ambiguous Responses",
      context: "Bryte asks for confirmation to submit a timesheet correction, but the user gives an unclear response.",
      dialogue: [
        { speaker: "bryte", text: "I'm about to update your timesheet for last Tuesday to show 8 AM – 4 PM. Should I go ahead?" },
        { speaker: "user", text: "I think so... maybe?" },
      ],
      relatedTalkingPointId: "cc-tp-4",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "cc-s4-o1",
          label: "Re-prompt Clearly",
          phase: "Phase 1",
          description: "Bryte recognizes the ambiguity and asks again with a clear yes/no framing.",
          clarification: "Safe approach — never proceed on an unclear answer. Asks one more time before giving up.",
          exampleDialogue: [
            { speaker: "bryte", text: "I want to make sure — should I update your timesheet to 8 AM – 4 PM for last Tuesday? Please reply Yes or No." },
          ],
        },
        {
          id: "cc-s4-o2",
          label: "Default to No & Explain",
          phase: "Phase 1",
          description: "Bryte defaults to not taking the action and explains why, giving the user a chance to try again.",
          clarification: "Errs on the side of caution. The user can always re-initiate if they want to proceed.",
          exampleDialogue: [
            { speaker: "bryte", text: "Since I wasn't sure, I haven't made any changes. If you'd like to update your timesheet, just say 'Yes, update it' and I'll take care of it." },
          ],
        },
      ],
    },
    {
      id: "cc-s5",
      title: "Submitting a PTO Request (Multi-Step)",
      activityTitle: "When Should Bryte Confirm?",
      context: "User is requesting PTO, which involves collecting multiple pieces of information (dates, hours, manager approval). At what point in this multi-step flow should Bryte present the confirmation prompt?",
      dialogue: [
        { speaker: "user", text: "I need to request PTO for next week." },
        { speaker: "bryte", text: "Sure! What dates would you like off?" },
        { speaker: "user", text: "Monday through Friday." },
        { speaker: "bryte", text: "That's June 5–9. How many hours per day?" },
        { speaker: "user", text: "8 hours each day, so 40 total." },
      ],
      relatedTalkingPointId: "cc-tp-5",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "cc-s5-o1",
          label: "Confirm After Full Summary",
          phase: "Phase 1",
          description: "Bryte collects all required information first, then presents a complete summary and asks for confirmation before submitting.",
          clarification: "The user sees everything in one place before committing. Reduces errors because all details are visible together, but the user has to wait until the end to review.",
          exampleDialogue: [
            { speaker: "bryte", text: "Here's your PTO request summary: June 5–9, 40 hours total, manager: Dana Lee. Should I submit this?" },
            { speaker: "user", text: "Yes, submit it." },
            { speaker: "bryte", text: "Done! Your PTO request has been submitted." },
          ],
        },
        {
          id: "cc-s5-o2",
          label: "Confirm at Each Step",
          phase: "Goal",
          description: "Bryte confirms each piece of information as it's collected, then does a final confirmation before submitting.",
          clarification: "Catches mistakes early — the user can correct details as they go. But it may feel slow and repetitive for simple requests.",
          exampleDialogue: [
            { speaker: "bryte", text: "Got it — June 5–9 at 8 hours per day. That's 40 hours total. Does that look right?" },
            { speaker: "user", text: "Yes." },
            { speaker: "bryte", text: "Your manager on file is Dana Lee. Ready to submit?" },
            { speaker: "user", text: "Yes, go ahead." },
            { speaker: "bryte", text: "Done! Your PTO request has been submitted." },
          ],
        },
        {
          id: "cc-s5-o3",
          label: "Confirm Only Right Before Submission",
          phase: "Phase 1",
          description: "Bryte skips the detailed summary and asks a simple 'Should I submit?' right before taking the final action.",
          clarification: "Fast and lightweight — gets the job done quickly. But the user doesn't get a chance to review all the details together, which could lead to mistakes going unnoticed.",
          exampleDialogue: [
            { speaker: "bryte", text: "All set — should I submit your PTO request now?" },
            { speaker: "user", text: "Yes." },
            { speaker: "bryte", text: "Done! Your PTO request has been submitted for June 5–9." },
          ],
        },
      ],
    },
  ],
  referenceDisplays: [],
  scenarioMatchings: [],
  agreeDisagreeStatements: [
    {
      id: "cc-ad-1",
      statement: "Every action that modifies data should require explicit user confirmation in Phase 1 — no exceptions, even for simple single-field updates.",
      activityTitle: "Always Confirm Write Actions?",
      context: "Consider whether confirming every single write action builds trust and prevents mistakes, or whether it creates unnecessary friction for simple, low-risk changes.",
      relatedTalkingPointId: "cc-tp-1",
      responsibility: ["Product", "Design"],
      dialogue: [
        { speaker: "user", text: "Update my phone number to 555-0123." },
        { speaker: "bryte", text: "Just to confirm, you want me to update your phone number to 555-0123?" },
        { speaker: "user", text: "Yes." },
        { speaker: "bryte", text: "Done — your phone number has been updated." },
      ],
    },
    {
      id: "cc-ad-4",
      statement: "When a user clearly says 'No' or provides a correction during a confirmation prompt, Bryte should re-prompt with the corrected information rather than canceling the action entirely.",
      activityTitle: "How Should Bryte Handle a Clear 'No'?",
      context: "If the user declines or corrects a detail, should Bryte adapt and re-confirm with the updated info, or should it cancel and wait for the user to start over? Re-prompting is smoother, but canceling is safer.",
      relatedTalkingPointId: "cc-tp-4",
      responsibility: ["Product", "Design"],
      dialogue: [
        { speaker: "user", text: "Update my phone number to 555-0123." },
        { speaker: "bryte", text: "Just to confirm, you want me to update your phone number to 555-0123?" },
        { speaker: "user", text: "No, actually it should be 555-0124." },
        { speaker: "bryte", text: "Got it. Want me to update your phone number to 555-0124 instead?" },
        { speaker: "user", text: "Yes." },
        { speaker: "bryte", text: "Done — your phone number has been updated to 555-0124." },
      ],
    },
    {
      id: "cc-ad-5",
      statement: "Read-only queries (like checking a balance or looking up a policy) should never require a confirmation step — Bryte should return the information immediately.",
      activityTitle: "Skip Confirmation for Read-Only?",
      context: "The framework already states that read-only queries return data immediately. This activity confirms the group is aligned on that boundary — only actions that change data need a confirmation prompt.",
      relatedTalkingPointId: "cc-tp-1",
      responsibility: ["Product", "Design"],
      dialogue: [
        { speaker: "user", text: "What's my phone number on file?" },
        { speaker: "bryte", text: "Your phone number on file is 555-0100." },
      ],
    },
    {
      id: "cc-ad-2",
      statement: "If a user gives an ambiguous response to a confirmation prompt (like 'I guess' or 'maybe'), Bryte should always default to NOT taking the action rather than re-asking.",
      activityTitle: "Default to No on Ambiguity?",
      context: "Should Bryte err on the side of safety by canceling, or should it give the user another chance to clearly confirm? Defaulting to 'no' prevents accidental actions but may frustrate users who intended to say yes.",
      relatedTalkingPointId: "cc-tp-4",
      responsibility: ["Product", "Design"],
    },
    {
      id: "cc-ad-3",
      statement: "Bryte should use a single, consistent confirmation phrasing template across all flows rather than varying the language per action type.",
      activityTitle: "One Template or Many?",
      context: "Consistency makes Bryte predictable and easier to build, but varying phrasing per context might feel more natural. For example, 'I'm about to submit your PTO request' vs. 'Just to confirm, you want me to cancel your expense report' — should these follow the same template?",
      relatedTalkingPointId: "cc-tp-3",
      responsibility: ["Design"],
    },
  ],
  relatedCriteria: [
    "Read-only queries return data immediately",
    "Confirmation before data-modifying actions",
    "Graceful handling of declined confirmations",
    "Consistent confirmation phrasing",
  ],
  checklistItems: [
    { label: "Confirmed list of all Phase 1 actions requiring explicit user confirmation.", orderIndex: 0 },
    { label: "Defined standard confirmation format and interaction pattern for Phase 1 (e.g., Yes/No buttons, text prompt).", orderIndex: 1 },
    { label: "Agreed upon 1–2 reusable phrasing templates for confirmation prompts.", orderIndex: 2 },
    { label: "Established consistent Phase 1 fallback behavior for 'No' or ambiguous confirmation responses.", orderIndex: 3 },
  ],
  sampleStickers: [
    { sectionId: "cc-s1", content: "Summary + explicit confirm is a must for anything that submits data. Users need to see what they're approving.", authorName: "Morgan", color: "yellow" },
    { sectionId: "cc-s1", content: "Yes/No buttons would be much faster than waiting for typed responses. Less room for ambiguity too.", authorName: "Jordan", color: "blue" },
    { sectionId: "cc-s2", content: "I prefer 'I'm about to...' — it's more direct and clearly signals that an action is about to happen.", authorName: "Alex", color: "green" },
    { sectionId: "cc-s2", content: "'Just to confirm' feels warmer. 'I'm about to' sounds like a warning.", authorName: "Taylor", color: "pink" },
    { sectionId: "cc-s3", content: "Acknowledge & move on is the right approach for Phase 1. Keep it simple.", authorName: "Sam", color: "yellow" },
    { sectionId: "cc-s4", content: "Re-prompt once is fair. If they're still unclear after that, default to no action.", authorName: "Morgan", color: "orange" },
    { sectionId: "cc-ad-1", content: "Agree for Phase 1. Better safe than sorry — we can relax this for low-risk actions later.", authorName: "Sarah", color: "purple" },
    { sectionId: "cc-ad-2", content: "Disagree. Re-asking once is better than canceling. 'Maybe' isn't a 'no' — it's a 'help me decide.'", authorName: "Mike", color: "blue" },
    { sectionId: "cc-ad-4", content: "Re-prompting with the correction is the right call. Canceling and making them start over would be frustrating.", authorName: "Sarah", color: "yellow" },
    { sectionId: "cc-ad-4", content: "What if the user just says 'No' without a correction? We need a clear path for that too.", authorName: "Alex", color: "green" },
    { sectionId: "cc-ad-5", content: "Agree. Adding a confirmation step to a simple lookup would feel bizarre to the user.", authorName: "Jordan", color: "blue" },
    { sectionId: "cc-ad-5", content: "Clear line: reading data = no confirmation, changing data = always confirm.", authorName: "Taylor", color: "pink" },
    { sectionId: "cc-s5", content: "Full summary at the end is the safest bet for Phase 1. Let the user see everything before committing.", authorName: "Sarah", color: "yellow" },
    { sectionId: "cc-s5", content: "Step-by-step confirmation would drive me crazy for a simple PTO request. Save that for complex flows later.", authorName: "Jordan", color: "blue" },
  ],
};

const responseVerbosityTopic: TopicConfig = {
  id: "response-verbosity",
  title: "Response Verbosity & Proactive Context",
  subtitle: "How much should Bryte say and when should it add context?",
  category: "Conversation Flow",
  team: "Design & Product",
  linkedDecisionId: "237bf212-eb51-4abe-82b8-ed15cbfeb800",
  overview:
    "Define rules for Bryte's response length and when it should add proactive context. Align on simple vs. complex query distinctions, pinpoint scenarios where brief time-sensitive context adds value, and draw a firm line on when Bryte should skip extra info entirely.",
  talkingPoints: [
    { id: "rv-tp-1", number: 1, text: "What criteria distinguish a 'simple' query from a 'complex' one for response length in Phase 1?" },
    { id: "rv-tp-2", number: 2, text: "Name 1–2 scenarios where Bryte should add brief, time-sensitive context in Phase 1 (e.g., an upcoming benefits deadline tied to the query)." },
    { id: "rv-tp-3", number: 3, text: "Defining Bryte's No-Add-Context Scenarios in Phase 1" },
  ],
  scenarios: [
    {
      id: "rv-s1",
      title: "Benefits Question Near Open Enrollment Deadline",
      activityTitle: "Should Bryte Add Proactive Context?",
      context: "Employee asks about changing their medical plan. Open enrollment closes in 5 days. Should Bryte mention the deadline?",
      dialogue: [
        { speaker: "user", text: "How do I change my medical plan?" },
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "rv-s1-o1",
          label: "Answer Only",
          phase: "Phase 1",
          description: "Answer directly without mentioning the deadline.",
          clarification: "Focused and predictable — exactly what was asked, nothing more.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can change your medical plan through the HR portal. Go to Benefits > Medical Plan and select your new option." },
          ],
        },
        {
          id: "rv-s1-o2",
          label: "Answer + Deadline Context",
          phase: "Phase 1",
          description: "Answer and briefly mention the upcoming deadline.",
          clarification: "One sentence of high-value context — the deadline is directly tied to the action they're asking about.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can change your medical plan through the HR portal under Benefits > Medical Plan. Note: open enrollment closes on November 15th, so you'll want to make your selection before then." },
          ],
        },
      ],
    },
    {
      id: "rv-s2",
      title: "Tax Withholding Update Near IRS Deadline",
      activityTitle: "Should Bryte Add Proactive Context?",
      context: "Employee asks how to update their W-4. The IRS deadline for current-year withholding changes is 4 days away. Should Bryte mention it?",
      dialogue: [
        { speaker: "user", text: "How do I update my W-4?" },
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "rv-s2-o1",
          label: "Answer Only",
          phase: "Phase 1",
          description: "Answer directly without mentioning the tax year deadline.",
          clarification: "Simple and predictable — Bryte doesn't interpret urgency on their behalf.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can update your W-4 through the HR portal under Payroll > Tax Withholdings." },
          ],
        },
        {
          id: "rv-s2-o2",
          label: "Answer + Deadline Context",
          phase: "Phase 1",
          description: "Answer and briefly note the deadline for this tax year.",
          clarification: "One sentence of time-sensitive context — missing this deadline has real financial impact.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can update your W-4 through the HR portal under Payroll > Tax Withholdings. Heads up — changes submitted by December 1st will apply to this tax year's remaining paychecks." },
          ],
        },
      ],
    },
    {
      id: "rv-s3",
      title: "Tuition Reimbursement Near Submission Deadline",
      activityTitle: "Should Bryte Add Proactive Context?",
      context: "Employee asks how to submit a tuition reimbursement request. This quarter's deadline is in 3 days. Should Bryte mention it?",
      dialogue: [
        { speaker: "user", text: "How do I submit a tuition reimbursement request?" },
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "rv-s3-o1",
          label: "Answer Only",
          phase: "Phase 1",
          description: "Answer directly without mentioning the deadline.",
          clarification: "Stays focused on the exact question — no assumptions about deadline awareness.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can submit a tuition reimbursement request through the HR portal under Benefits > Tuition Reimbursement. You'll need to upload your course receipt and grade documentation." },
          ],
        },
        {
          id: "rv-s3-o2",
          label: "Answer + Deadline Context",
          phase: "Phase 1",
          description: "Answer and mention the submission deadline.",
          clarification: "Missing a deadline 3 days out means waiting a full quarter. High-value, one-sentence addition.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can submit a tuition reimbursement request through the HR portal under Benefits > Tuition Reimbursement. You'll need your course receipt and grade documentation. Note: this quarter's submission deadline is March 31st." },
          ],
        },
      ],
    },
    {
      id: "rv-s4",
      title: "PTO Balance Check Near Year-End Expiration",
      activityTitle: "Should Bryte Add Proactive Context?",
      context: "Employee asks how many vacation days they have left. Unused PTO expires at year-end, 1 week away. Should Bryte mention the expiration?",
      dialogue: [
        { speaker: "user", text: "How many vacation days do I have left?" },
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "rv-s4-o1",
          label: "Answer Only",
          phase: "Phase 1",
          description: "Answer with PTO balance only.",
          clarification: "Clean, factual answer — Bryte doesn't assume whether they know the expiration policy.",
          exampleDialogue: [
            { speaker: "bryte", text: "You currently have 5 vacation days remaining." },
          ],
        },
        {
          id: "rv-s4-o2",
          label: "Answer + Expiration Context",
          phase: "Phase 1",
          description: "Answer with balance and briefly note the upcoming expiration.",
          clarification: "Directly relevant — knowing those days expire in a week is actionable info they'd clearly want.",
          exampleDialogue: [
            { speaker: "bryte", text: "You currently have 5 vacation days remaining. Just a reminder — unused PTO expires on December 31st and does not roll over." },
          ],
        },
      ],
    },
    {
      id: "rv-s5",
      title: "Compliance Training Inquiry Near Completion Deadline",
      activityTitle: "Should Bryte Add Proactive Context?",
      context: "Employee asks how to access compliance training. They have an overdue assignment due in 2 days. Should Bryte mention the deadline?",
      dialogue: [
        { speaker: "user", text: "Where do I find my compliance training courses?" },
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
      options: [
        {
          id: "rv-s5-o1",
          label: "Answer Only",
          phase: "Phase 1",
          description: "Answer the navigation question directly.",
          clarification: "Focused on what was asked — Bryte doesn't assume they're unaware of the deadline.",
          exampleDialogue: [
            { speaker: "bryte", text: "You can access your compliance training through the Learning portal under My Courses > Required Training." },
          ],
        },
        {
          id: "rv-s5-o2",
          label: "Answer + Deadline Context",
          phase: "Phase 1",
          description: "Answer and mention the overdue assignment with its approaching deadline.",
          clarification: "Deadline is directly relevant since they're already looking for training — but is this crossing into nudging?",
          exampleDialogue: [
            { speaker: "bryte", text: "You can access your compliance training through the Learning portal under My Courses > Required Training. Heads up — you have a required course due by Friday that hasn't been completed yet." },
          ],
        },
      ],
    },
  ],
  referenceDisplays: [
    {
      id: "rv-ref-1",
      title: "What Types of Proactive Context Could Bryte Surface?",
      activityTitle: "List Situations Where Proactive Context Would Help",
      description: "What types of info could Bryte proactively share — things not explicitly asked about but potentially valuable? Use the agent list below for reference. List as many or as few as come to mind.",
      tags: [
        "I-9 Agent",
        "RdyCourseAssistant",
        "Holiday Agent",
        "Leave Agent",
        "RdyWFMTimeSheetChangeRequestAgent",
        "Schedule Agent",
        "Time Off Calendar Agent+Time Off Request Agent",
        "RdyMyPayInfo",
        "RdyEmployeeSetupDirectDeposit",
        "Integrations Agent",
        "Timesheet Agent",
        "Clock Agent",
        "Accruals Agent",
      ],
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design", "Product"],
    },
  ],
  scenarioMatchings: [
    {
      id: "rv-sm-1",
      title: "Simple vs. Complex Query Sorting",
      activityTitle: "Sort It: Simple or Complex?",
      instruction: "Sort each question into the best bucket. Look for patterns that drive short vs. detailed responses.",
      relatedTalkingPointId: "rv-tp-1",
      responsibility: ["Design", "Product"],
      buckets: [
        { id: "rv-sm-1-b1", label: "Simple Query", color: "emerald", description: "Factual question with a single direct answer", examples: [] },
        { id: "rv-sm-1-b2", label: "Complex Query", color: "amber", description: "Requires explanation, multiple steps, or policy interpretation", examples: [] },
        { id: "rv-sm-1-b3", label: "It Depends", color: "sky", description: "Could go either way depending on context", examples: [], requiresReason: true },
      ],
      cards: [
        { id: "rv-sm-1-c1", userQuote: "What's my current PTO balance?", contextLabel: "Time Off", riskLevel: "low" },
        { id: "rv-sm-1-c2", userQuote: "How do I enroll in the dental plan?", contextLabel: "Benefits", riskLevel: "low" },
        { id: "rv-sm-1-c3", userQuote: "What's the policy for expense reports?", contextLabel: "Expenses", riskLevel: "low" },
        { id: "rv-sm-1-c4", userQuote: "Who's my manager?", contextLabel: "Org Info", riskLevel: "low" },
        { id: "rv-sm-1-c5", userQuote: "What happens to my benefits if I go on leave?", contextLabel: "Benefits", riskLevel: "low" },
        { id: "rv-sm-1-c6", userQuote: "When is the next payday?", contextLabel: "Payroll", riskLevel: "low" },
        { id: "rv-sm-1-c7", userQuote: "How do I request FMLA leave?", contextLabel: "Time Off", riskLevel: "low" },
        { id: "rv-sm-1-c8", userQuote: "What's my health plan deductible?", contextLabel: "Benefits", riskLevel: "low" },
      ],
      debriefPrompts: [
        { id: "rv-sm-1-dp1", prompt: "A query is simple when ___.", placeholder: "e.g., it asks for a single fact, number, or name with one clear answer" },
        { id: "rv-sm-1-dp2", prompt: "A query is complex when ___.", placeholder: "e.g., it requires explaining a process, policy, or multiple conditions" },
      ],
    },
    {
      id: "rv-sm-2",
      title: "Keep Minimal or Add Context?",
      activityTitle: "Sort It: Keep Minimal or Add Context?",
      instruction: "For each scenario, decide: keep minimal or add context? Identify what drives the difference.",
      relatedTalkingPointId: "rv-tp-3",
      responsibility: ["Design", "Product"],
      buckets: [
        { id: "rv-sm-2-b1", label: "Keep Minimal", color: "emerald", description: "Just answer — the extra info isn't urgent or directly tied to the question.", examples: [] },
        { id: "rv-sm-2-b2", label: "Add Context", color: "amber", description: "The extra info is time-sensitive, directly relevant, or clearly useful right now.", examples: [] },
        { id: "rv-sm-2-b3", label: "Not Sure", color: "sky", description: "It could go either way — explain your reasoning", examples: [], requiresReason: true },
      ],
      cards: [
        { id: "rv-sm-2-c1", userQuote: "How do I set up direct deposit?", contextLabel: "Payroll · Extra info: Company is switching payroll providers next quarter", riskLevel: "low" },
        { id: "rv-sm-2-c2", userQuote: "Where can I find the employee dress code?", contextLabel: "Policy · Extra info: Remote work policy was updated last week", riskLevel: "low" },
        { id: "rv-sm-2-c3", userQuote: "What's my 401k contribution rate?", contextLabel: "Benefits · Extra info: Company match percentage is increasing next year", riskLevel: "low" },
        { id: "rv-sm-2-c4", userQuote: "Who is my HR business partner?", contextLabel: "Org Info · Extra info: That HR rep is transferring to another team next month", riskLevel: "medium" },
        { id: "rv-sm-2-c5", userQuote: "What holidays does the company observe this year?", contextLabel: "Time Off · Extra info: A new floating holiday was added starting next year", riskLevel: "low" },
        { id: "rv-sm-2-c6", userQuote: "How do I submit a tuition reimbursement request?", contextLabel: "Benefits · Extra info: Reimbursement submission deadline is in 3 days", riskLevel: "low" },
        { id: "rv-sm-2-c7", userQuote: "What's the gym reimbursement amount?", contextLabel: "Perks · Extra info: Wellness program is being redesigned for next year", riskLevel: "low" },
        { id: "rv-sm-2-c8", userQuote: "How many sick days do I have left?", contextLabel: "Time Off · Extra info: Unused sick days now roll over starting this year", riskLevel: "low" },
      ],
    },
    {
      id: "rv-sm-3",
      title: "Spot the Verbose Response",
      activityTitle: "Trim the Response: Too Much or Just Right?",
      instruction: "Each card shows a Bryte response. Decide if it's appropriately focused or includes unnecessary info that should be trimmed.",
      relatedTalkingPointId: "rv-tp-3",
      responsibility: ["Design", "Product"],
      buckets: [
        { id: "rv-sm-3-b1", label: "Just Right", color: "emerald", description: "Answers the question without unnecessary extras", examples: [] },
        { id: "rv-sm-3-b2", label: "Too Verbose", color: "amber", description: "Adds details the employee didn't ask for and doesn't need now", examples: [], requiresReason: true, reasonPrompt: "Write what the ideal response should be" },
        { id: "rv-sm-3-b3", label: "Borderline", color: "sky", description: "Not sure — explain what you'd keep and cut", examples: [], requiresReason: true, reasonPrompt: "Write what the ideal response should be" },
      ],
      feedbackPrompt: "After sorting the responses, share your thoughts: What patterns did you notice? Are there any responses where you'd trim differently?",
      cards: [
        { id: "rv-sm-3-c1", userQuote: "What's my job title?", contextLabel: "Org Info", riskLevel: "low", detail: "Your current job title is Senior Software Engineer. Just so you know, the engineering department is being reorganized next quarter and job titles may be updated." },
        { id: "rv-sm-3-c2", userQuote: "How do I reset my password?", contextLabel: "IT / Security", riskLevel: "low", detail: "Go to Settings > Security > Reset Password and follow the prompts. You'll receive a confirmation email within 5 minutes." },
        { id: "rv-sm-3-c3", userQuote: "What's the company's parental leave policy?", contextLabel: "Leave", riskLevel: "low", detail: "The company offers 12 weeks of paid parental leave for birth, adoption, or foster placement. You can start your leave request through the HR portal under Leave > Parental Leave." },
        { id: "rv-sm-3-c4", userQuote: "Who do I contact about a paycheck error?", contextLabel: "Payroll", riskLevel: "low", detail: "You can reach the Payroll team at payroll@company.com. They also have office hours on Tuesdays and Thursdays from 2-4 PM, and last month they resolved 95% of paycheck issues within 48 hours." },
        { id: "rv-sm-3-c5", userQuote: "How many vacation days do I get per year?", contextLabel: "Time Off", riskLevel: "low", detail: "Based on your tenure, you receive 15 vacation days per year. The vacation policy was last updated in January, and the HR team is considering adding 2 more days for employees with 5+ years of service starting next fiscal year." },
      ],
    },
  ],
  agreeDisagreeStatements: [
    {
      id: "rv-ad-2",
      statement: "When Bryte does add proactive context, it should always be a separate sentence at the end of the response — never woven into the main answer.",
      activityTitle: "Context as a Separate Sentence?",
      context: "Keeping context as a final sentence makes it easy to spot and remove later. Weaving it in feels more natural. Which is better for Phase 1?",
      relatedTalkingPointId: "rv-tp-2",
      responsibility: ["Design"],
      dialogue: [
        { speaker: "user", text: "How do I enroll in the dental plan?" },
        { speaker: "bryte", text: "You can enroll through the HR portal under Benefits > Dental Plan. Just a heads up — open enrollment closes this Friday." },
      ],
    },
  ],
  relatedCriteria: [
    "Response length appropriate to query type",
    "Single-focus responses",
    "Know when to stop talking",
    "Address query first, then clarify",
  ],
  checklistItems: [
    { label: "Defined 'simple' vs. 'complex' query distinction for Phase 1 response length.", orderIndex: 0 },
    { label: "Listed rules for when proactive, time-sensitive context is permitted in Phase 1.", orderIndex: 1 },
    { label: "Identified scenarios where Bryte should not add context, even if related.", orderIndex: 2 },
  ],
  sampleStickers: [],
};

export const TOPICS: TopicConfig[] = [
  orchestratorRoutingIntentTopic,
  orchestratorMidConversationSwitchingTopic,
  orchestratorMultiStepWorkflowsTopic,
  orchestratorHandoffContextTopic,
  orchestratorTopicThreadsTopic,
  orchestratorLoggingTopic,
  orchestratorMisrouteRecoveryTopic,
  orchestratorSessionBoundariesTopic,
  orchestratorAgentIdentityTopic,
  conversationFlowTopic,
  questionGroupingTopic,
  confirmationCriteriaTopic,
  responseVerbosityTopic,
  toneVoiceTopic,
  empathyCueDetectionTopic,
  empathyAcknowledgmentTopic,
  empathySensitiveTopicsAndLanguageTopic,
  empathyEscalationTopic,
  conversationMemoryTopic,
  dataRetentionPersistenceTopic,
  recoveryEscalationTopic,
  performanceReliabilityTopic,
  uptimeReliabilityTopic,
];

export function getTopicById(topicId: string): TopicConfig | undefined {
  return TOPICS.find((t) => t.id === topicId);
}

export function getTopicByCategory(category: string): TopicConfig | undefined {
  return TOPICS.find((t) => t.category === category);
}

export function getTopicByDecisionId(decisionId: string): TopicConfig | undefined {
  return TOPICS.find((t) => t.linkedDecisionId === decisionId);
}

export function getTopicByDecisionCategory(category: string): TopicConfig | undefined {
  return TOPICS.find((t) => t.category === category);
}

export const DEFAULT_TOPIC_ID = TOPICS[0].id;
