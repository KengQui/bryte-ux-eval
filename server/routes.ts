import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import * as fs from "fs/promises";
import * as path from "path";
import { fileURLToPath } from "url";
import { storage } from "./storage";
import { chatWithFramework, generateCriterionExample, generateStructuredCriterionExample, CRITERION_DESIGN_NOTES, generateQuestionGuide, generateGuideItemExample, generateActivityAnalysis } from "./gemini";
import { compressVideo, analyzeVideoWithGemini, analyzeDomainCompliance, isValidVideo } from "./video-analysis";
import type { ChatRequest, ChatResponse, VideoAnalysisResult, InsertDecision } from "@shared/schema";
import { insertDecisionSchema, insertCustomPhaseSchema, PRINCIPLE_CATEGORIES, DECISION_STATUSES, insertActivityStickerSchema, insertActivityReactionSchema, insertActivityScenarioVoteSchema, insertAssessmentSchema, ASSESSMENT_STATUSES } from "@shared/schema";
import { syncConversationFlowQuestions } from "./seed-decisions";
import { getTopicById, TOPICS } from "@shared/discussion-data";
import ExcelJS from "exceljs";

const UPLOAD_DIR = "/tmp/video-uploads";
fs.mkdir(UPLOAD_DIR, { recursive: true }).catch(err => {
  console.error("Failed to create upload directory:", err);
});

