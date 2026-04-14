import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, integer, real, timestamp, boolean, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const PRINCIPLE_CATEGORIES = [
  "Orchestrator",
  "Conversation Flow",
  "Tone & Voice",
  "Empathy",
  "Conversation Memory",
  "Recovery & Escalation",
  "Domain Knowledge",
  "Performance & Reliability",
] as const;

export type PrincipleCategory = typeof PRINCIPLE_CATEGORIES[number];

export const DECISION_STATUSES = ["open", "in_discussion", "decided"] as const;
export type DecisionStatus = typeof DECISION_STATUSES[number];

export const DECISION_PHASES = ["phase1", "goal", "both"] as const;
export type DecisionPhase = typeof DECISION_PHASES[number];

export const RESPONSIBILITY_OPTIONS = [
  "Design",
  "Product",
  "Engineering",
  "Design & Product",
  "Design & Engineering",
  "Product & Engineering",
  "All Teams",
] as const;
export type Responsibility = typeof RESPONSIBILITY_OPTIONS[number];

export const decisions = pgTable("decisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  responsibility: text("responsibility").notNull(),
  status: text("status").notNull().default("open"),
  phase: text("phase").notNull().default("both"),
  answer: text("answer"),
  dueDate: text("due_date"),
  sortOrder: integer("sort_order").notNull().default(0),
  displayLabel: text("display_label"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDecisionSchema = createInsertSchema(decisions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDecision = z.infer<typeof insertDecisionSchema>;
export type Decision = typeof decisions.$inferSelect;

export const customPhases = pgTable("custom_phases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const phaseValues = pgTable("phase_values", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phaseId: varchar("phase_id").notNull(),
  criterionKey: text("criterion_key").notNull(),
  value: text("value").notNull(),
});

export const insertCustomPhaseSchema = createInsertSchema(customPhases).omit({
  id: true,
  createdAt: true,
});

export type InsertCustomPhase = z.infer<typeof insertCustomPhaseSchema>;
export type CustomPhase = typeof customPhases.$inferSelect;

export const insertPhaseValueSchema = createInsertSchema(phaseValues).omit({
  id: true,
});

export type InsertPhaseValue = z.infer<typeof insertPhaseValueSchema>;
export type PhaseValue = typeof phaseValues.$inferSelect;

export const frameworkContent = pgTable("framework_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rowData: json("row_data").notNull(),
});

export const videoAnalyses = pgTable("video_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoFileName: text("video_file_name").notNull(),
  milestone: integer("milestone").notNull(),
  evaluations: json("evaluations").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  averageRating: real("average_rating").notNull(),
  agentSpecId: varchar("agent_spec_id"),
  agentSpecName: text("agent_spec_name"),
  domainEvaluation: json("domain_evaluation"),
});

export const agentSpecs = pgTable("agent_specs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  specContent: text("spec_content").notNull(),
  uploadDate: timestamp("upload_date").notNull().defaultNow(),
});

export const insertFrameworkContentSchema = createInsertSchema(frameworkContent).pick({
  rowData: true,
});

export type InsertFrameworkContent = z.infer<typeof insertFrameworkContentSchema>;
export type FrameworkContent = typeof frameworkContent.$inferSelect;

export const insertVideoAnalysisSchema = createInsertSchema(videoAnalyses).omit({
  id: true,
  timestamp: true,
});

export type InsertVideoAnalysis = z.infer<typeof insertVideoAnalysisSchema>;
export type VideoAnalysis = typeof videoAnalyses.$inferSelect;

export const insertAgentSpecSchema = createInsertSchema(agentSpecs).omit({
  id: true,
  uploadDate: true,
});

export type InsertAgentSpec = z.infer<typeof insertAgentSpecSchema>;
export type AgentSpec = typeof agentSpecs.$inferSelect;

