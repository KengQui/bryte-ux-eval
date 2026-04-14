import type { ChatMessage, InsertChatMessage, ExcelData, SavedVideoAnalysis, CriterionEvaluation, AgentSpec, InsertAgentSpec, DomainEvaluation, Decision, InsertDecision, CustomPhase, InsertCustomPhase, PhaseValue, InsertPhaseValue, BryteExample, InsertBryteExample, ActivitySticker, InsertActivitySticker, ActivityReaction, InsertActivityReaction, ActivityChecklistItem, InsertActivityChecklistItem, ActivityScenarioVote, InsertActivityScenarioVote, Assessment, InsertAssessment, AssessmentChecklistItem, InsertAssessmentChecklistItem, Criterion, InsertCriterion, EvaluationState, AnalysisNote, DiscussionFlag, AssessmentScorecardEvaluation, ScorecardEvaluationState } from "@shared/schema";
import { videoAnalyses, agentSpecs, decisions, customPhases, phaseValues, bryteExamples, frameworkContent, activityStickers, activityReactions, activityChecklistItems, activityScenarioVotes, assessments, assessmentChecklistItems, criteria, analysisNotes, discussionFlags, assessmentScorecardEvaluations, PRINCIPLE_CATEGORIES } from "@shared/schema";
import { randomUUID } from "crypto";
import { INITIAL_FRAMEWORK_DATA } from "./framework-data";
import { db } from "./db";
import { eq, desc, and, asc } from "drizzle-orm";

const FRAMEWORK_DATA_ID = "__framework_data__";

export interface IStorage {
  setFrameworkData(data: ExcelData): Promise<void>;
  getFrameworkData(): Promise<ExcelData | null>;
  clearFrameworkData(): Promise<void>;
  getChatMessages(): Promise<ChatMessage[]>;
  addChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  clearChatMessages(): Promise<void>;
  saveVideoAnalysis(
    videoFileName: string,
    milestone: number,
    evaluations: CriterionEvaluation[],
    agentSpecId?: string,
    agentSpecName?: string,
    domainEvaluation?: DomainEvaluation
  ): Promise<SavedVideoAnalysis>;
  getVideoAnalyses(): Promise<SavedVideoAnalysis[]>;
  getVideoAnalysisById(id: string): Promise<SavedVideoAnalysis | null>;
  deleteVideoAnalysis(id: string): Promise<boolean>;
  createAgentSpec(spec: InsertAgentSpec): Promise<AgentSpec>;
  getAllAgentSpecs(): Promise<AgentSpec[]>;
  getAgentSpecById(id: string): Promise<AgentSpec | null>;
  getAgentSpecByName(name: string): Promise<AgentSpec | null>;
  updateAgentSpec(id: string, spec: Partial<InsertAgentSpec>): Promise<AgentSpec | null>;
  deleteAgentSpec(id: string): Promise<boolean>;
  getDecisions(): Promise<Decision[]>;
  getDecisionsByCategory(category: string): Promise<Decision[]>;
  createDecision(decision: InsertDecision): Promise<Decision>;
  updateDecision(id: string, updates: Partial<InsertDecision>): Promise<Decision | null>;
  deleteDecision(id: string): Promise<boolean>;
  getCustomPhases(): Promise<CustomPhase[]>;
  createCustomPhase(phase: InsertCustomPhase): Promise<CustomPhase>;
  updateCustomPhase(id: string, updates: Partial<InsertCustomPhase>): Promise<CustomPhase | null>;
  deleteCustomPhase(id: string): Promise<boolean>;
  getPhaseValues(phaseId: string): Promise<PhaseValue[]>;
  setPhaseValue(phaseId: string, criterionKey: string, value: string): Promise<PhaseValue>;
  deletePhaseValue(phaseId: string, criterionKey: string): Promise<boolean>;
  getBryteExamplesByCategory(category: string): Promise<BryteExample[]>;
  getBryteExampleCriterionKeys(): Promise<string[]>;
  addCriterion(category: string, criterionName: string, phase1Value: string, goalValue: string, source: string, afterSubHeader?: string): Promise<{ success: boolean; error?: string }>;
  addSection(category: string, sectionName: string): Promise<boolean>;
  deleteCriterion(category: string, criterionName: string): Promise<boolean>;
  moveCriterion(category: string, criterionName: string, toSubSection: string): Promise<boolean>;
  updateCriterion(category: string, originalName: string, updates: { criterionName?: string; phase1Value?: string; goalValue?: string }): Promise<boolean>;

