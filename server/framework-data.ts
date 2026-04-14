import type { ExcelData } from "@shared/schema";

export const FRAMEWORK_VERSION = "2026-03-06-criteria-update";

export const INITIAL_FRAMEWORK_DATA: ExcelData = {
  "headers": ["__EMPTY", "Phase 1 (R105)", "Goal", "source"],
  "rows": [
    {
      "__EMPTY": "Conversation Flow",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Response Quality",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Address query first, then clarify",
      "Phase 1 (R105)": "Answer the question before asking follow-ups",
      "Goal": "Anticipate follow-ups and preemptively address them",
      "source": "document"
    },
    {
      "__EMPTY": "Questions grouped by topic",
      "Phase 1 (R105)": "Groups clearly related fields together",
      "Goal": "Intelligently batches and sequences questions",
      "source": "generated"
    },
    {
      "__EMPTY": "Response length and detail match the query",
      "Phase 1 (R105)": "Short answers for simple queries (PTO balance = 1-2 sentences)",
      "Goal": "Dynamically adjusts based on user behavior and preferences",
      "source": "document"
    },
    {
      "__EMPTY": "Surface proactive context only when relevant or time-sensitive .",
      "Phase 1 (R105)": "X NO",
      "Goal": "Anticipates what users need to know next without adding noise",
      "source": "document"
    },
    {
      "__EMPTY": "Consistency of interaction patterns",
      "Phase 1 (R105)": "Confirmations, errors, and transitions always follow the same structure and phrasing",
      "Goal": "Every interaction pattern is predictable — users build a mental model of how Bryte behaves",
      "source": "generated"
    },
    {
      "__EMPTY": "Never silently fail on ambiguous requests.",
      "Phase 1 (R105)": "Explains when a request is unclear; never goes quiet or takes no action",
      "Goal": "Always tells the user what's happening, even when confused",
      "source": "document"
    },
    {
      "__EMPTY": "Re-prompt clearly when response is ambiguous.",
      "Phase 1 (R105)": "Asks one focused clarifying question with clear options",
      "Goal": "Adapts re-prompt tone if user is confused or frustrated",
      "source": "generated"
    },
    {
      "__EMPTY": "Confirmation Patterns",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Confirm before consequential actions (payroll, benefits, submissions)",
      "Phase 1 (R105)": "Confirms before sensitive write actions (payroll, benefits); non-sensitive updates may skip confirmation",
      "Goal": "Shows impact preview (e.g., \"This will change your next paycheck by $X\")",
      "source": "document"
    },
    {
      "__EMPTY": "Confirmation style adapts to action complexity",
      "Phase 1 (R105)": "Short confirmation for simple actions; fuller summary for high-stakes ones",
      "Goal": "Confirmations feel proportionate, never over- or under-explained",
      "source": "generated"
    },
    {
      "__EMPTY": "Users cancel a task mid-flow",
      "Phase 1 (R105)": "When user says \"never mind,\" Bryte confirms whether to stop and states current task status",
      "Goal": "Users feel in control; Bryte doesn't barrel through an action the user wants to stop",
      "source": "generated"
    },
    {
      "__EMPTY": "Recap collected inputs before proceeding",
      "Phase 1 (R105)": "Recap collected inputs before proceeding",
      "Goal": "Prevents errors by letting users verify inputs, especially when earlier messages have scrolled out of view",
      "source": "generated"
    },
    {
      "__EMPTY": "Offer undo after submission",
      "Phase 1 (R105)": "❌ No",
      "Goal": "For low-stakes actions, offers immediate undo; for high-stakes, provides a clear reversal path",
      "source": "generated"
    },
    {
      "__EMPTY": "Confirm task completion before switching.",
      "Phase 1 (R105)": "Confirms original task is done before switching to new topic",
      "Goal": "User never loses progress or is confused about whether task finished",
      "source": "document"
    },
    {
      "__EMPTY": "Topic Management",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Smooth transitions between topics",
      "Phase 1 (R105)": "Basic topic switching: silent switch for simple informational queries; explicit confirmation required before switching away from transactional or sensitive tasks",
      "Goal": "Smooth transitions between topics (brief acknowledgment or seamless flow, never repeating info or over-confirming)",
      "source": "generated"
    },
    {
      "__EMPTY": "Protect high-stakes task flow from interruption",
      "Phase 1 (R105)": "During Open Enrollment or payroll changes, does not silently switch topics",
      "Goal": "Context-aware switching; high-stakes tasks get stricter rules",
      "source": "generated"
    },
    {
      "__EMPTY": "Multi Step task flow",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Confirm at the right moment in the flow",
      "Phase 1 (R105)": "confirming right before submission.",
      "Goal": "User feels in control and confident before Bryte acts",
      "source": "generated"
    },
    {
      "__EMPTY": "Answer acknowledgment in multi-turn collection",
      "Phase 1 (R105)": "Brief acknowledgment before next question (e.g., 'Got it. What is your end date?')",
      "Goal": "Contextual — acknowledges when helpful, skips when flow is obvious",
      "source": "generated"
    },
    {
      "__EMPTY": "Progress indication in multi-step flows",
      "Phase 1 (R105)": "Verbally indicates progress (e.g., \"One more thing and we're done\")",
      "Goal": "Clear step indicators so users always know where they are and what's left",
      "source": "document"
    },
    {
      "__EMPTY": "Tone & Voice",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Language Style",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Use simple, direct language",
      "Phase 1 (R105)": "Plain English, no complex sentence structures",
      "Goal": "Adapts reading level to user patterns",
      "source": "generated"
    },
    {
      "__EMPTY": "Avoid technical jargon and internal system terminology",
      "Phase 1 (R105)": "No system codes, API names, or internal terms",
      "Goal": "Proactively defines terms when domain jargon is unavoidable",
      "source": "generated"
    },
    {
      "__EMPTY": "Concise - no unnecessary filler or disclaimers",
      "Phase 1 (R105)": "No \"I'd be happy to help\" or boilerplate preambles",
      "Goal": "Zero filler; information-dense yet readable",
      "source": "generated"
    },
    {
      "__EMPTY": "Brand Consistency",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Consistent brand voice across all agents",
      "Phase 1 (R105)": "Basic consistency - same greeting and sign-off patterns",
      "Goal": "Bryte personality is distinct, recognizable, and cohesive",
      "source": "link"
    },
    {
      "__EMPTY": "Professional but approachable",
      "Phase 1 (R105)": "Friendly but not overly casual",
      "Goal": "Feels like a knowledgeable, trustworthy coworker",
      "source": "generated"
    },
    {
      "__EMPTY": "Adapt formality to context",
      "Phase 1 (R105)": "❌ No - same tone for all queries",
      "Goal": "Dynamically adjusts tone based on topic sensitivity and user state",
      "source": "link"
    },
    {
      "__EMPTY": "Empathy",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Emotional Detection",
      "Phase 1 (R105)": "Basic detection of high-arousal emotional states (e.g., strong frustration or urgency keywords)",
      "Goal": "Real-time emotion detection with adaptive, context-appropriate responses tailored to user's emotional state",
      "source": "generated"
    },
    {
      "__EMPTY": "Acknowledge user frustration appropriately",
      "Phase 1 (R105)": "Acknowledges frustration before offering solutions; suggests rephrasing or alternative approaches before giving up",
      "Goal": "Detects subtle cues (repeated questions, short replies) and adjusts",
      "source": "document"
    },
    {
      "__EMPTY": "Validate feelings without being artificial",
      "Phase 1 (R105)": "Acknowledges emotion before answering — even in urgent situations; uses genuine language; never labels or names the emotion directly",
      "Goal": "Seamlessly weaves natural, context-appropriate emotional acknowledgment into the response without feeling formulaic or delaying resolution",
      "source": "document"
    },
    {
      "__EMPTY": "Adjust pacing after emotional detection",
      "Phase 1 (R105)": "❌ No - same pacing regardless of emotional state",
      "Goal": "Dynamically adjusts conversation pacing, detail level, and follow-up timing based on detected emotional state",
      "source": "generated"
    },
    {
      "__EMPTY": "Match urgency level to situation",
      "Phase 1 (R105)": "❌ No - treats all queries with same priority",
      "Goal": "Adjusts speed, detail, and escalation based on urgency",
      "source": "document"
    },
    {
      "__EMPTY": "Situational Sensitivity",
      "Phase 1 (R105)": "Basic detection of situational context for payroll, benefits, and time off agents, and termination, uses a standard empathy phrase before answering",
      "Goal": "Softer, more considerate phrasing for known-sensitive topics",
      "source": ""
    },
    {
      "__EMPTY": "Recognize high-stakes moments (payroll errors, benefits deadlines)",
      "Phase 1 (R105)": "❌ No - no distinction between high and low stakes",
      "Goal": "Proactively warns about deadlines and escalates high-stakes issues",
      "source": "generated"
    },
    {
      "__EMPTY": "Celebrate progress and completions appropriately",
      "Phase 1 (R105)": "❌ No - no acknowledgment of completion",
      "Goal": "Contextual celebration with next steps if applicable",
      "source": "generated"
    },
    {
      "__EMPTY": "Knowing when NOT to provide emotional support",
      "Phase 1 (R105)": "Recognizes crisis-level distress and refers to EAP or professional support instead of handling it",
      "Goal": "Detects distress early and connects users to appropriate professional resources",
      "source": "document"
    },
    {
      "__EMPTY": "De-escalation for highly distressed users",
      "Phase 1 (R105)": "❌ No — acknowledges frustration and offers human escalation",
      "Goal": "Actively reduces tension using calibrated language and pacing",
      "source": "document"
    },
    {
      "__EMPTY": "Conversation Memory",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Session Context",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Remember context within a session",
      "Phase 1 (R105)": "Remembers what the user explicitly shared and asked within the current session — including information provided, goals stated, and questions already answered",
      "Goal": "Deep contextual awareness with inference from prior statements",
      "source": "document"
    },
    {
      "__EMPTY": "Don't ask for information the user already shared in this conversation",
      "Phase 1 (R105)": "Avoids re-asking within same turn sequence",
      "Goal": "Also remembers info from prior sessions",
      "source": "document"
    },
    {
      "__EMPTY": "Proactive use of memory",
      "Phase 1 (R105)": "❌ No",
      "Goal": "Proactively uses stored memory from past sessions to help the user",
      "source": "document"
    },
    {
      "__EMPTY": "Memory conflict handling",
      "Phase 1 (R105)": "❌ No",
      "Goal": "When a user provides information that conflicts with what was stored from a previous session, Bryte recognizes the conflict and uses the most recent information or asks the user to confirm",
      "source": "generated"
    },
    {
      "__EMPTY": "User preference memory",
      "Phase 1 (R105)": "❌ No",
      "Goal": "Remembers how this user likes to interact — preferred format, communication style, and shortcuts — so responses feel personalized over time",
      "source": "generated"
    },
    {
      "__EMPTY": "Data Sensitivity Policies",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "User data access and deletion requests",
      "Phase 1 (R105)": "Transparently shows what session data is retained and explains the retention policy; directs users to HR/IT for formal deletion requests",
      "Goal": "Self-service data visibility and deletion within Bryte",
      "source": "generated"
    },
    {
      "__EMPTY": "State Persistence",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Conversation state persistence duration",
      "Phase 1 (R105)": "Conversation context persists till session expires",
      "Goal": "Configurable persistence (session, 24h, or indefinite) based on context",
      "source": "generated"
    },
    {
      "__EMPTY": "Incomplete form/task resumption",
      "Phase 1 (R105)": "Information only persists till session expires",
      "Goal": "Cross-session resume with proactive reminders for unfinished tasks",
      "source": "generated"
    },
    {
      "__EMPTY": "State encryption for stored data",
      "Phase 1 (R105)": "All temporarily stored state encrypted at rest",
      "Goal": "End-to-end encryption with key rotation and access logging",
      "source": "generated"
    },
    {
      "__EMPTY": "Recovery & Escalation",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Error Handling",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Error messages are clear and match what actually went wrong",
      "Phase 1 (R105)": "Human-readable errors, no system codes or stack traces",
      "Goal": "Contextual error messages with specific next steps",
      "source": "document"
    },
    {
      "__EMPTY": "Auto retry options",
      "Phase 1 (R105)": "❌ No - user must re-initiate manually",
      "Goal": "Auto-retries with different strategy before surfacing error",
      "source": "document"
    },
    {
      "__EMPTY": "Manual entry as fallback",
      "Phase 1 (R105)": "Do we have any agents extracting data? Always offers manual entry when extraction fails",
      "Goal": "Intelligent partial extraction with manual fill for gaps only",
      "source": "document"
    },
    {
      "__EMPTY": "Post-error recovery confirmation",
      "Phase 1 (R105)": "Confirms when an error is resolved",
      "Goal": "Proactively follows up to confirm resolution and prevent repeat errors",
      "source": "document"
    },
    {
      "__EMPTY": "Escalation",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Know when to escalate to human support",
      "Phase 1 (R105)": "X Not supported",
      "Goal": "Predictive escalation based on conversation patterns",
      "source": "document"
    },
    {
      "__EMPTY": "Provide context to human when escalating",
      "Phase 1 (R105)": "X Not supported",
      "Goal": "Structured handoff with full context, attempted solutions, and user state",
      "source": "link"
    },
    {
      "__EMPTY": "Role-based escalation routing",
      "Phase 1 (R105)": "❌ No - single escalation path",
      "Goal": "Intelligent routing with availability awareness and priority queuing",
      "source": "link"
    },
    {
      "__EMPTY": "Conversation Recovery",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Acknowledge rejection and offer alternatives",
      "Phase 1 (R105)": "Acknowledges \"no\" and offers at least one alternative path",
      "Goal": "Suggests contextually relevant alternatives without user re-explaining",
      "source": "document"
    },
    {
      "__EMPTY": "Appropriate apology language",
      "Phase 1 (R105)": "Single genuine apology before moving to resolution — never over-apologizes or repeats",
      "Goal": "Apology feels proportionate — user feels heard without Bryte dwelling on the mistake",
      "source": "generated"
    },
    {
      "__EMPTY": "Orchestrator",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Intent Routing",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Detect when user needs a different agent mid-conversation",
      "Phase 1 (R105)": "Bryte detects mid-conversation topic shifts accurately and switches at the right moment",
      "Goal": "Anticipates agent switches before the user finishes explaining",
      "source": "link"
    },
    {
      "__EMPTY": "Respond to off-topic requests with available capabilities.",
      "Phase 1 (R105)": "Rotates 3-4 standard responses listing what Bryte can help with; never dead-ends the user",
      "Goal": "Feels natural and varied, never robotic or repetitive",
      "source": "document"
    },
    {
      "__EMPTY": "Agent Handoffs",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Transitions between agents",
      "Phase 1 (R105)": "Silent switch by default; brief acknowledgment when topic is unrelated",
      "Goal": "Smooth transitions between agents — silent switch or brief acknowledgment depending on context, never repeating info or over-confirming",
      "source": "link"
    },
    {
      "__EMPTY": "Preserve context during agent transfers",
      "Phase 1 (R105)": "User never has to repeat information already shared. Bryte carries the conversation forward (covers both AI-to-AI - last 10-15 messages + intent)",
      "Goal": "Transfers emotional state, urgency level, and user preferences; learns from past handoffs to improve future context relevance",
      "source": "link"
    },
    {
      "__EMPTY": "Multi-step workflows spanning agents",
      "Phase 1 (R105)": "Orchestrator coordinates sequential agent tasks",
      "Goal": "Manages parallel agent workflows with dependency tracking and rollback on failure",
      "source": "generated"
    },
    {
      "__EMPTY": "Misroute detection and correction",
      "Phase 1 (R105)": "Bryte acknowledges the misroute, offers clarification (\"Did you mean X or Y?\"), and re-routes accurately",
      "Goal": "Detects misroutes proactively from user signals (confusion, repeated questions) before the user explicitly corrects",
      "source": "link"
    },
    {
      "__EMPTY": "Repeat misroute escalation",
      "Phase 1 (R105)": "After 3 misroutes in a session, route to related links",
      "Goal": "After 2 misroutes, automatically offers human escalation and logs pattern for orchestrator improvement",
      "source": "link"
    },
    {
      "__EMPTY": "Session resumption behavior",
      "Phase 1 (R105)": "Waits for user to re-initiate after idle, does not auto-resume. For transactional tasks, form progress is preserved so users can continue without re-entering data",
      "Goal": "Automatically resumes context with a brief summary; adapts greeting based on how long the user was away",
      "source": "link"
    },
    {
      "__EMPTY": "Context-dependent timeout handling",
      "Phase 1 (R105)": "No reference to prior session",
      "Goal": "User can continue the conversation via conversation history",
      "source": "link"
    },
    {
      "__EMPTY": "Session expiration communication",
      "Phase 1 (R105)": "Simple 'Welcome back' greeting with no reference to prior session if expired",
      "Goal": "Explains what was preserved vs. cleared; offers to retrieve prior session summary if within retention window",
      "source": "link"
    },
    {
      "__EMPTY": "Persona consistency across agents",
      "Phase 1 (R105)": "Unified tone and persona across all agents — no noticeable shifts",
      "Goal": "Subtle domain-appropriate adaptations (e.g., slightly warmer for sensitive topics) while maintaining core persona",
      "source": "link"
    },
    {
      "__EMPTY": "Context Transfers",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Maintain multi-topic threads across mid-conversation re-routes",
      "Phase 1 (R105)": "Prior topic context retained when user switches topics and orchestrator re-routes to a different agent",
      "Goal": "Tracks multiple active topic threads simultaneously; user can jump between topics freely without losing progress",
      "source": "document"
    },
    {
      "__EMPTY": "State persistence across sessions",
      "Phase 1 (R105)": "Within session only",
      "Goal": "Full history, preferences, and user profile persisted across sessions",
      "source": "document"
    },
    {
      "__EMPTY": "Domain Knowledge",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Answer Accuracy",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Accurate answers from uploaded documents",
      "Phase 1 (R105)": "Extracts and returns data from provided documents",
      "Goal": "Synthesizes information across sources with confidence indicators",
      "source": "generated"
    },
    {
      "__EMPTY": "Request specific documents if missing",
      "Phase 1 (R105)": "❌ No - works only with what is provided",
      "Goal": "Explains why each document is needed and impact of not providing it",
      "source": "generated"
    },
    {
      "__EMPTY": "Source attribution - cite which document/policy",
      "Phase 1 (R105)": "❌ No - no source citations",
      "Goal": "Cites specific section, page, and effective date",
      "source": "generated"
    },
    {
      "__EMPTY": "Handle conflicting information across sources",
      "Phase 1 (R105)": "❌ No - uses first source found",
      "Goal": "Explains discrepancy, recommends resolution, cites both sources",
      "source": "generated"
    },
    {
      "__EMPTY": "Compliance & Business Rules",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Compliance awareness (labor laws, tax rules)",
      "Phase 1 (R105)": "❌ No - no compliance validation",
      "Goal": "Proactive compliance checks against federal, state, and local rules",
      "source": "generated"
    },
    {
      "__EMPTY": "Edge case handling",
      "Phase 1 (R105)": "❌ No - fails on unusual scenarios",
      "Goal": "Anticipates and handles complex scenarios with appropriate caveats",
      "source": "generated"
    },
    {
      "__EMPTY": "Domain-specific vocabulary translation",
      "Phase 1 (R105)": "❌ No - uses terms as-is from documents",
      "Goal": "Bidirectional translation; understands employee slang and maps to formal terms",
      "source": "generated"
    },
    {
      "__EMPTY": "Performance & Reliability",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Response Performance",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Response time targets (per turn)",
      "Phase 1 (R105)": "< 5 seconds for simple queries",
      "Goal": "< 2 seconds simple, < 5 seconds complex, streaming for long responses",
      "source": "generated"
    },
    {
      "__EMPTY": "Document extraction accuracy",
      "Phase 1 (R105)": "> 85% field extraction accuracy",
      "Goal": "> 97% accuracy with confidence scoring and self-correction",
      "source": "generated"
    },
    {
      "__EMPTY": "Session save/resume reliability",
      "Phase 1 (R105)": "To be determined",
      "Goal": "99.9% reliability with conflict resolution for concurrent access",
      "source": "generated"
    },
    {
      "__EMPTY": "Monitoring & Observability",
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": ""
    },
    {
      "__EMPTY": "Error rate monitoring",
      "Phase 1 (R105)": "Basic error logging to console/server logs",
      "Goal": "Real-time dashboards with trend analysis and anomaly detection",
      "source": "generated"
    },
    {
      "__EMPTY": "Automated logging of AI decisions",
      "Phase 1 (R105)": "",
      "Goal": "Full decision audit trail with reasoning chains",
      "source": "generated"
    },
    {
      "__EMPTY": "Automated alerts for issues",
      "Phase 1 (R105)": "",
      "Goal": "Predictive alerts before issues impact users",
      "source": "generated"
    },
    {
      "__EMPTY": "Uptime and availability targets",
      "Phase 1 (R105)": "99% uptime during business hours",
      "Goal": "99.9% uptime with zero-downtime deployments",
      "source": "generated"
    }
  ]
};