const videoUpload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (isValidVideo(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

const SPEC_UPLOAD_DIR = "/tmp/spec-uploads";
fs.mkdir(SPEC_UPLOAD_DIR, { recursive: true }).catch(err => {
  console.error("Failed to create spec upload directory:", err);
});

const specUpload = multer({
  dest: SPEC_UPLOAD_DIR,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, true);
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/framework/sync", async (_req, res) => {
    try {
      const { smartSync } = await import("./smart-sync");
      await smartSync();
      res.json({ success: true, message: "Sync complete" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get("/api/framework", async (req, res) => {
    try {
      const data = await storage.getFrameworkData();
      res.json(data);
    } catch (error) {
      console.error("Get framework error:", error);
      res.status(500).json({ success: false, message: "Failed to retrieve framework data" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, context } = req.body as ChatRequest;
      if (!message) {
        return res.status(400).json({ success: false, message: "Message is required" });
      }

      let frameworkContext = context;
      if (!frameworkContext) {
        frameworkContext = (await storage.getFrameworkData()) || undefined;
      }

      const aiResponse = await chatWithFramework(message, frameworkContext);
      const chatResponse: ChatResponse = {
        message: aiResponse,
        timestamp: new Date().toISOString(),
      };

      await storage.addChatMessage({
        role: "user",
        content: message,
        timestamp: new Date().toISOString(),
      });

      await storage.addChatMessage({
        role: "assistant",
        content: aiResponse,
        timestamp: chatResponse.timestamp,
      });

      res.json(chatResponse);
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : "Failed to process chat request",
      });
    }
  });

  app.get("/api/chat/history", async (req, res) => {
    try {
      const messages = await storage.getChatMessages();
      res.json({ success: true, data: messages });
    } catch (error) {
      console.error("Get chat history error:", error);
      res.status(500).json({ success: false, message: "Failed to retrieve chat history" });
    }
  });

  app.post("/api/video/analyze", videoUpload.single("video"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: "No video file provided" });
      }

      const milestone = parseInt(req.body.milestone || "1");
      if (milestone < 1 || milestone > 2) {
        return res.status(400).json({ success: false, error: "Invalid milestone. Must be 1 (R105) or 2 (Goal)." });
      }

      const agentSpecId = req.body.agentSpecId;
      let agentSpec = null;
      if (agentSpecId && agentSpecId !== "none") {
        agentSpec = await storage.getAgentSpecById(agentSpecId);
      }

      const inputPath = req.file.path;
      const compressedPath = inputPath + "_compressed.mp4";

      try {
        const stats = await fs.stat(inputPath);
        let videoPathForAnalysis = inputPath;

        if (stats.size > 20 * 1024 * 1024) {
          await compressVideo(inputPath, compressedPath);
          videoPathForAnalysis = compressedPath;
        }

        const evaluations = await analyzeVideoWithGemini(videoPathForAnalysis, milestone);

        let domainEvaluation = undefined;
        if (agentSpec) {
          domainEvaluation = await analyzeDomainCompliance(videoPathForAnalysis, agentSpec);
        }

        const savedAnalysis = await storage.saveVideoAnalysis(
          req.file.originalname,
          milestone,
          evaluations,
          agentSpecId !== "none" ? agentSpecId : undefined,
          agentSpec?.name,
          domainEvaluation
        );

        const result: VideoAnalysisResult = {
          success: true,
          milestone,
          evaluations,
          agentSpecName: agentSpec?.name,
          domainEvaluation,
        };

        res.json(result);
      } finally {
        await fs.unlink(inputPath).catch(() => {});
        await fs.unlink(compressedPath).catch(() => {});
      }
    } catch (error: any) {
      console.error("Video analysis error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/video/analyses", async (req, res) => {
    try {
      const analyses = await storage.getVideoAnalyses();
      res.json({ success: true, data: analyses });
    } catch (error) {
      console.error("Get analyses error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve analyses" });
    }
  });

  app.get("/api/video/analyses/:id", async (req, res) => {
    try {
      const analysis = await storage.getVideoAnalysisById(req.params.id);
      if (!analysis) {
        return res.status(404).json({ success: false, error: "Analysis not found" });
      }
      res.json({ success: true, data: analysis });
    } catch (error) {
      console.error("Get analysis error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve analysis" });
    }
  });

  app.delete("/api/video/analyses/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteVideoAnalysis(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Analysis not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete analysis error:", error);
      res.status(500).json({ success: false, error: "Failed to delete analysis" });
    }
  });

  app.get("/api/agent-specs", async (req, res) => {
    try {
      const specs = await storage.getAllAgentSpecs();
      res.json({ success: true, data: specs });
    } catch (error) {
      console.error("Get agent specs error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve agent specs" });
    }
  });

  app.get("/api/agent-specs/:id", async (req, res) => {
    try {
      const spec = await storage.getAgentSpecById(req.params.id);
      if (!spec) {
        return res.status(404).json({ success: false, error: "Agent spec not found" });
      }
      res.json({ success: true, data: spec });
    } catch (error) {
      console.error("Get agent spec error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve agent spec" });
    }
  });

  app.post("/api/agent-specs", specUpload.single("specFile"), async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ success: false, error: "Name is required" });
      }

      const existing = await storage.getAgentSpecByName(name);
      if (existing) {
        return res.status(409).json({ success: false, error: "An agent spec with this name already exists" });
      }

      let specContent = req.body.specContent || "";

      if (req.file) {
        try {
          if (req.file.mimetype.startsWith('text/') ||
              req.file.originalname.endsWith('.txt') ||
              req.file.originalname.endsWith('.md') ||
              req.file.originalname.endsWith('.json')) {
            specContent = await fs.readFile(req.file.path, 'utf-8');
          } else {
            specContent = `[Binary file uploaded: ${req.file.originalname}]\n\nPlease copy and paste the text content of your agent specification in the "Spec Content" field above, or upload a plain text file (.txt, .md, .json) instead.`;
          }
        } finally {
          await fs.unlink(req.file.path).catch(() => {});
        }
      }

      if (!specContent) {
        return res.status(400).json({ success: false, error: "Spec content or file is required" });
      }

      const spec = await storage.createAgentSpec({ name, specContent });
      res.json({ success: true, data: spec });
    } catch (error: any) {
      console.error("Create agent spec error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/agent-specs/:id", specUpload.single("specFile"), async (req, res) => {
    try {
      const { name, specContent } = req.body;
      const updates: Partial<{ name: string; specContent: string }> = {};

      if (name) updates.name = name;

      if (req.file) {
        try {
          if (req.file.mimetype.startsWith('text/') ||
              req.file.originalname.endsWith('.txt') ||
              req.file.originalname.endsWith('.md') ||
              req.file.originalname.endsWith('.json')) {
            updates.specContent = await fs.readFile(req.file.path, 'utf-8');
          } else {
            updates.specContent = `[Binary file uploaded: ${req.file.originalname}]\n\nPlease copy and paste the text content of your agent specification in the "Spec Content" field above, or upload a plain text file (.txt, .md, .json) instead.`;
          }
        } finally {
          await fs.unlink(req.file.path).catch(() => {});
        }
      } else if (specContent) {
        updates.specContent = specContent;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, error: "No updates provided" });
      }

      const updated = await storage.updateAgentSpec(req.params.id, updates);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Agent spec not found" });
      }

      res.json({ success: true, data: updated });
    } catch (error: any) {
      console.error("Error updating agent spec:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/agent-specs/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAgentSpec(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Agent spec not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting agent spec:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/decisions", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const data = category
        ? await storage.getDecisionsByCategory(category)
        : await storage.getDecisions();
      res.json({ success: true, data });
    } catch (error) {
      console.error("Get decisions error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve decisions" });
    }
  });

  app.post("/api/decisions/sync", async (req, res) => {
    try {
      console.log("=== Manual sync triggered ===");
      await syncConversationFlowQuestions();
      const data = await storage.getDecisionsByCategory("Conversation Flow");
      console.log(`=== Sync complete, Conversation Flow has ${data.length} question(s) ===`);
      res.json({ success: true, count: data.length, data });
    } catch (error) {
      console.error("Sync error:", error);
      res.status(500).json({ success: false, error: "Sync failed" });
    }
  });

  app.post("/api/decisions", async (req, res) => {
    try {
      const parsed = insertDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: parsed.error.message });
      }
      const created = await storage.createDecision(parsed.data);
      res.json({ success: true, data: created });
    } catch (error) {
      console.error("Create decision error:", error);
      res.status(500).json({ success: false, error: "Failed to create decision" });
    }
  });

  app.put("/api/decisions/:id", async (req, res) => {
    try {
      const updated = await storage.updateDecision(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Decision not found" });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Update decision error:", error);
      res.status(500).json({ success: false, error: "Failed to update decision" });
    }
  });

  app.delete("/api/decisions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDecision(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Decision not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete decision error:", error);
      res.status(500).json({ success: false, error: "Failed to delete decision" });
    }
  });

  app.post("/api/criteria/example", async (req, res) => {
    try {
      const { criterionName, category, phase1Value, goalValue, conversationHistory, followUpQuestion } = req.body;
      if (!criterionName || !category) {
        return res.status(400).json({ success: false, error: "criterionName and category are required" });
      }

      const frameworkData = (await storage.getFrameworkData()) || undefined;

      if (!followUpQuestion && (!conversationHistory || conversationHistory.length === 0)) {
        try {
          const structured = await generateStructuredCriterionExample({
            criterionName,
            category,
            phase1Value,
            goalValue,
            frameworkData,
          });
          return res.json({ success: true, a2ui: structured });
        } catch (structuredError) {
          console.warn("Structured generation failed, falling back to markdown:", structuredError);
        }
      }

      const example = await generateCriterionExample({
        criterionName,
        category,
        phase1Value,
        goalValue,
        conversationHistory,
        followUpQuestion,
        frameworkData,
      });

      res.json({ success: true, example });
    } catch (error: any) {
      console.error("Criterion example error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/design-notes/:criterionName", (req, res) => {
    const { criterionName } = req.params;
    const note = CRITERION_DESIGN_NOTES[criterionName];
    if (note) {
      res.json({ success: true, note });
    } else {
      res.json({ success: true, note: null });
    }
  });

  app.get("/api/principles", async (_req, res) => {
    res.json({ success: true, data: PRINCIPLE_CATEGORIES });
  });

  app.get("/api/custom-phases", async (_req, res) => {
    try {
      const phases = await storage.getCustomPhases();
      const phasesWithValues = await Promise.all(
        phases.map(async (phase) => {
          const values = await storage.getPhaseValues(phase.id);
          const valuesMap: Record<string, string> = {};
          values.forEach((v) => { valuesMap[v.criterionKey] = v.value; });
          return { ...phase, values: valuesMap };
        })
      );
      res.json({ success: true, data: phasesWithValues });
    } catch (error) {
      console.error("Get custom phases error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve custom phases" });
    }
  });

  app.post("/api/custom-phases", async (req, res) => {
    try {
      const parsed = insertCustomPhaseSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: parsed.error.message });
      }
      const created = await storage.createCustomPhase(parsed.data);
      res.json({ success: true, data: { ...created, values: {} } });
    } catch (error) {
      console.error("Create custom phase error:", error);
      res.status(500).json({ success: false, error: "Failed to create custom phase" });
    }
  });

  app.put("/api/custom-phases/:id", async (req, res) => {
    try {
      const updated = await storage.updateCustomPhase(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Phase not found" });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Update custom phase error:", error);
      res.status(500).json({ success: false, error: "Failed to update custom phase" });
    }
  });

  app.delete("/api/custom-phases/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCustomPhase(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Phase not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete custom phase error:", error);
      res.status(500).json({ success: false, error: "Failed to delete custom phase" });
    }
  });

  app.put("/api/custom-phases/:id/values", async (req, res) => {
    try {
      const { criterionKey, value } = req.body;
      if (!criterionKey || !value) {
        return res.status(400).json({ success: false, error: "criterionKey and value are required" });
      }
      const result = await storage.setPhaseValue(req.params.id, criterionKey, value);
      res.json({ success: true, data: result });
    } catch (error) {
      console.error("Set phase value error:", error);
      res.status(500).json({ success: false, error: "Failed to set phase value" });
    }
  });

  app.delete("/api/custom-phases/:id/values/:criterionKey", async (req, res) => {
    try {
      const deleted = await storage.deletePhaseValue(req.params.id, decodeURIComponent(req.params.criterionKey));
      res.json({ success: true, deleted });
    } catch (error) {
      console.error("Delete phase value error:", error);
      res.status(500).json({ success: false, error: "Failed to delete phase value" });
    }
  });

  app.post("/api/framework/criteria", async (req, res) => {
    try {
      const { category, criterionName, phase1Value, goalValue, source, afterSubHeader } = req.body;
      if (!category || !criterionName) {
        return res.status(400).json({ success: false, error: "category and criterionName are required" });
      }
      const result = await storage.addCriterion(
        category,
        criterionName,
        phase1Value || "",
        goalValue || "",
        source || "generated",
        afterSubHeader
      );
      if (!result.success) {
        return res.status(400).json({ success: false, error: result.error || "Failed to add criterion" });
      }
      const data = await storage.getFrameworkData();
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Add criterion error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/framework/section", async (req, res) => {
    try {
      const { category, sectionName } = req.body;
      if (!category || !sectionName) {
        return res.status(400).json({ success: false, error: "category and sectionName are required" });
      }
      const added = await storage.addSection(category, sectionName);
      if (!added) {
        return res.status(400).json({ success: false, error: "Failed to add section" });
      }
      const data = await storage.getFrameworkData();
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Add section error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/framework/criteria/update", async (req, res) => {
    try {
      const { category, originalName, updates } = req.body;
      if (!category || !originalName || !updates) {
        return res.status(400).json({ success: false, error: "category, originalName, and updates are required" });
      }
      const updated = await storage.updateCriterion(category, originalName, updates);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Criterion not found" });
      }
      const data = await storage.getFrameworkData();
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Update criterion error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/framework/criteria/delete", async (req, res) => {
    try {
      const { category, criterionName } = req.body;
      if (!category || !criterionName) {
        return res.status(400).json({ success: false, error: "category and criterionName are required" });
      }
      const deleted = await storage.deleteCriterion(category, criterionName);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Criterion not found" });
      }
      const data = await storage.getFrameworkData();
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Delete criterion error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/framework/criteria/move", async (req, res) => {
    try {
      const { category, criterionName, toSubSection } = req.body;
      if (!category || !criterionName || !toSubSection) {
        return res.status(400).json({ success: false, error: "category, criterionName, and toSubSection are required" });
      }
      const moved = await storage.moveCriterion(category, criterionName, toSubSection);
      if (!moved) {
        return res.status(404).json({ success: false, error: "Criterion or target subsection not found" });
      }
      const data = await storage.getFrameworkData();
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Move criterion error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/decisions/guide", async (req, res) => {
    try {
      const { question, category, description, responsibility, conversationHistory, followUpQuestion, phase } = req.body;
      if (!question || !category) {
        return res.status(400).json({ success: false, error: "question and category are required" });
      }

      const frameworkData = (await storage.getFrameworkData()) || undefined;

      const rawPhases = await storage.getCustomPhases();
      const customPhases = await Promise.all(
        rawPhases.map(async (phase) => {
          const phaseValues = await storage.getPhaseValues(phase.id);
          const values: Record<string, string> = {};
          for (const pv of phaseValues) {
            values[pv.criterionKey] = pv.value;
          }
          return { name: phase.name, sortOrder: phase.sortOrder, values };
        })
      );

      const result = await generateQuestionGuide({
        question,
        category,
        description,
        responsibility,
        conversationHistory,
        followUpQuestion,
        frameworkData,
        customPhases,
        phase,
      });

      res.json({ success: true, ...result });
    } catch (error: any) {
      console.error("Question guide error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/decisions/guide/example", async (req, res) => {
    try {
      const { question, category, itemText, itemType } = req.body;
      if (!question || !category || !itemText || !itemType) {
        return res.status(400).json({ success: false, error: "question, category, itemText, and itemType are required" });
      }
      if (itemType !== "talkingPoint" && itemType !== "checklist") {
        return res.status(400).json({ success: false, error: "itemType must be 'talkingPoint' or 'checklist'" });
      }

      const rawPhases = await storage.getCustomPhases();
      const customPhases = rawPhases.map(phase => ({
        name: phase.name,
        sortOrder: phase.sortOrder,
      }));

      const result = await generateGuideItemExample({
        question,
        category,
        itemText,
        itemType,
        customPhases,
      });

      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error("Guide item example error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/bryte-examples/status", async (_req, res) => {
    try {
      const keys = await storage.getBryteExampleCriterionKeys();
      res.json({ success: true, criterionKeys: keys });
    } catch (error) {
      console.error("Get bryte example status error:", error);
      res.status(500).json({ success: false, error: "Failed to get bryte example status" });
    }
  });

  // Temporary sync endpoint - remove after production sync
  app.post("/api/sync-decisions", async (req, res) => {
    try {
      const { category, decisions, syncKey } = req.body;
      if (syncKey !== "bryte-sync-2026") {
        return res.status(403).json({ success: false, error: "Invalid sync key" });
      }
      if (!category || !Array.isArray(decisions)) {
        return res.status(400).json({ success: false, error: "category and decisions array required" });
      }

      const existing = await storage.getDecisions();
      const toDelete = existing.filter(d => d.category === category);
      for (const d of toDelete) {
        await storage.deleteDecision(d.id);
      }

      const created = [];
      for (const dec of decisions) {
        const result = await storage.createDecision({
          question: dec.question,
          category: dec.category,
          description: dec.description || "",
          status: dec.status || "open",
          responsibility: dec.responsibility || "",
          answer: dec.answer || "",
        });
        created.push(result);
      }

      res.json({ success: true, deleted: toDelete.length, created: created.length });
    } catch (error: any) {
      console.error("Sync decisions error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/activity/stickers", async (_req, res) => {
    const result = await storage.getActivityStickers();
    res.json(result);
  });

  app.post("/api/activity/stickers", async (req, res) => {
    const parsed = insertActivityStickerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    const sticker = await storage.createActivitySticker(parsed.data);
    res.json(sticker);
  });

  app.delete("/api/activity/stickers/:id", async (req, res) => {
    await storage.deleteActivitySticker(req.params.id);
    res.json({ ok: true });
  });

  app.get("/api/activity/reactions", async (_req, res) => {
    const result = await storage.getActivityReactions();
    res.json(result);
  });

  app.post("/api/activity/reactions", async (req, res) => {
    const parsed = insertActivityReactionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    const authorId = parsed.data.authorId || "";
    if (!authorId) {
      return res.status(400).json({ error: "authorId is required" });
    }
    const existing = await storage.findActivityReaction(parsed.data.stickerId, parsed.data.type, authorId);
    if (existing) {
      await storage.deleteActivityReaction(existing.id);
      return res.json({ removed: true });
    }
    try {
      const reaction = await storage.createActivityReaction(parsed.data);
      res.json(reaction);
    } catch (err: any) {
      if (err.code === "23505") {
        return res.json({ removed: false, duplicate: true });
      }
      throw err;
    }
  });

  app.get("/api/activity/checklist", async (req, res) => {
    const topicId = req.query.topicId as string | undefined;
    const result = await storage.getActivityChecklistItems(topicId);
    res.json(result);
  });

  app.patch("/api/activity/checklist/:id", async (req, res) => {
    const { completed } = req.body;
    if (typeof completed !== "boolean") {
      return res.status(400).json({ error: "completed must be boolean" });
    }
    const item = await storage.updateActivityChecklistItem(req.params.id, completed);
    if (!item) {
      return res.status(404).json({ error: "Not found" });
    }
    res.json(item);
  });

  app.get("/api/activity/votes", async (_req, res) => {
    const result = await storage.getActivityScenarioVotes();
    res.json(result);
  });

  app.post("/api/activity/votes", async (req, res) => {
    const parsed = insertActivityScenarioVoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    const authorId = parsed.data.authorId || "";
    if (!authorId) {
      return res.status(400).json({ error: "authorId is required" });
    }
    const reason = parsed.data.reason ?? null;
    const existing = await storage.findActivityScenarioVote(parsed.data.scenarioId, authorId);
    if (existing) {
      if (existing.optionId === parsed.data.optionId && existing.reason === reason) {
        await storage.deleteActivityScenarioVote(existing.id);
        return res.json({ removed: true });
      }
      const updated = await storage.updateActivityScenarioVote(existing.id, parsed.data.optionId, reason);
      return res.json(updated);
    }
    try {
      const vote = await storage.createActivityScenarioVote(parsed.data);
      res.json(vote);
    } catch (err: any) {
      if (err.code === "23505") {
        const retryExisting = await storage.findActivityScenarioVote(parsed.data.scenarioId, authorId);
        if (retryExisting) {
          const updated = await storage.updateActivityScenarioVote(retryExisting.id, parsed.data.optionId, reason);
          return res.json(updated);
        }
        return res.json({ duplicate: true });
      }
      throw err;
    }
  });

  app.post("/api/activity/seed-stickers/:topicId", async (req, res) => {
    const topic = getTopicById(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ error: "Topic not found" });
    }
    if (!topic.sampleStickers || topic.sampleStickers.length === 0) {
      return res.json({ seeded: false, stickers: [] });
    }
    const allStickers = await storage.getActivityStickers();
    const topicSectionIds = new Set([
      ...topic.scenarios.map((s) => s.id),
      ...topic.agreeDisagreeStatements.map((a) => a.id),
      ...(topic.scenarioMatchings || []).map((sm) => sm.id),
      ...topic.talkingPoints.map((tp) => tp.id),
    ]);
    const existingForTopic = allStickers.filter((s) => topicSectionIds.has(s.sectionId) && s.isExample);
    if (existingForTopic.length > 0) {
      return res.json({ seeded: false, stickers: existingForTopic });
    }
    const stickers = [];
    for (const sample of topic.sampleStickers) {
      try {
        const sticker = await storage.createActivitySticker({
          sectionId: sample.sectionId,
          content: sample.content,
          authorName: sample.authorName,
          color: sample.color,
          positionX: Math.floor(Math.random() * 5),
          positionY: Math.floor(Math.random() * 5),
          isExample: true,
        });
        stickers.push(sticker);
      } catch (err: any) {
        if (err.code === "23505") continue;
        throw err;
      }
    }
    res.json({ seeded: true, stickers });
  });

  app.post("/api/activity/seed-checklist/:topicId", async (req, res) => {
    const topic = getTopicById(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ error: "Topic not found" });
    }
    const existing = await storage.getActivityChecklistItems(topic.id);
    if (existing.length > 0) {
      return res.json({ seeded: false, items: existing });
    }
    const items = [];
    for (const ci of topic.checklistItems) {
      try {
        const item = await storage.createActivityChecklistItem({
          topicId: topic.id,
          label: ci.label,
          completed: false,
          orderIndex: ci.orderIndex,
        });
        items.push(item);
      } catch (err: any) {
        if (err.code === "23505") continue;
        throw err;
      }
    }
    res.json({ seeded: true, items });
  });

  app.get("/api/activity/export/:topicId", async (req, res) => {
    const topic = getTopicById(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ error: "Topic not found" });
    }

    const allStickers = await storage.getActivityStickers();
    const allReactions = await storage.getActivityReactions();
    const checklistData = await storage.getActivityChecklistItems(topic.id);
    const allVotes = await storage.getActivityScenarioVotes();

    const topicSectionIds = [
      ...topic.talkingPoints.map((tp) => tp.id),
      ...topic.scenarios.map((s) => s.id),
      ...topic.agreeDisagreeStatements.map((a) => a.id),
      ...(topic.referenceDisplays || []).map((r) => r.id),
      ...(topic.scenarioMatchings || []).map((sm) => sm.id),
    ];
    const topicStickers = allStickers.filter((s) => topicSectionIds.includes(s.sectionId));
    const topicScenarioIds = topic.scenarios.map((s) => s.id);
    const topicStatementIds = topic.agreeDisagreeStatements.map((s) => s.id);
    const topicMatchingCardIds = (topic.scenarioMatchings || []).flatMap((sm) => sm.cards.map((c) => c.id));
    const allVotableIds = [...topicScenarioIds, ...topicStatementIds, ...topicMatchingCardIds];
    const topicVotes = allVotes.filter((v) => allVotableIds.includes(v.scenarioId));

    const stickerIds = topicStickers.map((s) => s.id);
    const topicReactions = allReactions.filter((r) => stickerIds.includes(r.stickerId));

    const lines: string[] = [];
    const separator = "=".repeat(60);
    const subSeparator = "-".repeat(40);

    lines.push(separator);
    lines.push(`  ${topic.title}`);
    lines.push(`  ${topic.subtitle}`);
    lines.push(separator);
    lines.push("");
    lines.push(`Category: ${topic.category}`);
    lines.push(`Team: ${topic.team}`);
    lines.push("");
    lines.push("OVERVIEW");
    lines.push(subSeparator);
    lines.push(topic.overview);
    lines.push("");

    lines.push("KEY TALKING POINTS");
    lines.push(subSeparator);
    for (const point of topic.talkingPoints) {
      lines.push(`  ${point.number}. ${point.text}`);
      const pointStickers = topicStickers.filter((s) => s.sectionId === point.id);
      if (pointStickers.length > 0) {
        lines.push("");
        lines.push(`    Notes (${pointStickers.length}):`);
        for (const sticker of pointStickers) {
          const stickerReactions = topicReactions.filter((r) => r.stickerId === sticker.id);
          const reactionSummary = stickerReactions.length > 0
            ? ` [Reactions: ${stickerReactions.map((r) => r.type).join(", ")}]`
            : "";
          lines.push(`      - "${sticker.content}" -- ${sticker.authorName}${reactionSummary}`);
        }
      }
      lines.push("");
    }

    if (topic.scenarios.length > 0) {
      lines.push("SCENARIOS");
      lines.push(subSeparator);
      for (const scenario of topic.scenarios) {
        lines.push(`  ${scenario.title}`);
        lines.push(`  Context: ${scenario.context}`);
        lines.push("");
        lines.push("  Dialogue:");
        for (const line of scenario.dialogue) {
          const speaker = line.speaker === "bryte" ? "Bryte" : "User";
          lines.push(`    ${speaker}: ${line.text}`);
        }
        lines.push("");
        lines.push("  Options:");
        for (const option of scenario.options) {
          const optionVotes = topicVotes.filter(
            (v) => v.scenarioId === scenario.id && v.optionId === option.id
          );
          const voteInfo = optionVotes.length > 0
            ? ` (${optionVotes.length} vote${optionVotes.length !== 1 ? "s" : ""}: ${optionVotes.map((v) => v.authorName).join(", ")})`
            : " (0 votes)";
          lines.push(`    [${option.phase}] ${option.label}${voteInfo}`);
          lines.push(`      ${option.description}`);
        }
        lines.push("");
      }
    }

    if (topic.agreeDisagreeStatements.length > 0) {
      lines.push("AGREE / DISAGREE STATEMENTS");
      lines.push(subSeparator);
      for (const stmt of topic.agreeDisagreeStatements) {
        lines.push(`  Statement: "${stmt.statement}"`);
        lines.push(`  Context: ${stmt.context}`);
        const stmtVotes = topicVotes.filter((v) => v.scenarioId === stmt.id);
        const agreeVotes = stmtVotes.filter((v) => v.optionId === "agree");
        const disagreeVotes = stmtVotes.filter((v) => v.optionId === "disagree");
        lines.push(`  Agree (${agreeVotes.length}): ${agreeVotes.map((v) => v.authorName).join(", ") || "none"}`);
        lines.push(`  Disagree (${disagreeVotes.length}): ${disagreeVotes.map((v) => v.authorName).join(", ") || "none"}`);
        lines.push("");
      }
    }

    lines.push("CHECKLIST");
    lines.push(subSeparator);
    const sortedChecklist = [...checklistData].sort((a, b) => a.orderIndex - b.orderIndex);
    const completedCount = sortedChecklist.filter((i) => i.completed).length;
    lines.push(`  Progress: ${completedCount}/${sortedChecklist.length}`);
    for (const item of sortedChecklist) {
      const check = item.completed ? "[x]" : "[ ]";
      lines.push(`  ${check} ${item.label}`);
    }
    lines.push("");

    lines.push("RELATED CRITERIA");
    lines.push(subSeparator);
    for (const criteria of topic.relatedCriteria) {
      lines.push(`  - ${criteria}`);
    }
    lines.push("");
    lines.push(separator);
    lines.push(`  Exported on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}`);
    lines.push(separator);

    const content = lines.join("\n");
    const filename = `${topic.id}-activity.txt`;

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(content);
  });

  app.get("/api/activity/analysis/:category", async (req, res) => {
    try {
      const category = decodeURIComponent(req.params.category);
      const categoryTopics = TOPICS.filter((t) => t.category === category);
      if (categoryTopics.length === 0) {
        return res.status(404).json({ error: "No topics found for category" });
      }

      const allStickers = await storage.getActivityStickers();
      const allReactions = await storage.getActivityReactions();
      const allVotes = await storage.getActivityScenarioVotes();

      const EXCLUDED_AUTHORS = ["Alex", "Taylor", "Sarah", "Mike", "Morgan"];

      const topics = categoryTopics.map((topic) => {
        const activityIds = [
          ...topic.scenarios.map((s) => s.id),
          ...topic.agreeDisagreeStatements.map((a) => a.id),
          ...(topic.referenceDisplays || []).map((r) => r.id),
          ...(topic.scenarioMatchings || []).map((sm) => sm.id),
        ];

        const sectionIds = [
          ...topic.talkingPoints.map((tp) => tp.id),
          ...activityIds,
          ...(topic.scenarioMatchings || []).flatMap((sm) => [
            ...sm.cards.map((c) => c.id),
            ...(sm.debriefPrompts || []).map((dp) => dp.id),
          ]),
        ];

        const votableIds = [
          ...topic.scenarios.map((s) => s.id),
          ...topic.agreeDisagreeStatements.map((a) => a.id),
          ...(topic.scenarioMatchings || []).flatMap((sm) => sm.cards.map((c) => c.id)),
        ];

        const topicStickers = allStickers.filter(
          (s) =>
            (sectionIds.includes(s.sectionId) || sectionIds.some((sid) => s.sectionId.startsWith(sid + "-"))) &&
            !s.isExample &&
            !EXCLUDED_AUTHORS.includes(s.authorName)
        );
        const topicVotes = allVotes.filter((v) => votableIds.includes(v.scenarioId));
        const stickerIdsSet = new Set(topicStickers.map((s) => s.id));
        const topicReactions = allReactions.filter((r) => stickerIdsSet.has(r.stickerId));

        const voteSummary: Record<string, { optionId: string; voters: string[] }[]> = {};
        for (const vote of topicVotes) {
          if (!voteSummary[vote.scenarioId]) voteSummary[vote.scenarioId] = [];
          const existing = voteSummary[vote.scenarioId].find((v) => v.optionId === vote.optionId);
          if (existing) {
            existing.voters.push(vote.authorName);
          } else {
            voteSummary[vote.scenarioId].push({ optionId: vote.optionId, voters: [vote.authorName] });
          }
        }

        const reactionsByStickerId: Record<string, { type: string; authorName: string }[]> = {};
        for (const reaction of topicReactions) {
          if (!reactionsByStickerId[reaction.stickerId]) reactionsByStickerId[reaction.stickerId] = [];
          reactionsByStickerId[reaction.stickerId].push({ type: reaction.type, authorName: reaction.authorName });
        }

        const stickersBySection: Record<string, { content: string; authorName: string; color: string; reactions: { type: string; authorName: string }[] }[]> = {};
        for (const sticker of topicStickers) {
          if (!stickersBySection[sticker.sectionId]) stickersBySection[sticker.sectionId] = [];
          stickersBySection[sticker.sectionId].push({
            content: sticker.content,
            authorName: sticker.authorName,
            color: sticker.color,
            reactions: reactionsByStickerId[sticker.id] || [],
          });
        }

        const activitiesWithVotes = new Set(topicVotes.map((v) => v.scenarioId));
        const activitiesWithStickers = new Set(topicStickers.map((s) => s.sectionId));
        const zeroInteractionActivities = activityIds.filter(
          (id) => !activitiesWithVotes.has(id) && !activitiesWithStickers.has(id)
        );
        const engagedCount = activityIds.filter(
          (id) => activitiesWithVotes.has(id) || activitiesWithStickers.has(id)
        ).length;

        const activities = [
          ...topic.scenarios.map((s) => ({
            id: s.id,
            type: "scenario" as const,
            title: s.activityTitle || s.title,
            options: s.options.map((o) => ({ id: o.id, label: o.label })),
          })),
          ...topic.agreeDisagreeStatements.map((a) => ({
            id: a.id,
            type: "agree-disagree" as const,
            title: a.activityTitle || a.statement.substring(0, 80),
            options: [
              { id: "agree", label: "Agree" },
              { id: "disagree", label: "Disagree" },
            ],
          })),
          ...(topic.referenceDisplays || []).map((r) => ({
            id: r.id,
            type: "reference" as const,
            title: r.activityTitle || r.title,
            options: [],
          })),
          ...(topic.scenarioMatchings || []).map((sm) => ({
            id: sm.id,
            type: "scenario-matching" as const,
            title: sm.activityTitle || sm.title,
            options: sm.buckets.map((b) => ({ id: b.id, label: b.label })),
          })),
        ];

        return {
          topicId: topic.id,
          topicTitle: topic.title,
          subtitle: topic.subtitle,
          totalActivities: activityIds.length,
          engagedActivities: engagedCount,
          engagementPct: activityIds.length > 0 ? Math.round((engagedCount / activityIds.length) * 100) : 0,
          activities,
          voteSummary,
          stickersBySection,
          zeroInteractionActivities,
          totalVotes: topicVotes.length,
          totalStickers: topicStickers.length,
          totalReactions: topicReactions.length,
        };
      });

      const allTopicVoters = new Set<string>();
      const allTopicStickerAuthors = new Set<string>();
      const allTopicReactors = new Set<string>();
      const participantStats: Record<string, { votes: number; stickers: number; reactions: number }> = {};

      for (const topic of categoryTopics) {
        const votableIds = [
          ...topic.scenarios.map((s) => s.id),
          ...topic.agreeDisagreeStatements.map((a) => a.id),
          ...(topic.scenarioMatchings || []).flatMap((sm) => sm.cards.map((c) => c.id)),
        ];
        const sectionIds = [
          ...topic.talkingPoints.map((tp) => tp.id),
          ...topic.scenarios.map((s) => s.id),
          ...topic.agreeDisagreeStatements.map((a) => a.id),
          ...(topic.referenceDisplays || []).map((r) => r.id),
          ...(topic.scenarioMatchings || []).flatMap((sm) => [
            sm.id,
            ...sm.cards.map((c) => c.id),
            ...(sm.debriefPrompts || []).map((dp) => dp.id),
          ]),
        ];

        const topicVotes = allVotes.filter((v) => votableIds.includes(v.scenarioId));
        const topicStickers = allStickers.filter(
          (s) =>
            (sectionIds.includes(s.sectionId) || sectionIds.some((sid) => s.sectionId.startsWith(sid + "-"))) &&
            !s.isExample &&
            !EXCLUDED_AUTHORS.includes(s.authorName)
        );
        const stickerIdsSet = new Set(topicStickers.map((s) => s.id));
        const topicReactions = allReactions.filter((r) => stickerIdsSet.has(r.stickerId));

        for (const v of topicVotes) {
          allTopicVoters.add(v.authorName);
          if (!participantStats[v.authorName]) participantStats[v.authorName] = { votes: 0, stickers: 0, reactions: 0 };
          participantStats[v.authorName].votes++;
        }
        for (const s of topicStickers) {
          allTopicStickerAuthors.add(s.authorName);
          if (!participantStats[s.authorName]) participantStats[s.authorName] = { votes: 0, stickers: 0, reactions: 0 };
          participantStats[s.authorName].stickers++;
        }
        for (const r of topicReactions) {
          allTopicReactors.add(r.authorName);
          if (!participantStats[r.authorName]) participantStats[r.authorName] = { votes: 0, stickers: 0, reactions: 0 };
          participantStats[r.authorName].reactions++;
        }
      }

      res.json({
        category,
        totalTopics: categoryTopics.length,
        totalVotes: topics.reduce((sum, t) => sum + t.totalVotes, 0),
        totalStickers: topics.reduce((sum, t) => sum + t.totalStickers, 0),
        totalReactions: topics.reduce((sum, t) => sum + t.totalReactions, 0),
        totalParticipants: new Set([...allTopicVoters, ...allTopicStickerAuthors, ...allTopicReactors]).size,
        participantStats,
        topics,
      });
    } catch (err) {
      console.error("Analysis endpoint error:", err);
      res.status(500).json({ error: "Failed to generate analysis" });
    }
  });

  app.get("/api/analysis-notes/:category", async (req, res) => {
    try {
      const category = decodeURIComponent(req.params.category);
      const notes = await storage.getAnalysisNotes(category);
      res.json({ success: true, data: notes });
    } catch (err) {
      console.error("Get analysis notes error:", err);
      res.status(500).json({ error: "Failed to fetch analysis notes" });
    }
  });

  app.put("/api/analysis-notes", async (req, res) => {
    try {
      const { category, activityId, content } = req.body;
      if (!category || !activityId || typeof content !== "string") {
        return res.status(400).json({ error: "category, activityId, and content are required" });
      }
      const note = await storage.upsertAnalysisNote(category, activityId, content);
      res.json({ success: true, data: note });
    } catch (err) {
      console.error("Upsert analysis note error:", err);
      res.status(500).json({ error: "Failed to save analysis note" });
    }
  });

  app.get("/api/discussion-flags/:category", async (req, res) => {
    try {
      const category = decodeURIComponent(req.params.category);
      const flags = await storage.getDiscussionFlags(category);
      res.json({ success: true, data: flags });
    } catch (err) {
      console.error("Get discussion flags error:", err);
      res.status(500).json({ error: "Failed to fetch discussion flags" });
    }
  });

  app.post("/api/discussion-flags/toggle", async (req, res) => {
    try {
      const { criterionKey, category } = req.body;
      if (!criterionKey || typeof criterionKey !== "string" || !category || typeof category !== "string") {
        return res.status(400).json({ error: "criterionKey and category are required and must be strings" });
      }
      const flag = await storage.toggleDiscussionFlag(criterionKey.trim(), category.trim());
      res.json({ success: true, data: flag });
    } catch (err) {
      console.error("Toggle discussion flag error:", err);
      res.status(500).json({ error: "Failed to toggle discussion flag" });
    }
  });

  const aiSummaryCache = new Map<string, { text: string; timestamp: number }>();
  const AI_SUMMARY_TTL = 1000 * 60 * 30;

  app.post("/api/activity/ai-summary", async (req, res) => {
    try {
      const { activityId, activityTitle, activityType, topicTitle, category, votes, stickers } = req.body;
      if (!activityId || !activityTitle || !category) {
        return res.status(400).json({ error: "activityId, activityTitle, and category are required" });
      }

      const cached = aiSummaryCache.get(activityId);
      if (cached && Date.now() - cached.timestamp < AI_SUMMARY_TTL) {
        return res.json({ success: true, summary: cached.text });
      }

      const hasContent = (votes && votes.length > 0) || (stickers && stickers.length > 0);
      if (!hasContent) {
        return res.json({ success: true, summary: "No participation yet — nothing to analyze." });
      }

      const summary = await generateActivityAnalysis({
        activityTitle,
        activityType: activityType || "activity",
        topicTitle: topicTitle || category,
        category,
        votes: votes || [],
        stickers: stickers || [],
      });

      aiSummaryCache.set(activityId, { text: summary, timestamp: Date.now() });

      res.json({ success: true, summary });
    } catch (err) {
      console.error("AI summary generation error:", err);
      res.status(500).json({ error: "Failed to generate AI summary" });
    }
  });

  app.get("/api/export/all-user-data", async (_req, res) => {
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.created = new Date();

      const allDecisions = await storage.getDecisions();
      const allStickers = await storage.getActivityStickers();
      const allReactions = await storage.getActivityReactions();
      const allVotes = await storage.getActivityScenarioVotes();

      const headerStyle: Partial<ExcelJS.Style> = {
        font: { bold: true, color: { argb: "FFFFFFFF" } },
        fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF4472C4" } },
        alignment: { horizontal: "left", vertical: "middle" },
      };

      const decSheet = workbook.addWorksheet("Decisions");
      decSheet.columns = [
        { header: "Category", key: "category", width: 22 },
        { header: "Question", key: "question", width: 50 },
        { header: "Status", key: "status", width: 14 },
        { header: "Responsibility", key: "responsibility", width: 20 },
        { header: "Phase", key: "phase", width: 10 },
        { header: "Answer", key: "answer", width: 50 },
        { header: "Due Date", key: "dueDate", width: 14 },
      ];
      decSheet.getRow(1).eachCell((cell) => { cell.style = headerStyle; });
      for (const d of allDecisions) {
        decSheet.addRow({
          category: d.category,
          question: d.question,
          status: d.status,
          responsibility: d.responsibility,
          phase: d.phase,
          answer: d.answer || "",
          dueDate: d.dueDate || "",
        });
      }

      const stickerSheet = workbook.addWorksheet("Stickers & Notes");
      stickerSheet.columns = [
        { header: "Topic", key: "topic", width: 25 },
        { header: "Section ID", key: "sectionId", width: 18 },
        { header: "Author", key: "authorName", width: 16 },
        { header: "Content", key: "content", width: 60 },
        { header: "Color", key: "color", width: 10 },
        { header: "Is Example", key: "isExample", width: 12 },
        { header: "Created", key: "createdAt", width: 20 },
      ];
      stickerSheet.getRow(1).eachCell((cell) => { cell.style = headerStyle; });
      const topicLookup = new Map<string, string>();
      for (const t of TOPICS) {
        for (const s of t.scenarios) topicLookup.set(s.id, t.title);
        for (const a of t.agreeDisagreeStatements) topicLookup.set(a.id, t.title);
        for (const tp of t.talkingPoints) topicLookup.set(tp.id, t.title);
        if (t.referenceDisplays) {
          for (const r of t.referenceDisplays) topicLookup.set(r.id, t.title);
        }
      }
      for (const s of allStickers) {
        stickerSheet.addRow({
          topic: topicLookup.get(s.sectionId) || "Unknown",
          sectionId: s.sectionId,
          authorName: s.authorName,
          content: s.content,
          color: s.color,
          isExample: s.isExample ? "Yes" : "No",
          createdAt: s.createdAt ? new Date(s.createdAt).toLocaleString() : "",
        });
      }

      const reactSheet = workbook.addWorksheet("Reactions");
      reactSheet.columns = [
        { header: "Sticker Author", key: "stickerAuthor", width: 16 },
        { header: "Sticker Content", key: "stickerContent", width: 50 },
        { header: "Reaction Type", key: "type", width: 14 },
        { header: "Reacted By", key: "authorName", width: 16 },
      ];
      reactSheet.getRow(1).eachCell((cell) => { cell.style = headerStyle; });
      const stickerMap = new Map(allStickers.map((s) => [s.id, s]));
      for (const r of allReactions) {
        const sticker = stickerMap.get(r.stickerId);
        reactSheet.addRow({
          stickerAuthor: sticker?.authorName || "Unknown",
          stickerContent: sticker?.content || "Deleted sticker",
          type: r.type,
          authorName: r.authorName,
        });
      }

      const voteSheet = workbook.addWorksheet("Votes");
      voteSheet.columns = [
        { header: "Topic", key: "topic", width: 25 },
        { header: "Activity ID", key: "scenarioId", width: 18 },
        { header: "Activity Title", key: "activityTitle", width: 40 },
        { header: "Voter", key: "authorName", width: 16 },
        { header: "Choice", key: "optionId", width: 30 },
      ];
      voteSheet.getRow(1).eachCell((cell) => { cell.style = headerStyle; });
      const scenarioLookup = new Map<string, { topic: string; title: string; options: Map<string, string> }>();
      for (const t of TOPICS) {
        for (const s of t.scenarios) {
          const optMap = new Map(s.options.map((o) => [o.id, o.label]));
          scenarioLookup.set(s.id, { topic: t.title, title: s.title, options: optMap });
        }
        for (const ad of t.agreeDisagreeStatements) {
          const optMap = new Map([["agree", "Agree"], ["disagree", "Disagree"]]);
          scenarioLookup.set(ad.id, { topic: t.title, title: ad.statement.substring(0, 60) + "...", options: optMap });
        }
      }
      for (const v of allVotes) {
        const info = scenarioLookup.get(v.scenarioId);
        voteSheet.addRow({
          topic: info?.topic || "Unknown",
          scenarioId: v.scenarioId,
          activityTitle: info?.title || v.scenarioId,
          authorName: v.authorName,
          optionId: info?.options.get(v.optionId) || v.optionId,
        });
      }

      const checkSheet = workbook.addWorksheet("Checklists");
      checkSheet.columns = [
        { header: "Topic", key: "topic", width: 25 },
        { header: "Checklist Item", key: "label", width: 60 },
        { header: "Completed", key: "completed", width: 12 },
      ];
      checkSheet.getRow(1).eachCell((cell) => { cell.style = headerStyle; });
      const topicNameById = new Map(TOPICS.map((t) => [t.id, t.title]));
      for (const t of TOPICS) {
        const items = await storage.getActivityChecklistItems(t.id);
        const sorted = [...items].sort((a, b) => a.orderIndex - b.orderIndex);
        for (const item of sorted) {
          checkSheet.addRow({
            topic: topicNameById.get(item.topicId) || item.topicId,
            label: item.label,
            completed: item.completed ? "Yes" : "No",
          });
        }
      }

      const dateStr = new Date().toISOString().split("T")[0];
      const filename = `bryte-user-data-backup-${dateStr}.xlsx`;
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      await workbook.xlsx.write(res);
      res.end();
    } catch (error: any) {
      console.error("Export user data error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/reference-docs/:docId", async (req, res) => {
    try {
      const { docId } = req.params;
      const docMap: Record<string, { filename: string; filepath: string }> = {
        "state-handoff-patterns": {
          filename: "State-Handoff-Patterns-Reference.md",
          filepath: path.join(path.dirname(fileURLToPath(import.meta.url)), "reference-docs", "state-handoff-patterns.md"),
        },
      };

      const doc = docMap[docId];
      if (!doc) {
        return res.status(404).json({ success: false, message: "Document not found" });
      }

      const content = await fs.readFile(doc.filepath, "utf-8");
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("Content-Disposition", `attachment; filename="${doc.filename}"`);
      res.send(content);
    } catch (error: any) {
      console.error("Reference doc download error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/criteria", async (_req, res) => {
    try {
      const data = await storage.getAllCriteria();
      res.json({ success: true, data });
    } catch (error) {
      console.error("Get criteria error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve criteria" });
    }
  });

  app.get("/api/assessments", async (_req, res) => {
    try {
      const data = await storage.getAssessments();
      res.json({ success: true, data });
    } catch (error) {
      console.error("Get assessments error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve assessments" });
    }
  });

  app.get("/api/assessments/:id", async (req, res) => {
    try {
      const assessment = await storage.getAssessmentById(req.params.id);
      if (!assessment) {
        return res.status(404).json({ success: false, error: "Assessment not found" });
      }
      res.json({ success: true, data: assessment });
    } catch (error) {
      console.error("Get assessment error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve assessment" });
    }
  });

  app.post("/api/assessments", async (req, res) => {
    try {
      const parsed = insertAssessmentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: parsed.error.message });
      }
      const created = await storage.createAssessment(parsed.data);
      await storage.ensureChecklistItemsForAssessment(created.id);
      res.json({ success: true, data: created });
    } catch (error) {
      console.error("Create assessment error:", error);
      res.status(500).json({ success: false, error: "Failed to create assessment" });
    }
  });

  app.put("/api/assessments/:id", async (req, res) => {
    try {
      if (req.body.status && !ASSESSMENT_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ success: false, error: "Invalid status value" });
      }
      const updated = await storage.updateAssessment(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Assessment not found" });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Update assessment error:", error);
      res.status(500).json({ success: false, error: "Failed to update assessment" });
    }
  });

  app.delete("/api/assessments/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAssessment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Assessment not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete assessment error:", error);
      res.status(500).json({ success: false, error: "Failed to delete assessment" });
    }
  });

  app.get("/api/assessments/:id/checklist", async (req, res) => {
    try {
      await storage.ensureChecklistItemsForAssessment(req.params.id);
      const items = await storage.getAssessmentChecklistItems(req.params.id);
      res.json({ success: true, data: items });
    } catch (error) {
      console.error("Get assessment checklist error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve checklist" });
    }
  });

  app.put("/api/assessments/:assessmentId/checklist/:itemId", async (req, res) => {
    try {
      const { evaluationState, acknowledgedNew, updatedBy } = req.body;
      const updates: { evaluationState?: "not_reviewed" | "meets" | "does_not_meet"; acknowledgedNew?: boolean } = {};
      if (evaluationState) updates.evaluationState = evaluationState;
      if (typeof acknowledgedNew === "boolean") updates.acknowledgedNew = acknowledgedNew;

      const updated = await storage.updateAssessmentChecklistItem(req.params.itemId, updates);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Checklist item not found" });
      }

      await storage.updateAssessment(req.params.assessmentId, {
        lastUpdatedBy: updatedBy || "Unknown",
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Update checklist item error:", error);
      res.status(500).json({ success: false, error: "Failed to update checklist item" });
    }
  });

  app.get("/api/assessments/:id/scorecard-evaluations", async (req, res) => {
    try {
      const items = await storage.getAssessmentScorecardEvaluations(req.params.id);
      res.json({ success: true, data: items });
    } catch (error) {
      console.error("Get scorecard evaluations error:", error);
      res.status(500).json({ success: false, error: "Failed to retrieve scorecard evaluations" });
    }
  });

  app.put("/api/assessments/:id/scorecard-evaluations", async (req, res) => {
    try {
      const { agentName, scorecardId, criterionIndex, evaluation, note } = req.body;
      if (typeof scorecardId !== "number" || typeof criterionIndex !== "number") {
        return res.status(400).json({ success: false, error: "scorecardId and criterionIndex are required" });
      }
      const result = await storage.upsertAssessmentScorecardEvaluation(
        req.params.id,
        agentName || "",
        scorecardId,
        criterionIndex,
        evaluation || "not_reviewed",
        note ?? ""
      );
      res.json({ success: true, data: result });
    } catch (error) {
      console.error("Update scorecard evaluation error:", error);
      res.status(500).json({ success: false, error: "Failed to update scorecard evaluation" });
    }
  });

  return httpServer;
}