  getActivityStickers(): Promise<ActivitySticker[]>;
  createActivitySticker(sticker: InsertActivitySticker): Promise<ActivitySticker>;
  deleteActivitySticker(id: string): Promise<void>;
  getActivityReactions(): Promise<ActivityReaction[]>;
  createActivityReaction(reaction: InsertActivityReaction): Promise<ActivityReaction>;
  deleteActivityReaction(id: string): Promise<void>;
  findActivityReaction(stickerId: string, type: string, authorId: string): Promise<ActivityReaction | undefined>;
  getActivityChecklistItems(topicId?: string): Promise<ActivityChecklistItem[]>;
  createActivityChecklistItem(item: InsertActivityChecklistItem): Promise<ActivityChecklistItem>;
  updateActivityChecklistItem(id: string, completed: boolean): Promise<ActivityChecklistItem | undefined>;
  getActivityScenarioVotes(): Promise<ActivityScenarioVote[]>;
  createActivityScenarioVote(vote: InsertActivityScenarioVote): Promise<ActivityScenarioVote>;
  findActivityScenarioVote(scenarioId: string, authorId: string): Promise<ActivityScenarioVote | undefined>;
  updateActivityScenarioVote(id: string, optionId: string, reason?: string | null): Promise<ActivityScenarioVote | undefined>;
  deleteActivityScenarioVote(id: string): Promise<void>;

  getAllCriteria(): Promise<Criterion[]>;
  syncCriteriaFromFramework(): Promise<void>;

  getAssessments(): Promise<Assessment[]>;
  getAssessmentById(id: string): Promise<Assessment | null>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  updateAssessment(id: string, updates: Partial<InsertAssessment>): Promise<Assessment | null>;
  deleteAssessment(id: string): Promise<boolean>;
  getAssessmentChecklistItems(assessmentId: string): Promise<AssessmentChecklistItem[]>;
  ensureChecklistItemsForAssessment(assessmentId: string): Promise<void>;
  updateAssessmentChecklistItem(id: string, updates: { evaluationState?: EvaluationState; acknowledgedNew?: boolean }): Promise<AssessmentChecklistItem | null>;

  getAnalysisNotes(category: string): Promise<AnalysisNote[]>;
  upsertAnalysisNote(category: string, activityId: string, content: string): Promise<AnalysisNote>;

  getDiscussionFlags(category: string): Promise<DiscussionFlag[]>;
  toggleDiscussionFlag(criterionKey: string, category: string): Promise<DiscussionFlag>;

  getAssessmentScorecardEvaluations(assessmentId: string): Promise<AssessmentScorecardEvaluation[]>;
  upsertAssessmentScorecardEvaluation(assessmentId: string, agentName: string, scorecardId: number, criterionIndex: number, evaluation: ScorecardEvaluationState, note: string): Promise<AssessmentScorecardEvaluation>;
}

export class MemStorage implements IStorage {
  private chatMessages: Map<string, ChatMessage> = new Map();

  async setFrameworkData(data: ExcelData): Promise<void> {
    const existing = await db.select().from(frameworkContent).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
    if (existing.length > 0) {
      await db.update(frameworkContent).set({ rowData: data as any }).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
    } else {
      await db.insert(frameworkContent).values({ id: FRAMEWORK_DATA_ID, rowData: data as any });
    }
  }

  async getFrameworkData(): Promise<ExcelData | null> {
    const [row] = await db.select().from(frameworkContent).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
    if (row) {
      return row.rowData as unknown as ExcelData;
    }
    await this.seedFrameworkData();
    const [seeded] = await db.select().from(frameworkContent).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
    return seeded ? (seeded.rowData as unknown as ExcelData) : null;
  }

  async clearFrameworkData(): Promise<void> {
    await db.delete(frameworkContent).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
  }