export const bryteExamples = pgTable("bryte_examples", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  criterionKey: text("criterion_key").notNull(),
  category: text("category").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBryteExampleSchema = createInsertSchema(bryteExamples).omit({
  id: true,
  createdAt: true,
});

export type InsertBryteExample = z.infer<typeof insertBryteExampleSchema>;
export type BryteExample = typeof bryteExamples.$inferSelect;

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(),
  content: text("content").notNull(),
  timestamp: text("timestamp").notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export interface ExcelRow {
  [key: string]: string | number | boolean | null;
}

export interface ExcelData {
  headers: string[];
  rows: ExcelRow[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data?: ExcelData;
}

export interface ChatRequest {
  message: string;
  context?: ExcelData;
}

export interface ChatResponse {
  message: string;
  timestamp: string;
}


export interface CriterionEvaluation {
  criterion: string;
  rating: number;
  feedback: string;
}

export interface VideoAnalysisRequest {
  milestone: number;
}

export interface VideoAnalysisResult {
  success: boolean;
  milestone: number;
  evaluations: CriterionEvaluation[];
  agentSpecName?: string;
  domainEvaluation?: DomainEvaluation;
  error?: string;
}

export interface SavedVideoAnalysis {
  id: string;
  videoFileName: string;
  milestone: number;
  evaluations: CriterionEvaluation[];
  timestamp: string;
  averageRating: number;
  agentSpecId?: string;
  agentSpecName?: string;
  domainEvaluation?: DomainEvaluation;
}

export interface DomainEvaluation {
  specName: string;
  overallCompliance: number;
  findings: DomainFinding[];
}

export interface DomainFinding {
  category: string;
  status: "pass" | "fail" | "partial";
  details: string;
  severity?: "critical" | "major" | "minor";
}

export const activityStickers = pgTable("activity_stickers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sectionId: text("section_id").notNull(),
  content: text("content").notNull(),
  authorName: text("author_name").notNull(),
  authorId: text("author_id").notNull().default(""),
  color: text("color").notNull().default("yellow"),
  positionX: integer("position_x").notNull().default(0),
  positionY: integer("position_y").notNull().default(0),
  isExample: boolean("is_example").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityReactions = pgTable("activity_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  stickerId: varchar("sticker_id").notNull(),
  type: text("type").notNull(),
  authorName: text("author_name").notNull(),
  authorId: text("author_id").notNull().default(""),
}, (table) => [
  uniqueIndex("uq_reaction_sticker_type_author").on(table.stickerId, table.type, table.authorId),
]);

export const activityChecklistItems = pgTable("activity_checklist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  topicId: text("topic_id").notNull(),
  label: text("label").notNull(),
  completed: boolean("completed").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
});

export const activityScenarioVotes = pgTable("activity_scenario_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scenarioId: text("scenario_id").notNull(),
  optionId: text("option_id").notNull(),
  authorName: text("author_name").notNull(),
  authorId: text("author_id").notNull().default(""),
  reason: text("reason"),
}, (table) => [
  uniqueIndex("uq_vote_scenario_author").on(table.scenarioId, table.authorId),
]);


export const insertActivityStickerSchema = createInsertSchema(activityStickers).omit({
  id: true,
  createdAt: true,
});

export const insertActivityReactionSchema = createInsertSchema(activityReactions).omit({
  id: true,
});

export const insertActivityChecklistItemSchema = createInsertSchema(activityChecklistItems).omit({
  id: true,
});

export const insertActivityScenarioVoteSchema = createInsertSchema(activityScenarioVotes).omit({
  id: true,
});

export type ActivitySticker = typeof activityStickers.$inferSelect;
export type InsertActivitySticker = z.infer<typeof insertActivityStickerSchema>;
export type ActivityReaction = typeof activityReactions.$inferSelect;
export type InsertActivityReaction = z.infer<typeof insertActivityReactionSchema>;
export type ActivityChecklistItem = typeof activityChecklistItems.$inferSelect;
export type InsertActivityChecklistItem = z.infer<typeof insertActivityChecklistItemSchema>;
export type ActivityScenarioVote = typeof activityScenarioVotes.$inferSelect;
export type InsertActivityScenarioVote = z.infer<typeof insertActivityScenarioVoteSchema>;

export interface ConversationAction {
  label: string;
  type: "button" | "link";
}

export interface ConversationTurn {
  speaker: "Employee" | "Bryte";
  message: string;
  actions?: ConversationAction[];
}

export interface ConversationExampleA2UI {
  type: "conversation_example";
  explanation: string;
  notImplementedInPhase1?: boolean;
  badExample: {
    label: string;
    turns: ConversationTurn[];
    reason?: string;
  };
  phase1GoodExample: {
    label: string;
    turns: ConversationTurn[];
  };
  goalGoodExample: {
    label: string;
    turns: ConversationTurn[];
  };
  impact: string;
  phase1RelatedCriteria?: string[];
  goalRelatedCriteria?: string[];
  /** @deprecated Use phase1GoodExample instead */
  goodExample?: {
    label: string;
    turns: ConversationTurn[];
  };
  /** @deprecated Use phase1RelatedCriteria/goalRelatedCriteria instead */
  relatedCriteria?: string[];
}

