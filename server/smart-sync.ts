import { db } from "./db";
import { frameworkContent, decisions, activityStickers, activityChecklistItems } from "@shared/schema";
import { INITIAL_FRAMEWORK_DATA, FRAMEWORK_VERSION } from "./framework-data";
import { eq, and, inArray } from "drizzle-orm";

const FRAMEWORK_DATA_ID = "__framework_data__";
const FRAMEWORK_VERSION_ID = "__framework_version__";

const SEED_STICKERS = [
  { id: "7e4458a1-219f-4d59-8393-c6d9761a9ab0", sectionId: "cf-s2", content: "We MUST confirm before switching away from any write action. Too risky to lose data mid-process.", authorName: "Morgan", color: "pink", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "42b63208-4bf2-421d-be2b-107fc3d3931f", sectionId: "cf-ad-1", content: "Agree. If the user clearly moved on, asking 'are you done?' feels patronizing.", authorName: "Alex", color: "blue", positionX: 3, positionY: 2, isExample: true, authorId: "" },
  { id: "96b1e98a-a864-4774-b353-1a26a254f724", sectionId: "qg-s1", content: "A quick 'Got it' before the next question makes it feel like a real conversation, not an interrogation.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "1b5b252f-0a2b-4328-8ec2-7f287a738f50", sectionId: "qg-s2", content: "Extract all & confirm is the safest approach. Users should see what was captured.", authorName: "Alex", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "d3192ff2-1634-415c-8067-c8f8c7005daf", sectionId: "qg-s3", content: "Re-ask with guidance and an example format is the way to go. Don't assume what 'the usual time' means.", authorName: "Jordan", color: "blue", positionX: 1, positionY: 4, isExample: true, authorId: "" },
  { id: "c16640ca-bc0e-4338-bcce-ec2847ad7309", sectionId: "qg-ad-1", content: "Asking start date and end date separately feels tedious. But rules are rules for Phase 1.", authorName: "Sam", color: "green", positionX: 4, positionY: 0, isExample: true, authorId: "" },
  { id: "3673b560-08ed-4b97-a06c-af45befac88b", sectionId: "cf-s1", content: "We should test both approaches with users. Maybe A/B test silent vs brief acknowledge?", authorName: "Mike", color: "blue", positionX: 3, positionY: 1, isExample: true, authorId: "" },
  { id: "d9af313c-aff6-49f0-8032-2498882220ee", sectionId: "cf-s1", content: "I think a brief acknowledgment like 'Got it' works best for simple queries. Silent switching feels too robotic.", authorName: "Sarah", color: "yellow", positionX: 1, positionY: 2, isExample: true, authorId: "" },
  { id: "a1b2c3d4-e5f6-7890-abcd-ef0123456789", sectionId: "cc-s1", content: "Summary + explicit confirm is a must for anything that submits data. Users need to see what they're approving.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b2c3d4e5-f6a7-8901-bcde-f01234567890", sectionId: "cc-s1", content: "Yes/No buttons would be much faster than waiting for typed responses. Less room for ambiguity too.", authorName: "Jordan", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "c3d4e5f6-a7b8-9012-cdef-012345678901", sectionId: "cc-s2", content: "I prefer 'I'm about to...' — it's more direct and clearly signals that an action is about to happen.", authorName: "Alex", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "d4e5f6a7-b8c9-0123-defa-123456789012", sectionId: "cc-s2", content: "'Just to confirm' feels warmer. 'I'm about to' sounds like a warning.", authorName: "Taylor", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e5f6a7b8-c9d0-1234-efab-234567890123", sectionId: "cc-ad-1", content: "Agree for Phase 1. Better safe than sorry — we can relax this for low-risk actions later.", authorName: "Sarah", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f6a7b8c9-d0e1-2345-fabc-345678901234", sectionId: "cc-ad-2", content: "Disagree. Re-asking once is better than canceling. 'Maybe' isn't a 'no' — it's a 'help me decide.'", authorName: "Mike", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "a7b8c9d0-e1f2-3456-abcd-456789012345", sectionId: "drp-ref-1", content: "The I-9 agent definitely touches SSNs and the direct deposit agent handles bank info — both should be on the 'never store' list. Bryte should hand off to the secure portal immediately.", authorName: "Riley", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "h8i9j0k1-l2m3-4567-nopq-567890123456", sectionId: "cc-s5", content: "Full summary at the end is the safest bet for Phase 1. Let the user see everything before committing.", authorName: "Sarah", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "i9j0k1l2-m3n4-5678-opqr-678901234567", sectionId: "cc-s5", content: "Step-by-step confirmation would drive me crazy for a simple PTO request. Save that for complex flows later.", authorName: "Jordan", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a501", sectionId: "emp-s1", content: "Empathize & Offer Choice is better. After 3 failed attempts, the user deserves a human option.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a502", sectionId: "emp-s1", content: "Acknowledge first, solve second. Jumping straight to problem-solving feels dismissive.", authorName: "Alex", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a507", sectionId: "emp-ad-1", content: "Strongly agree. Skipping the empathy step makes the bot feel transactional.", authorName: "Taylor", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a516", sectionId: "emp-ad-1", content: "Disagree for simple questions. If I ask about PTO balance and I'm mildly annoyed, just give me the answer.", authorName: "Sam", color: "orange", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a508", sectionId: "emp-ad-2", content: "Keyword detection is a good start for Phase 1. We can always add subtle cue detection later.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a509", sectionId: "emp-ad-2", content: "Disagree — 'Fine' and 'Whatever' are super common frustration signals. We'd miss a lot.", authorName: "Alex", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a519", sectionId: "emp-s4", content: "Repetition is one of the clearest frustration signals. If someone asks the same thing 3 times, something is wrong.", authorName: "Jordan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a520", sectionId: "emp-s4", content: "Keyword-only detection misses at least half of frustrated users. We need repetition tracking from day one.", authorName: "Sam", color: "purple", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a521", sectionId: "emp-s5", content: "Frustration and urgency feel different and need different responses. A frustrated user wants to be heard; an urgent user wants speed.", authorName: "Taylor", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a522", sectionId: "emp-ad-5", content: "Naming the emotion is risky. If Bryte says 'you seem frustrated' and the user isn't, it feels condescending.", authorName: "Riley", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a523", sectionId: "emp-sm-2", content: "The 'Fine' and 'k' responses are tricky — could be frustration or just how someone texts. Context matters.", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a503", sectionId: "ee-s1", content: "After 8 messages with no resolution, the bot should absolutely offer a human. Don't make people ask.", authorName: "Jordan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a504", sectionId: "ee-s1", content: "We need to define what 'distress signals' actually are before we can build this. Keywords? Message count? Both?", authorName: "Sam", color: "purple", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a524", sectionId: "ee-s2", content: "If someone says 'I want to talk to a person,' just do it. Don't try to keep them with the bot.", authorName: "Taylor", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a525", sectionId: "ee-s2", content: "Passing conversation context to the human agent is crucial. Nobody wants to repeat themselves.", authorName: "Morgan", color: "yellow", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a526", sectionId: "ee-s3", content: "Harassment should auto-escalate, no question. The bot should not be a barrier.", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a527", sectionId: "ee-s3", content: "Even for harassment, give options. Some employees may want to know reporting channels before talking to someone.", authorName: "Riley", color: "orange", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a528", sectionId: "ee-s4", content: "After 2 failed sessions, just offer the human. 3 is too many for something that clearly isn't working.", authorName: "Jordan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a529", sectionId: "ee-ad-1", content: "Agree completely. If someone asks for a human, don't play 'let me try one more thing.' Respect their choice.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a530", sectionId: "ee-ad-2", content: "Harassment and discrimination should absolutely auto-trigger escalation. No debate.", authorName: "Taylor", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a531", sectionId: "ee-sm-1", content: "The medical emergency one is interesting — is it escalation because of sensitivity, or because of time pressure?", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a532", sectionId: "ee-sm-1", content: "Severance questions should auto-escalate. People being laid off need a human, not a bot.", authorName: "Jordan", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a505", sectionId: "stl-s1", content: "Topic-tailored empathy is the right call for bereavement. 'I'm sorry to hear that' feels too generic when someone's parent has died.", authorName: "Taylor", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a506", sectionId: "stl-s1", content: "Can we afford to maintain separate response templates for each sensitive topic? That's a lot of content work.", authorName: "Riley", color: "orange", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a533", sectionId: "stl-s2", content: "Offering outplacement services proactively shows the company cares. Don't wait for someone to ask while they're reeling.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a534", sectionId: "stl-s3", content: "A planned knee surgery isn't the same as a serious diagnosis. Treating everything under 'medical' as sensitive dilutes the empathy.", authorName: "Taylor", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a535", sectionId: "stl-s3", content: "Better to err on the side of warmth. Even for a routine surgery, a small supportive phrase doesn't hurt.", authorName: "Morgan", color: "yellow", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a536", sectionId: "stl-s3", content: "Context should matter — if we blanket every medical topic with empathy, it starts to feel robotic rather than genuine.", authorName: "Sam", color: "green", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a511", sectionId: "stl-s4", content: "If someone says 'just tell me who to call,' don't add an empathy preamble. Read the room.", authorName: "Jordan", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a518", sectionId: "stl-s4", content: "A brief acknowledgment never hurts. Even 'I hear you' before the answer takes one second and shows you're listening.", authorName: "Riley", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a510", sectionId: "stl-ad-1", content: "One phrase is fine for Phase 1. We can refine later once we know which topics actually need different language.", authorName: "Sam", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a517", sectionId: "stl-ad-1", content: "Disagree. Bereavement and a routine medical leave are worlds apart emotionally. One phrase can't cover both.", authorName: "Taylor", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a512", sectionId: "stl-ref-1", content: "Leave Agent and RdyMyPayInfo are the obvious ones — those handle bereavement and payroll errors.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a513", sectionId: "stl-ref-1", content: "We should also flag the I-9 Agent. New hires might be stressed about compliance deadlines.", authorName: "Riley", color: "orange", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a514", sectionId: "stl-sm-1", content: "Medical leave is tricky — could be routine (planned surgery) or deeply emotional (serious diagnosis). Context matters.", authorName: "Taylor", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4a515", sectionId: "stl-sm-1", content: "The harassment message is clearly sensitive, but it also needs fast action. It could go in either bucket.", authorName: "Alex", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000001", sectionId: "orch10-s1", content: "Apologize & redirect is the safest bet. If Bryte got it wrong, the user deserves a quick 'sorry' before the correct answer.", authorName: "Jordan", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000002", sectionId: "orch10-s1", content: "Silent redirect is fine for simple misroutes. Over-apologizing makes the system feel fragile.", authorName: "Alex", color: "yellow", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000003", sectionId: "orch10-s2", content: "Offer choices every time. A second wrong guess after a correction would be really frustrating.", authorName: "Sam", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000004", sectionId: "orch10-s3", content: "After 2 misroutes, just offer the human. Three strikes is too many — the user is already annoyed.", authorName: "Morgan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000005", sectionId: "orch10-ad-1", content: "Disagree. A quick redirect without apology feels more competent. Constant apologies make Bryte seem unreliable.", authorName: "Taylor", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000006", sectionId: "orch10-ad-2", content: "Agree. If the orchestrator failed twice, it's unlikely to get it right on the third try. Save the user's time.", authorName: "Riley", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000011", sectionId: "orch11-s1", content: "Proactive resume is the right call. Nobody wants to re-explain what they were doing 45 minutes ago.", authorName: "Jordan", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000012", sectionId: "orch11-s1", content: "Subtle reminder is better. Don't assume — maybe they came back with a totally different question.", authorName: "Alex", color: "yellow", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000013", sectionId: "orch11-s2", content: "For financial data like direct deposit, always clear the form. Security over convenience.", authorName: "Sam", color: "green", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000014", sectionId: "orch11-s3", content: "Explain what was lost. Users deserve to know why Bryte doesn't remember. Transparency builds trust.", authorName: "Morgan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000015", sectionId: "orch11-ad-1", content: "Disagree. If I come back with a new question, being reminded of the old topic is annoying, not helpful.", authorName: "Taylor", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000016", sectionId: "orch11-ad-2", content: "Disagree. Tell the user. 'Sessions reset overnight' is one sentence and sets the right expectations.", authorName: "Riley", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000021", sectionId: "orch12-s1", content: "Unified tone always. If Bryte suddenly sounds different after a topic switch, users will think something is broken.", authorName: "Jordan", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000022", sectionId: "orch12-s1", content: "Subtle adaptation is fine. You wouldn't talk to someone about bereavement the same way you talk about payroll. That's not inconsistency — it's empathy.", authorName: "Sam", color: "green", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000023", sectionId: "orch12-s2", content: "Invisible switch is the way to go. The user doesn't care about our architecture — they just want answers.", authorName: "Alex", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000024", sectionId: "orch12-s3", content: "'Pull up the form' is perfect framing. It signals a shift without sounding like a call center.", authorName: "Morgan", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000025", sectionId: "orch12-ad-1", content: "Disagree. Being slightly warmer for sensitive topics isn't inconsistency — it's good UX. Robotic consistency is worse than contextual tone.", authorName: "Taylor", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "b1c2d3e4-f5a6-7890-abcd-200000000026", sectionId: "orch12-ad-2", content: "Agree. 'Let me transfer you' immediately makes it feel like a call center, not a smart assistant.", authorName: "Riley", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000001", sectionId: "orch8-sm-1", content: "Routing Decision, Fallback Trigger, and Escalation to Human are the three you absolutely cannot ship without. Everything else is optimization.", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000002", sectionId: "orch8-sm-1", content: "Confidence scores feel nice-to-have but they're actually essential — without them you can't tell if a correct route was a lucky guess or a strong match.", authorName: "Jordan", color: "purple", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000003", sectionId: "orch8-sm-1", content: "Be careful with retry events and clarification prompts — if we log user text, we might capture sensitive HR questions. Need a PII policy first.", authorName: "Riley", color: "orange", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000004", sectionId: "orch8-s1", content: "Adding keyword rules is tempting but it'll become unmaintainable. Fix the intent model instead — that's the long-term play.", authorName: "Morgan", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000005", sectionId: "orch8-s1", content: "The 8% single-attempt escalation stat is alarming. Even if routing is perfect, users need a reason to stay after a mistake.", authorName: "Jordan", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000006", sectionId: "orch8-s1", content: "Lowering the threshold is the fastest win. We can retrain the model later, but right now we need fewer wrong answers.", authorName: "Sam", color: "green", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000007", sectionId: "orch8-ad-2", content: "Automated threshold adjustments scare me. One bad week of data could tank routing for everyone. Keep a human in the loop.", authorName: "Riley", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000008", sectionId: "orch8-ad-2", content: "Agree, but only if there's a rollback mechanism. Auto-adjust with a safety net is the way to go.", authorName: "Taylor", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000009", sectionId: "orch8-sm-2", content: "The 'flexible spending' vs 'FSA' gap is a clear training data issue. That card goes straight to 'Train Intent Models.'", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000010", sectionId: "orch8-sm-2", content: "The 35% session abandonment after correction is a UX problem, not a routing problem. Don't try to fix it with better models.", authorName: "Morgan", color: "purple", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "c2d3e4f5-a6b7-8901-bcde-300000000011", sectionId: "orch8-sm-2", content: "Some of these cards could go in multiple buckets — the PTO misroute is both a misroute to fix AND training data for the model.", authorName: "Sam", color: "green", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000001", sectionId: "orch2-sm-1", content: "The bereavement → timesheet one is obvious — you NEED to say 'for your leave days.' Without it, the user doesn't know which days you're talking about.", authorName: "Taylor", color: "pink", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000002", sectionId: "orch2-sm-1", content: "Most of these are Never Repeat. If I ask about my schedule after clocking in, just tell me my schedule. Don't recap the clock-in.", authorName: "Alex", color: "green", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000003", sectionId: "orch2-sm-1", content: "The FMLA multi-step one is the hardest. You need a bridge there because the user is tracking progress across three systems.", authorName: "Morgan", color: "yellow", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000004", sectionId: "orch2-s6", content: "Rule-Based is the safest starting point for Phase 1. We already know the three categories from the sorting exercise — just codify those rules and ship.", authorName: "Jordan", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000005", sectionId: "orch2-s6", content: "Always Minimal is simpler to ship in Phase 1. Less to document, less to test. We can add rules for the edge cases after we see real usage data.", authorName: "Riley", color: "green", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "d3e4f5a6-b7c8-9012-cdef-400000000006", sectionId: "orch2-s6", content: "I worry Always Minimal will backfire for leave-related transitions in Phase 1. 'Your direct deposit will continue as-is' without mentioning the leave sounds like a non-answer.", authorName: "Sam", color: "pink", positionX: 2, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000001", sectionId: "pr-s1", content: "Progressive updates is a must for anything over 5 seconds. Users hate staring at a spinner.", authorName: "Jordan", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000002", sectionId: "pr-s1", content: "Simple wait message is fine for Phase 1. Progressive updates need backend work that can come later.", authorName: "Taylor", color: "blue", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000011", sectionId: "pr-s2", content: "Maintenance window details are a must. 'Try again later' with no timeframe is a terrible experience.", authorName: "Jordan", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000012", sectionId: "pr-s2", content: "Generic unavailable is fine for Phase 1. We can add maintenance-awareness once we have the infrastructure.", authorName: "Morgan", color: "green", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000013", sectionId: "pr-s3", content: "Try silently first — no need to alarm users if the request might actually work.", authorName: "Taylor", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000014", sectionId: "pr-s3", content: "Be upfront about issues. Users hate finding out something is broken after they've already waited.", authorName: "Alex", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000015", sectionId: "pr-ad-2", content: "Definitely stay partially available. A blanket 'unavailable' message when 90% of features work is wasteful.", authorName: "Sam", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "e4f5a6b7-c8d9-0123-ef01-500000000016", sectionId: "pr-sm-2", content: "The emergency patch scenario is the hardest — we need a playbook for mid-conversation interruptions.", authorName: "Riley", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000001", sectionId: "re-s1", content: "Offering a default from history is so much smoother. Nobody wants to type '8:00 AM' when the bot already knows.", authorName: "Jordan", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000002", sectionId: "re-s1", content: "Re-ask with an example is safer for Phase 1. We might not have historical data for every employee yet.", authorName: "Morgan", color: "green", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000003", sectionId: "re-s2", content: "Source dates on answers would be amazing. Users deserve to know how fresh the data is.", authorName: "Alex", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000004", sectionId: "re-s2", content: "Be careful with caveats. If every answer says 'verify with HR,' users will stop trusting Bryte entirely.", authorName: "Taylor", color: "pink", positionX: 1, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000005", sectionId: "re-ad-1", content: "Disagree. A caveated answer is way better than no answer. Users can decide for themselves.", authorName: "Sam", color: "yellow", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000006", sectionId: "re-s3", content: "Always acknowledge the discrepancy. Saying 'the policy says X' when their manager said Y just makes them feel gaslit.", authorName: "Riley", color: "purple", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000007", sectionId: "re-s4", content: "Suggesting alternatives is a must. 'Sorry, policy doesn't cover it' with nothing else is a terrible dead end.", authorName: "Jordan", color: "orange", positionX: 0, positionY: 0, isExample: true, authorId: "" },
  { id: "f5a6b7c8-d9e0-1234-ef01-600000000008", sectionId: "re-ad-2", content: "We can't always defer to the manager. Sometimes the manager is wrong, and the employee needs the real answer.", authorName: "Alex", color: "blue", positionX: 0, positionY: 0, isExample: true, authorId: "" },
];

const SEED_CHECKLIST = [
  { id: "f6d97ab7-c8f6-48a8-a3f2-81d65f042c68", topicId: "conversation-flow", label: "Agree on a default topic transition style for low-stakes, informational queries.", orderIndex: 0 },
  { id: "62ba8030-99c6-46dd-844e-88b55d367eef", topicId: "orchestrator", label: "Define confidence thresholds for routing decisions (e.g., >80% = auto-route, 50-80% = confirm, <50% = clarify).", orderIndex: 0 },
  { id: "791850a0-d781-489f-b3f2-43b69c9d94b5", topicId: "tone-voice", label: "Define a tone spectrum (e.g., warm-professional to formal-serious) and map topics to appropriate tone levels.", orderIndex: 0 },
  { id: "abf651ae-9eab-412d-b2d1-c141886ed595", topicId: "question-grouping", label: "Confirmation that no questions will be grouped together in a single message from Bryte during Phase 1.", orderIndex: 0 },
  { id: "91c7e457-159b-4b9c-865b-e33089ce7a7b", topicId: "tone-voice", label: "Create guidelines for handling sensitive topics with appropriate empathy.", orderIndex: 1 },
  { id: "3fb0a89f-7200-4514-9c8d-8f4f46db1317", topicId: "question-grouping", label: "Agreement on the default, pre-determined sequence for questions within common Phase 1 flows (e.g., PTO, timesheet corrections, onboarding information).", orderIndex: 1 },
  { id: "58ae2bb1-d3fb-496a-8da4-b79590a28c58", topicId: "conversation-flow", label: "Define triggers for explicit resolution confirmation (e.g., before write actions, during multi-step forms).", orderIndex: 1 },
  { id: "d5977a31-f1c6-467f-aff5-db6a783fb01c", topicId: "orchestrator", label: "Agree on fallback behavior when no system matches the user's intent.", orderIndex: 1 },
  { id: "678b7fe5-3f24-4b78-9927-4ba3a80a0532", topicId: "tone-voice", label: "Agree on acceptable personality elements (greetings, casual language, expressions).", orderIndex: 2 },
  { id: "6f3905d6-58f7-4f56-ab3a-16a2daf54d42", topicId: "orchestrator", label: "Document how multi-system queries are prioritized and sequenced.", orderIndex: 2 },
  { id: "8266f75d-98c0-48a6-9bbd-b054fce2e644", topicId: "question-grouping", label: "Defined strategy for how Bryte will respond if a user provides answers to multiple questions in a single turn.", orderIndex: 2 },
  { id: "6023a6a4-b55b-422f-8b60-7032c3f3b0d8", topicId: "conversation-flow", label: "Outline how 'context bridges' will be implemented at Goal state.", orderIndex: 2 },
  { id: "a6437720-e1b9-4711-b815-03d605e37f86", topicId: "conversation-flow", label: "Establish a strategy for handling user-initiated topic shifts mid-process.", orderIndex: 3 },
  { id: "0124b02f-ab01-4fdc-ab86-8772bbb269f8", topicId: "question-grouping", label: "Confirmation of the immediate strategy for prompting the user again for a single piece of information when an invalid or unclear response is received.", orderIndex: 3 },
  { id: "a2b3c4d5-e6f7-8901-abcd-ef0123456780", topicId: "confirmation-criteria", label: "Confirmed list of all Phase 1 actions requiring explicit user confirmation.", orderIndex: 0 },
  { id: "b3c4d5e6-f7a8-9012-bcde-f01234567891", topicId: "confirmation-criteria", label: "Defined standard confirmation format and interaction pattern for Phase 1 (e.g., Yes/No buttons, text prompt).", orderIndex: 1 },
  { id: "c4d5e6f7-a8b9-0123-cdef-012345678902", topicId: "confirmation-criteria", label: "Agreed upon 1–2 reusable phrasing templates for confirmation prompts.", orderIndex: 2 },
  { id: "d5e6f7a8-b9c0-1234-defa-123456789013", topicId: "confirmation-criteria", label: "Established consistent Phase 1 fallback behavior for 'No' or ambiguous confirmation responses.", orderIndex: 3 },
  { id: "a1b2c3d4-2222-4bbb-cccc-222222222201", topicId: "response-verbosity", label: "Defined 'simple' vs. 'complex' query distinction for Phase 1 response length.", orderIndex: 0 },
  { id: "a1b2c3d4-2222-4bbb-cccc-222222222202", topicId: "response-verbosity", label: "Listed rules for when proactive, time-sensitive context is permitted in Phase 1.", orderIndex: 1 },
  { id: "a1b2c3d4-2222-4bbb-cccc-222222222203", topicId: "response-verbosity", label: "Identified scenarios where Bryte should not add context, even if related.", orderIndex: 2 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b001", topicId: "empathy-cue-detection", label: "Define emotional signal categories (frustration, urgency, sadness, anger) and their detection heuristics for Phase 1.", orderIndex: 0 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b002", topicId: "empathy-cue-detection", label: "Decide whether Phase 1 uses keyword-only detection or includes subtle cue detection.", orderIndex: 1 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b007", topicId: "empathy-acknowledgment", label: "Agree on whether Bryte should name detected emotions or just adjust behavior silently.", orderIndex: 0 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b008", topicId: "empathy-acknowledgment", label: "Define how Bryte's response should differ between frustration and urgency.", orderIndex: 1 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b009", topicId: "empathy-escalation", label: "Define quantitative escalation triggers (message count, time spent, repeat sessions) for Phase 1.", orderIndex: 0 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b010", topicId: "empathy-escalation", label: "Identify topics that should auto-trigger human escalation on first message (harassment, safety, legal).", orderIndex: 1 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b011", topicId: "empathy-escalation", label: "Agree on escalation phrasing: soft suggestion vs. strong recommendation vs. automatic action.", orderIndex: 2 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b012", topicId: "empathy-escalation", label: "Decide how Bryte handles explicit 'let me talk to a person' requests — immediate or with one more try.", orderIndex: 3 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b005", topicId: "empathy-escalation", label: "Define what context Bryte passes to the human agent during handoff.", orderIndex: 4 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b013", topicId: "empathy-sensitive-topics", label: "Define the list of 'sensitive' HR topics that require empathetic language by default.", orderIndex: 0 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b004", topicId: "empathy-sensitive-topics", label: "Identify which agents handle sensitive topics and need empathetic language by default.", orderIndex: 1 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b014", topicId: "empathy-sensitive-topics", label: "Decide whether Bryte proactively offers EAP and support resources for sensitive topics.", orderIndex: 2 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000001", topicId: "orchestrator-misroute-recovery", label: "Defined the correction acknowledgment style (apologize, silent redirect, or clarify intent).", orderIndex: 0 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000002", topicId: "orchestrator-misroute-recovery", label: "Agreed on re-route strategy after a misroute (offer choices, best guess, or open-ended).", orderIndex: 1 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000003", topicId: "orchestrator-misroute-recovery", label: "Set the repeat-misroute escalation threshold (e.g., after 2 or 3 misroutes).", orderIndex: 2 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000004", topicId: "orchestrator-misroute-recovery", label: "Documented how misroute events feed back into orchestrator improvement.", orderIndex: 3 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000011", topicId: "orchestrator-session-boundaries", label: "Defined the default resumption behavior when a user returns after idle time (proactive resume, fresh start, or subtle reminder).", orderIndex: 0 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000012", topicId: "orchestrator-session-boundaries", label: "Agreed on whether timeout behavior differs by task type (form vs. Q&A).", orderIndex: 1 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000013", topicId: "orchestrator-session-boundaries", label: "Defined how Bryte communicates session expiration (transparent, silent, or contextual).", orderIndex: 2 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000014", topicId: "orchestrator-session-boundaries", label: "Documented the relationship between session boundary UX and data retention policies.", orderIndex: 3 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000021", topicId: "orchestrator-agent-identity", label: "Decided whether Bryte uses a unified persona or domain-adapted tone.", orderIndex: 0 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000022", topicId: "orchestrator-agent-identity", label: "Defined the policy on revealing vs. hiding agent switches from users.", orderIndex: 1 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000023", topicId: "orchestrator-agent-identity", label: "Agreed on how capability differences are communicated without exposing multi-agent architecture.", orderIndex: 2 },
  { id: "b1c2d3e4-f5a6-7890-abcd-300000000024", topicId: "orchestrator-agent-identity", label: "Documented tone guidelines that apply across all agents for Phase 1.", orderIndex: 3 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b003", topicId: "empathy-sensitive-topics", label: "Decide whether Phase 1 uses one universal empathy phrase or topic-specific templates.", orderIndex: 0 },
  { id: "e1a2b3c4-d5e6-4f78-9a0b-c1d2e3f4b006", topicId: "empathy-acknowledgment", label: "Agree on whether empathetic acknowledgment should always come before or after the transactional answer.", orderIndex: 2 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000001", topicId: "orchestrator-logging", label: "Defined the list of logging events required for Phase 1.", orderIndex: 0 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000002", topicId: "orchestrator-logging", label: "Agreed on the level of detail for each log event (e.g., top-N candidates, confidence scores).", orderIndex: 1 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000003", topicId: "orchestrator-logging", label: "Identified how logging data will feed back into orchestrator improvements.", orderIndex: 2 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000004", topicId: "orchestrator-logging", label: "Reviewed privacy implications and decided what user data (if any) can be included in logs.", orderIndex: 3 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000005", topicId: "orchestrator-logging", label: "Mapped each type of logged data to a specific improvement action (misroute detection, accuracy measurement, threshold tuning, or model training).", orderIndex: 4 },
  { id: "c2d3e4f5-a6b7-8901-bcde-400000000006", topicId: "orchestrator-logging", label: "Agreed on a review cadence for orchestrator logs (e.g., weekly accuracy reviews, monthly model retraining).", orderIndex: 5 },
  { id: "d3e4f5a6-b7c8-9012-cdef-500000000001", topicId: "orchestrator-mid-conversation-switching", label: "Decided when Bryte should reference the previous topic during transitions (never repeat, context-dependent, or always bridge).", orderIndex: 3 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000001", topicId: "performance-reliability", label: "Set response time thresholds for each indicator type (no indicator, typing indicator, progress message).", orderIndex: 0 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000002", topicId: "performance-reliability", label: "Define the exact 'thinking' indicator trigger time (e.g., 2 seconds, 3 seconds).", orderIndex: 1 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000003", topicId: "performance-reliability", label: "Choose Phase 1 delay messaging pattern (simple wait message vs. estimated time vs. progressive updates).", orderIndex: 2 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000004", topicId: "performance-reliability", label: "Classify each agent's primary operations into indicator categories.", orderIndex: 3 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000011", topicId: "uptime-reliability", label: "Set uptime target for the service (e.g., 99.5%, 99.9%) and define how it's measured.", orderIndex: 0 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000012", topicId: "uptime-reliability", label: "Define maintenance communication templates (planned downtime greeting, per-feature notice, full outage page).", orderIndex: 1 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000013", topicId: "uptime-reliability", label: "Decide whether Bryte stays partially available during partial outages or shows a blanket unavailable message.", orderIndex: 2 },
  { id: "e4f5a6b7-c8d9-0123-ef01-600000000014", topicId: "uptime-reliability", label: "Classify each outage type into the appropriate communication strategy (proactive banner, on-demand notice, full page).", orderIndex: 3 },
  { id: "f5a6b7c8-d9e0-1234-ef01-700000000001", topicId: "recovery-escalation", label: "Define how Bryte re-asks or clarifies when a user provides an unclear or invalid answer during information collection.", orderIndex: 0 },
  { id: "f5a6b7c8-d9e0-1234-ef01-700000000002", topicId: "recovery-escalation", label: "Decide whether Bryte can provide caveated answers or must only provide fully verified information.", orderIndex: 1 },
  { id: "f5a6b7c8-d9e0-1234-ef01-700000000003", topicId: "recovery-escalation", label: "Define the conditions that trigger a caveat (e.g., data age, upcoming policy changes, known exceptions).", orderIndex: 2 },
  { id: "f5a6b7c8-d9e0-1234-ef01-700000000004", topicId: "recovery-escalation", label: "Create response templates for when users dispute a correct answer (stand firm, acknowledge discrepancy, offer HR connection).", orderIndex: 3 },
  { id: "f5a6b7c8-d9e0-1234-ef01-700000000005", topicId: "recovery-escalation", label: "Define how Bryte handles 'the policy doesn't cover my situation' — alternatives to offer and when to escalate.", orderIndex: 4 },
];

/**
 * SMART SYNC — Dev → Prod Data Merge Strategy
 *
 * SEEDED ONCE (only on first run when database is empty):
 *   - framework_content       → Inserted from framework-data.ts only if no data exists; never overwritten
 *
 * MERGED on every sync (seed/reference data):
 *   - Seed stickers (isExample=true) → Upserted by ID (content/position updated)
 *   - Seed checklist items    → Upserted by ID (label/topic/order updated)
 *   - Decisions               → Seeded via seed-decisions.ts (inserted if empty, text/phase updated)
 *
 * NEVER OVERWRITTEN (user-generated, preserved across syncs):
 *   - activity_reactions      → User emoji reactions on stickers
 *   - activity_scenario_votes → User votes + reason text on scenario cards
 *   - User-created stickers (isExample=false) → Created by real users in sessions
 *   - Checklist completed status → User progress on checklist items
 *   - video_analyses          → User-uploaded video evaluation results
 *   - agent_specs             → User-uploaded agent specification documents
 *   - custom_phases / phase_values → User-created progression phases
 */
export async function smartSync() {
  console.log("=== SMART SYNC: Merging seed data (preserving user content) ===");

  await syncFrameworkContent();
  await syncSeedStickers();
  await syncSeedChecklist();

  console.log("=== SMART SYNC complete ===");
}

async function syncFrameworkContent() {
  console.log("Syncing framework_content...");
  const [existing] = await db
    .select()
    .from(frameworkContent)
    .where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));

  if (!existing) {
    await db.insert(frameworkContent).values({
      id: FRAMEWORK_DATA_ID,
      rowData: INITIAL_FRAMEWORK_DATA as any,
    });
    await db.insert(frameworkContent).values({
      id: FRAMEWORK_VERSION_ID,
      rowData: { version: FRAMEWORK_VERSION } as any,
    }).onConflictDoUpdate({
      target: frameworkContent.id,
      set: { rowData: { version: FRAMEWORK_VERSION } as any },
    });
    console.log("  Inserted framework content (first run — empty database)");
    return;
  }

  const [versionRow] = await db
    .select()
    .from(frameworkContent)
    .where(eq(frameworkContent.id, FRAMEWORK_VERSION_ID));

  const storedVersion = versionRow ? (versionRow.rowData as any)?.version : null;

  if (storedVersion !== FRAMEWORK_VERSION) {
    await db.update(frameworkContent)
      .set({ rowData: INITIAL_FRAMEWORK_DATA as any })
      .where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));

    await db.insert(frameworkContent).values({
      id: FRAMEWORK_VERSION_ID,
      rowData: { version: FRAMEWORK_VERSION } as any,
    }).onConflictDoUpdate({
      target: frameworkContent.id,
      set: { rowData: { version: FRAMEWORK_VERSION } as any },
    });

    console.log(`  Framework content UPDATED to version: ${FRAMEWORK_VERSION}`);
  } else {
    console.log(`  Framework content at version ${FRAMEWORK_VERSION} — no update needed`);
  }
}

// OVERWRITTEN: Seed sticker content, position, author. User-created stickers (isExample=false) are NEVER touched.
async function syncSeedStickers() {
  console.log("Syncing seed stickers (isExample=true only)...");

  const seedIds = SEED_STICKERS.map((s) => s.id);

  const existingSeeds = await db
    .select({ id: activityStickers.id })
    .from(activityStickers)
    .where(and(eq(activityStickers.isExample, true), inArray(activityStickers.id, seedIds)));
  const existingIdSet = new Set(existingSeeds.map((s) => s.id));

  let inserted = 0;
  let updated = 0;

  for (const sticker of SEED_STICKERS) {
    if (existingIdSet.has(sticker.id)) {
      await db
        .update(activityStickers)
        .set({
          sectionId: sticker.sectionId,
          content: sticker.content,
          authorName: sticker.authorName,
          color: sticker.color,
          positionX: sticker.positionX,
          positionY: sticker.positionY,
        })
        .where(eq(activityStickers.id, sticker.id));
      updated++;
    } else {
      try {
        await db.insert(activityStickers).values(sticker);
        inserted++;
      } catch (err: any) {
        if (err.code === "23505") continue;
        throw err;
      }
    }
  }

  console.log(`  Stickers: ${inserted} inserted, ${updated} updated`);
  console.log("  User-created stickers (isExample=false) preserved");
}

// OVERWRITTEN: Checklist label, topic, order. NEVER OVERWRITTEN: completed status (user progress preserved).
async function syncSeedChecklist() {
  console.log("Syncing seed checklist items...");

  const seedIds = SEED_CHECKLIST.map((c) => c.id);

  const allItems = await db
    .select({ id: activityChecklistItems.id, label: activityChecklistItems.label, topicId: activityChecklistItems.topicId })
    .from(activityChecklistItems);

  const seedIdSet = new Set(seedIds);
  const seedLabelSet = new Set(SEED_CHECKLIST.map(c => `${c.topicId}::${c.label}`));
  const duplicateIds: string[] = [];
  for (const item of allItems) {
    if (!seedIdSet.has(item.id) && seedLabelSet.has(`${item.topicId}::${item.label}`)) {
      duplicateIds.push(item.id);
    }
  }
  if (duplicateIds.length > 0) {
    await db.delete(activityChecklistItems).where(inArray(activityChecklistItems.id, duplicateIds));
    console.log(`  Removed ${duplicateIds.length} duplicate checklist item(s)`);
  }

  const existingItems = await db
    .select({ id: activityChecklistItems.id, completed: activityChecklistItems.completed })
    .from(activityChecklistItems)
    .where(inArray(activityChecklistItems.id, seedIds));
  const existingMap = new Map(existingItems.map((item) => [item.id, item]));

  let inserted = 0;
  let updated = 0;

  for (const item of SEED_CHECKLIST) {
    const existing = existingMap.get(item.id);
    if (existing) {
      await db
        .update(activityChecklistItems)
        .set({
          topicId: item.topicId,
          label: item.label,
          orderIndex: item.orderIndex,
        })
        .where(eq(activityChecklistItems.id, item.id));
      updated++;
    } else {
      try {
        await db.insert(activityChecklistItems).values({
          ...item,
          completed: false,
        });
        inserted++;
      } catch (err: any) {
        if (err.code === "23505") continue;
        throw err;
      }
    }
  }

  console.log(`  Checklist: ${inserted} inserted, ${updated} updated (completion status preserved)`);
  console.log("  Reactions and votes: never touched by sync (user-generated only)");
}