  private async seedFrameworkData(): Promise<void> {
    const [existing] = await db.select().from(frameworkContent).where(eq(frameworkContent.id, FRAMEWORK_DATA_ID));
    if (!existing) {
      await db.insert(frameworkContent).values({ id: FRAMEWORK_DATA_ID, rowData: INITIAL_FRAMEWORK_DATA as any });
    }
  }

  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values());
  }

  async addChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { ...insertMessage, id };
    this.chatMessages.set(id, message);
    return message;
  }

  async clearChatMessages(): Promise<void> {
    this.chatMessages.clear();
  }

  async saveVideoAnalysis(
    videoFileName: string,
    milestone: number,
    evaluations: CriterionEvaluation[],
    agentSpecId?: string,
    agentSpecName?: string,
    domainEvaluation?: DomainEvaluation
  ): Promise<SavedVideoAnalysis> {
    const avgRating = evaluations.length > 0
      ? evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length
      : 0;

    const [saved] = await db.insert(videoAnalyses).values({
      videoFileName,
      milestone,
      evaluations: evaluations as any,
      averageRating: avgRating,
      agentSpecId: agentSpecId || null,
      agentSpecName: agentSpecName || null,
      domainEvaluation: domainEvaluation ? (domainEvaluation as any) : null,
    }).returning();

    return {
      id: saved.id,
      videoFileName: saved.videoFileName,
      milestone: saved.milestone,
      evaluations: saved.evaluations as CriterionEvaluation[],
      timestamp: saved.timestamp.toISOString(),
      averageRating: saved.averageRating,
      agentSpecId: saved.agentSpecId || undefined,
      agentSpecName: saved.agentSpecName || undefined,
      domainEvaluation: saved.domainEvaluation as DomainEvaluation | undefined,
    };
  }

  async getVideoAnalyses(): Promise<SavedVideoAnalysis[]> {
    const results = await db.select().from(videoAnalyses).orderBy(desc(videoAnalyses.timestamp));
    return results.map(r => ({
      id: r.id,
      videoFileName: r.videoFileName,
      milestone: r.milestone,
      evaluations: r.evaluations as CriterionEvaluation[],
      timestamp: r.timestamp.toISOString(),
      averageRating: r.averageRating,
      agentSpecId: r.agentSpecId || undefined,
      agentSpecName: r.agentSpecName || undefined,
      domainEvaluation: r.domainEvaluation as DomainEvaluation | undefined,
    }));
  }

  async getVideoAnalysisById(id: string): Promise<SavedVideoAnalysis | null> {
    const [r] = await db.select().from(videoAnalyses).where(eq(videoAnalyses.id, id));
    if (!r) return null;
    return {
      id: r.id,
      videoFileName: r.videoFileName,
      milestone: r.milestone,
      evaluations: r.evaluations as CriterionEvaluation[],
      timestamp: r.timestamp.toISOString(),
      averageRating: r.averageRating,
      agentSpecId: r.agentSpecId || undefined,
      agentSpecName: r.agentSpecName || undefined,
      domainEvaluation: r.domainEvaluation as DomainEvaluation | undefined,
    };
  }

  async deleteVideoAnalysis(id: string): Promise<boolean> {
    const result = await db.delete(videoAnalyses).where(eq(videoAnalyses.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async createAgentSpec(spec: InsertAgentSpec): Promise<AgentSpec> {
    const [created] = await db.insert(agentSpecs).values(spec).returning();
    return created;
  }

  async getAllAgentSpecs(): Promise<AgentSpec[]> {
    return await db.select().from(agentSpecs).orderBy(desc(agentSpecs.uploadDate));
  }

  async getAgentSpecById(id: string): Promise<AgentSpec | null> {
    const [spec] = await db.select().from(agentSpecs).where(eq(agentSpecs.id, id));
    return spec || null;
  }

  async getAgentSpecByName(name: string): Promise<AgentSpec | null> {
    const [spec] = await db.select().from(agentSpecs).where(eq(agentSpecs.name, name));
    return spec || null;
  }

  async updateAgentSpec(id: string, updates: Partial<InsertAgentSpec>): Promise<AgentSpec | null> {
    const [updated] = await db
      .update(agentSpecs)
      .set(updates)
      .where(eq(agentSpecs.id, id))
      .returning();
    return updated || null;
  }

  async deleteAgentSpec(id: string): Promise<boolean> {
    const result = await db.delete(agentSpecs).where(eq(agentSpecs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getDecisions(): Promise<Decision[]> {
    return await db.select().from(decisions).orderBy(asc(decisions.sortOrder));
  }

  async getDecisionsByCategory(category: string): Promise<Decision[]> {
    return await db.select().from(decisions).where(eq(decisions.category, category)).orderBy(asc(decisions.sortOrder));
  }

  async createDecision(decision: InsertDecision): Promise<Decision> {
    const [created] = await db.insert(decisions).values(decision).returning();
    return created;
  }

  async updateDecision(id: string, updates: Partial<InsertDecision>): Promise<Decision | null> {
    const [updated] = await db
      .update(decisions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(decisions.id, id))
      .returning();
    return updated || null;
  }

  async deleteDecision(id: string): Promise<boolean> {
    const result = await db.delete(decisions).where(eq(decisions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getCustomPhases(): Promise<CustomPhase[]> {
    return await db.select().from(customPhases).orderBy(asc(customPhases.sortOrder));
  }

  async createCustomPhase(phase: InsertCustomPhase): Promise<CustomPhase> {
    const [created] = await db.insert(customPhases).values(phase).returning();
    return created;
  }

  async updateCustomPhase(id: string, updates: Partial<InsertCustomPhase>): Promise<CustomPhase | null> {
    const [updated] = await db
      .update(customPhases)
      .set(updates)
      .where(eq(customPhases.id, id))
      .returning();
    return updated || null;
  }

  async deleteCustomPhase(id: string): Promise<boolean> {
    await db.delete(phaseValues).where(eq(phaseValues.phaseId, id));
    const result = await db.delete(customPhases).where(eq(customPhases.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getPhaseValues(phaseId: string): Promise<PhaseValue[]> {
    return await db.select().from(phaseValues).where(eq(phaseValues.phaseId, phaseId));
  }

  async setPhaseValue(phaseId: string, criterionKey: string, value: string): Promise<PhaseValue> {
    const existing = await db.select().from(phaseValues)
      .where(and(eq(phaseValues.phaseId, phaseId), eq(phaseValues.criterionKey, criterionKey)));
    
    if (existing.length > 0) {
      const [updated] = await db.update(phaseValues)
        .set({ value })
        .where(and(eq(phaseValues.phaseId, phaseId), eq(phaseValues.criterionKey, criterionKey)))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(phaseValues).values({ phaseId, criterionKey, value }).returning();
    return created;
  }

  async deletePhaseValue(phaseId: string, criterionKey: string): Promise<boolean> {
    const result = await db.delete(phaseValues)
      .where(and(eq(phaseValues.phaseId, phaseId), eq(phaseValues.criterionKey, criterionKey)));
    return (result.rowCount ?? 0) > 0;
  }

  async getBryteExamplesByCategory(category: string): Promise<BryteExample[]> {
    return await db.select().from(bryteExamples).where(eq(bryteExamples.category, category)).orderBy(desc(bryteExamples.createdAt));
  }

  async getBryteExampleCriterionKeys(): Promise<string[]> {
    const results = await db.select({ criterionKey: bryteExamples.criterionKey }).from(bryteExamples);
    return Array.from(new Set(results.map(r => r.criterionKey)));
  }

  private findCategoryInsertIndex(data: ExcelData, category: string, afterSubHeader?: string): number {
    const rows = data.rows;
    const sectionHeaders = new Set([
      "Conversation Flow", "Tone & Voice", "Empathy", "Conversation Memory",
      "Recovery & Escalation", "Orchestrator", "Domain Knowledge", "Performance & Reliability",
    ]);

    let inCategory = false;
    let lastIndexInCategory = -1;
    let afterSubHeaderIndex = -1;

    for (let i = 0; i < rows.length; i++) {
      const label = rows[i]["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          inCategory = true;
          lastIndexInCategory = i;
          continue;
        } else if (inCategory) {
          break;
        }
      }
      if (inCategory) {
        lastIndexInCategory = i;
        if (afterSubHeader && label === afterSubHeader) {
          afterSubHeaderIndex = i;
        }
      }
    }

    if (afterSubHeader && afterSubHeaderIndex >= 0) {
      let insertAt = afterSubHeaderIndex + 1;
      while (insertAt < rows.length) {
        const label = rows[insertAt]["__EMPTY"] as string | undefined;
        if (!label) break;
        const p1 = rows[insertAt]["Phase 1 (R105)"] as string | undefined;
        const goal = rows[insertAt]["Goal"] as string | undefined;
        const isSubHeader = (!p1 || p1 === "") && (!goal || goal === "");
        if (isSubHeader || (label && sectionHeaders.has(label))) break;
        insertAt++;
      }
      return insertAt;
    }

    return lastIndexInCategory + 1;
  }

  async addCriterion(category: string, criterionName: string, phase1Value: string, goalValue: string, source: string, afterSubHeader?: string): Promise<{ success: boolean; error?: string }> {
    const data = await this.getFrameworkData();
    if (!data) {
      console.error("addCriterion failed: framework data is null");
      return { success: false, error: "Framework data not available. Please refresh and try again." };
    }
    if (!data.rows || !Array.isArray(data.rows)) {
      console.error("addCriterion failed: framework data rows missing or invalid");
      return { success: false, error: "Framework data is corrupted. Please refresh and try again." };
    }

    const insertIndex = this.findCategoryInsertIndex(data, category, afterSubHeader);
    console.log(`addCriterion: category="${category}", criterionName="${criterionName}", insertIndex=${insertIndex}, totalRows=${data.rows.length}`);

    if (insertIndex < 0) {
      console.error(`addCriterion failed: category "${category}" not found in framework data`);
      return { success: false, error: `Category "${category}" not found in framework data.` };
    }

    const newRow = {
      "__EMPTY": criterionName,
      "Phase 1 (R105)": phase1Value,
      "Goal": goalValue,
      "source": source,
    };

    data.rows.splice(insertIndex, 0, newRow);
    await this.setFrameworkData(data);
    console.log(`addCriterion success: "${criterionName}" added to "${category}" at index ${insertIndex}`);
    return { success: true };
  }

  async addSection(category: string, sectionName: string): Promise<boolean> {
    const data = await this.getFrameworkData();
    if (!data) return false;
    const insertIndex = this.findCategoryInsertIndex(data, category);
    if (insertIndex < 0) return false;

    const newRow = {
      "__EMPTY": sectionName,
      "Phase 1 (R105)": "",
      "Goal": "",
      "source": "",
    };

    data.rows.splice(insertIndex, 0, newRow);
    await this.setFrameworkData(data);
    return true;
  }

  async deleteCriterion(category: string, criterionName: string): Promise<boolean> {
    const data = await this.getFrameworkData();
    if (!data) return false;
    const sectionHeaders = new Set([
      "Conversation Flow", "Tone & Voice", "Empathy", "Conversation Memory",
      "Recovery & Escalation", "Orchestrator", "Domain Knowledge", "Performance & Reliability",
    ]);
    let inCategory = false;
    for (let i = 0; i < data.rows.length; i++) {
      const label = data.rows[i]["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          inCategory = true;
          continue;
        } else if (inCategory) {
          break;
        }
      }
      if (inCategory && label === criterionName) {
        data.rows.splice(i, 1);
        await this.setFrameworkData(data);
        return true;
      }
    }
    return false;
  }

  async moveCriterion(category: string, criterionName: string, toSubSection: string): Promise<boolean> {
    const data = await this.getFrameworkData();
    if (!data) return false;
    const sectionHeaders = new Set([
      "Conversation Flow", "Tone & Voice", "Empathy", "Conversation Memory",
      "Recovery & Escalation", "Orchestrator", "Domain Knowledge", "Performance & Reliability",
    ]);
    let inCategory = false;
    let sourceIndex = -1;
    let sourceRow: any = null;
    for (let i = 0; i < data.rows.length; i++) {
      const label = data.rows[i]["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          inCategory = true;
          continue;
        } else if (inCategory) {
          break;
        }
      }
      if (inCategory && label === criterionName) {
        sourceIndex = i;
        sourceRow = { ...data.rows[i] };
        break;
      }
    }
    if (sourceIndex === -1 || !sourceRow) return false;
    data.rows.splice(sourceIndex, 1);
    let targetIndex = -1;
    inCategory = false;
    for (let i = 0; i < data.rows.length; i++) {
      const label = data.rows[i]["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          inCategory = true;
          continue;
        } else if (inCategory) {
          break;
        }
      }
      if (inCategory && label === toSubSection) {
        targetIndex = i;
      }
    }
    if (targetIndex === -1) return false;
    let insertAt = targetIndex + 1;
    for (let i = targetIndex + 1; i < data.rows.length; i++) {
      const label = data.rows[i]["__EMPTY"] as string | undefined;
      const source = data.rows[i]["source"] as string | undefined;
      const p1 = data.rows[i]["Phase 1 (R105)"] as string | undefined;
      const goal = data.rows[i]["Goal"] as string | undefined;
      const isSubHeader = (!source || source === "") && (!p1 || p1 === "") && (!goal || goal === "");
      if (isSubHeader || (label && sectionHeaders.has(label))) break;
      insertAt = i + 1;
    }
    data.rows.splice(insertAt, 0, sourceRow);
    await this.setFrameworkData(data);
    return true;
  }

  async updateCriterion(category: string, originalName: string, updates: { criterionName?: string; phase1Value?: string; goalValue?: string }): Promise<boolean> {
    const data = await this.getFrameworkData();
    if (!data) return false;
    const sectionHeaders = new Set([
      "Conversation Flow", "Tone & Voice", "Empathy", "Conversation Memory",
      "Recovery & Escalation", "Orchestrator", "Domain Knowledge", "Performance & Reliability",
    ]);
    let inCategory = false;
    for (let i = 0; i < data.rows.length; i++) {
      const label = data.rows[i]["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          inCategory = true;
          continue;
        } else if (inCategory) {
          break;
        }
      }
      if (inCategory && label === originalName) {
        if (updates.criterionName !== undefined) data.rows[i]["__EMPTY"] = updates.criterionName;
        if (updates.phase1Value !== undefined) data.rows[i]["Phase 1 (R105)"] = updates.phase1Value;
        if (updates.goalValue !== undefined) data.rows[i]["Goal"] = updates.goalValue;
        await this.setFrameworkData(data);
        return true;
      }
    }
    return false;
  }

  async getActivityStickers(): Promise<ActivitySticker[]> {
    return db.select().from(activityStickers);
  }

  async createActivitySticker(sticker: InsertActivitySticker): Promise<ActivitySticker> {
    const [created] = await db.insert(activityStickers).values(sticker).returning();
    return created;
  }

  async deleteActivitySticker(id: string): Promise<void> {
    await db.delete(activityReactions).where(eq(activityReactions.stickerId, id));
    await db.delete(activityStickers).where(eq(activityStickers.id, id));
  }

  async getActivityReactions(): Promise<ActivityReaction[]> {
    return db.select().from(activityReactions);
  }

  async createActivityReaction(reaction: InsertActivityReaction): Promise<ActivityReaction> {
    const [created] = await db.insert(activityReactions).values(reaction).returning();
    return created;
  }

  async deleteActivityReaction(id: string): Promise<void> {
    await db.delete(activityReactions).where(eq(activityReactions.id, id));
  }

  async findActivityReaction(stickerId: string, type: string, authorId: string): Promise<ActivityReaction | undefined> {
    const [found] = await db.select().from(activityReactions).where(
      and(eq(activityReactions.stickerId, stickerId), eq(activityReactions.type, type), eq(activityReactions.authorId, authorId))
    );
    return found;
  }

  async getActivityChecklistItems(topicId?: string): Promise<ActivityChecklistItem[]> {
    if (topicId) {
      return db.select().from(activityChecklistItems).where(eq(activityChecklistItems.topicId, topicId));
    }
    return db.select().from(activityChecklistItems);
  }

  async createActivityChecklistItem(item: InsertActivityChecklistItem): Promise<ActivityChecklistItem> {
    const [created] = await db.insert(activityChecklistItems).values(item).returning();
    return created;
  }

  async updateActivityChecklistItem(id: string, completed: boolean): Promise<ActivityChecklistItem | undefined> {
    const [updated] = await db.update(activityChecklistItems).set({ completed }).where(eq(activityChecklistItems.id, id)).returning();
    return updated;
  }

  async getActivityScenarioVotes(): Promise<ActivityScenarioVote[]> {
    return db.select().from(activityScenarioVotes);
  }

  async createActivityScenarioVote(vote: InsertActivityScenarioVote): Promise<ActivityScenarioVote> {
    const [created] = await db.insert(activityScenarioVotes).values(vote).returning();
    return created;
  }

  async findActivityScenarioVote(scenarioId: string, authorId: string): Promise<ActivityScenarioVote | undefined> {
    const [found] = await db.select().from(activityScenarioVotes).where(
      and(eq(activityScenarioVotes.scenarioId, scenarioId), eq(activityScenarioVotes.authorId, authorId))
    );
    return found;
  }

  async updateActivityScenarioVote(id: string, optionId: string, reason?: string | null): Promise<ActivityScenarioVote | undefined> {
    const [updated] = await db.update(activityScenarioVotes).set({ optionId, reason: reason ?? null }).where(eq(activityScenarioVotes.id, id)).returning();
    return updated;
  }

  async deleteActivityScenarioVote(id: string): Promise<void> {
    await db.delete(activityScenarioVotes).where(eq(activityScenarioVotes.id, id));
  }

  async getAllCriteria(): Promise<Criterion[]> {
    return db.select().from(criteria).orderBy(asc(criteria.category), asc(criteria.name));
  }

  async syncCriteriaFromFramework(): Promise<void> {
    const frameworkData = await this.getFrameworkData();
    if (!frameworkData) return;

    const sectionHeaders = new Set(PRINCIPLE_CATEGORIES as readonly string[]);
    const parsedCriteria: { category: string; name: string }[] = [];
    let currentCategory = "";

    for (const row of frameworkData.rows) {
      const label = (row["__EMPTY"] as string) || "";
      if (sectionHeaders.has(label)) {
        currentCategory = label;
        continue;
      }
      if (!currentCategory || !label) continue;
      const source = row["source"] as string | undefined;
      const p1 = row["Phase 1 (R105)"] as string | undefined;
      const goal = row["Goal"] as string | undefined;
      const isSubHeader = (!source || source === "") && (!p1 || p1 === "") && (!goal || goal === "");
      if (isSubHeader) continue;
      parsedCriteria.push({ category: currentCategory, name: label });
    }

    const existing = await db.select().from(criteria);
    const existingMap = new Map(existing.map(c => `${c.category}::${c.name}`).map((k, i) => [k, existing[i]]));
    const newKeys = new Set(parsedCriteria.map(pc => `${pc.category}::${pc.name}`));

    for (const pc of parsedCriteria) {
      const key = `${pc.category}::${pc.name}`;
      if (!existingMap.has(key)) {
        await db.insert(criteria).values({ category: pc.category, name: pc.name });
      }
    }

    for (const ex of existing) {
      const key = `${ex.category}::${ex.name}`;
      if (!newKeys.has(key)) {
        await db.delete(criteria).where(eq(criteria.id, ex.id));
      }
    }
  }

  async getAssessments(): Promise<Assessment[]> {
    return db.select().from(assessments).orderBy(desc(assessments.lastUpdatedAt));
  }

  async getAssessmentById(id: string): Promise<Assessment | null> {
    const [row] = await db.select().from(assessments).where(eq(assessments.id, id));
    return row || null;
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [created] = await db.insert(assessments).values(assessment).returning();
    return created;
  }

  async updateAssessment(id: string, updates: Partial<InsertAssessment>): Promise<Assessment | null> {
    const [updated] = await db
      .update(assessments)
      .set({ ...updates, lastUpdatedAt: new Date() })
      .where(eq(assessments.id, id))
      .returning();
    return updated || null;
  }

  async deleteAssessment(id: string): Promise<boolean> {
    await db.delete(assessmentChecklistItems).where(eq(assessmentChecklistItems.assessmentId, id));
    await db.delete(assessmentScorecardEvaluations).where(eq(assessmentScorecardEvaluations.assessmentId, id));
    const result = await db.delete(assessments).where(eq(assessments.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAssessmentChecklistItems(assessmentId: string): Promise<AssessmentChecklistItem[]> {
    return db.select().from(assessmentChecklistItems).where(eq(assessmentChecklistItems.assessmentId, assessmentId));
  }

  async ensureChecklistItemsForAssessment(assessmentId: string): Promise<void> {
    const allCriteria = await this.getAllCriteria();
    const existing = await this.getAssessmentChecklistItems(assessmentId);
    const existingCriterionIds = new Set(existing.map(e => e.criterionId));

    for (const c of allCriteria) {
      if (!existingCriterionIds.has(c.id)) {
        await db.insert(assessmentChecklistItems).values({
          assessmentId,
          criterionId: c.id,
          evaluationState: "not_reviewed",
          acknowledgedNew: false,
        });
      }
    }
  }

  async updateAssessmentChecklistItem(id: string, updates: { evaluationState?: EvaluationState; acknowledgedNew?: boolean }): Promise<AssessmentChecklistItem | null> {
    const [updated] = await db
      .update(assessmentChecklistItems)
      .set(updates)
      .where(eq(assessmentChecklistItems.id, id))
      .returning();
    return updated || null;
  }

  async getAnalysisNotes(category: string): Promise<AnalysisNote[]> {
    return db.select().from(analysisNotes).where(eq(analysisNotes.category, category));
  }

  async upsertAnalysisNote(category: string, activityId: string, content: string): Promise<AnalysisNote> {
    const existing = await db
      .select()
      .from(analysisNotes)
      .where(and(eq(analysisNotes.category, category), eq(analysisNotes.activityId, activityId)));

    if (existing.length > 0) {
      const [updated] = await db
        .update(analysisNotes)
        .set({ content, updatedAt: new Date() })
        .where(eq(analysisNotes.id, existing[0].id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(analysisNotes)
      .values({ category, activityId, content })
      .returning();
    return created;
  }

  async getDiscussionFlags(category: string): Promise<DiscussionFlag[]> {
    return db.select().from(discussionFlags).where(eq(discussionFlags.category, category));
  }

  async toggleDiscussionFlag(criterionKey: string, category: string): Promise<DiscussionFlag> {
    const [existing] = await db
      .select()
      .from(discussionFlags)
      .where(and(eq(discussionFlags.criterionKey, criterionKey), eq(discussionFlags.category, category)));

    if (existing) {
      const newFlagged = !existing.flagged;
      const [updated] = await db
        .update(discussionFlags)
        .set({ flagged: newFlagged, flaggedAt: new Date() })
        .where(eq(discussionFlags.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(discussionFlags)
      .values({ criterionKey, category, flagged: true })
      .returning();
    return created;
  }

  async getAssessmentScorecardEvaluations(assessmentId: string): Promise<AssessmentScorecardEvaluation[]> {
    return db.select().from(assessmentScorecardEvaluations).where(eq(assessmentScorecardEvaluations.assessmentId, assessmentId));
  }

  async upsertAssessmentScorecardEvaluation(assessmentId: string, agentName: string, scorecardId: number, criterionIndex: number, evaluation: ScorecardEvaluationState, note: string): Promise<AssessmentScorecardEvaluation> {
    const existing = await db
      .select()
      .from(assessmentScorecardEvaluations)
      .where(and(
        eq(assessmentScorecardEvaluations.assessmentId, assessmentId),
        eq(assessmentScorecardEvaluations.agentName, agentName),
        eq(assessmentScorecardEvaluations.scorecardId, scorecardId),
        eq(assessmentScorecardEvaluations.criterionIndex, criterionIndex)
      ));

    if (existing.length > 0) {
      const [updated] = await db
        .update(assessmentScorecardEvaluations)
        .set({ evaluation, note })
        .where(eq(assessmentScorecardEvaluations.id, existing[0].id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(assessmentScorecardEvaluations)
      .values({ assessmentId, agentName, scorecardId, criterionIndex, evaluation, note })
      .returning();
    return created;
  }
}

export const storage = new MemStorage();