export const ASSESSMENT_STATUSES = ["in_progress", "completed"] as const;
export type AssessmentStatus = typeof ASSESSMENT_STATUSES[number];

export const EVALUATION_STATES = ["not_reviewed", "meets", "does_not_meet"] as const;
export type EvaluationState = typeof EVALUATION_STATES[number];

export const SCORECARD_EVALUATION_STATES = ["not_reviewed", "yes", "no", "partial"] as const;
export type ScorecardEvaluationState = typeof SCORECARD_EVALUATION_STATES[number];

export const criteria = pgTable("criteria", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCriterionSchema = createInsertSchema(criteria).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCriterion = z.infer<typeof insertCriterionSchema>;
export type Criterion = typeof criteria.$inferSelect;

export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentName: text("agent_name").notNull(),
  targetRelease: text("target_release").notNull().default(""),
  scorecardIds: json("scorecard_ids").notNull().default([]),
  reviewerName: text("reviewer_name").notNull(),
  status: text("status").notNull().default("in_progress"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastUpdatedBy: text("last_updated_by").notNull(),
  lastUpdatedAt: timestamp("last_updated_at").notNull().defaultNow(),
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
  lastUpdatedAt: true,
}).extend({
  status: z.enum(ASSESSMENT_STATUSES),
});

export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Assessment = typeof assessments.$inferSelect;

export const assessmentChecklistItems = pgTable("assessment_checklist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: varchar("assessment_id").notNull(),
  criterionId: varchar("criterion_id").notNull(),
  evaluationState: text("evaluation_state").notNull().default("not_reviewed"),
  acknowledgedNew: boolean("acknowledged_new").notNull().default(false),
});

export const insertAssessmentChecklistItemSchema = createInsertSchema(assessmentChecklistItems).omit({
  id: true,
});

export type InsertAssessmentChecklistItem = z.infer<typeof insertAssessmentChecklistItemSchema>;
export type AssessmentChecklistItem = typeof assessmentChecklistItems.$inferSelect;

export const discussionFlags = pgTable("discussion_flags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  criterionKey: text("criterion_key").notNull(),
  category: text("category").notNull(),
  flagged: boolean("flagged").notNull().default(true),
  flaggedAt: timestamp("flagged_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("uq_discussion_flag_criterion_category").on(table.criterionKey, table.category),
]);

export const insertDiscussionFlagSchema = createInsertSchema(discussionFlags).omit({
  id: true,
  flaggedAt: true,
});

export type InsertDiscussionFlag = z.infer<typeof insertDiscussionFlagSchema>;
export type DiscussionFlag = typeof discussionFlags.$inferSelect;

export const analysisNotes = pgTable("analysis_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  activityId: text("activity_id").notNull(),
  content: text("content").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("uq_analysis_note_category_activity").on(table.category, table.activityId),
]);

export const insertAnalysisNoteSchema = createInsertSchema(analysisNotes).omit({
  id: true,
  updatedAt: true,
});

export type InsertAnalysisNote = z.infer<typeof insertAnalysisNoteSchema>;
export type AnalysisNote = typeof analysisNotes.$inferSelect;

export const assessmentScorecardEvaluations = pgTable("assessment_scorecard_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: varchar("assessment_id").notNull(),
  agentName: text("agent_name").notNull().default(""),
  scorecardId: integer("scorecard_id").notNull(),
  criterionIndex: integer("criterion_index").notNull(),
  evaluation: text("evaluation").notNull().default("not_reviewed"),
  note: text("note").notNull().default(""),
}, (table) => [
  uniqueIndex("uq_assessment_agent_scorecard_criterion").on(table.assessmentId, table.agentName, table.scorecardId, table.criterionIndex),
]);

export const insertAssessmentScorecardEvaluationSchema = createInsertSchema(assessmentScorecardEvaluations).omit({
  id: true,
});

export type InsertAssessmentScorecardEvaluation = z.infer<typeof insertAssessmentScorecardEvaluationSchema>;
export type AssessmentScorecardEvaluation = typeof assessmentScorecardEvaluations.$inferSelect;
