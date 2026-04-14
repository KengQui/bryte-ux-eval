import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs/promises";
import * as path from "path";
import { GoogleGenAI } from "@google/genai";
import { getConversationDesignCriteria } from "./framework-utils";
import type { CriterionEvaluation, AgentSpec, DomainEvaluation } from "@shared/schema";

const execAsync = promisify(exec);

const MAX_VIDEO_SIZE_MB = 20;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

export async function compressVideo(inputPath: string, outputPath: string): Promise<void> {
  try {
    const probeCommand = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputPath}"`;
    const { stdout: durationStr } = await execAsync(probeCommand);
    const duration = parseFloat(durationStr.trim());

    if (isNaN(duration) || duration <= 0) {
      throw new Error("Invalid video duration");
    }

    const audioBitrate = 64;
    const totalBitrate = (MAX_VIDEO_SIZE_BYTES * 8) / duration / 1000;
    const videoBitrate = Math.floor(totalBitrate - audioBitrate);
    const minBitrate = 500;
    const targetVideoBitrate = Math.max(videoBitrate, minBitrate);

    const ffmpegCommand = `ffmpeg -i "${inputPath}" \
      -vf "scale=-2:720" \
      -c:v libx264 \
      -b:v ${targetVideoBitrate}k \
      -maxrate ${Math.floor(targetVideoBitrate * 1.5)}k \
      -bufsize ${Math.floor(targetVideoBitrate * 2)}k \
      -preset medium \
      -c:a aac \
      -ac 1 \
      -b:a ${audioBitrate}k \
      -movflags +faststart \
      -y "${outputPath}"`;

    await execAsync(ffmpegCommand, { timeout: 300000 });
  } catch (error) {
    console.error("Video compression error:", error);
    throw new Error("Failed to compress video");
  }
}

export function isValidVideo(mimetype: string): boolean {
  const allowedMimeTypes = [
    'video/mp4', 'video/mpeg', 'video/quicktime',
    'video/x-msvideo', 'video/webm', 'video/x-matroska'
  ];
  return allowedMimeTypes.includes(mimetype) || mimetype.startsWith('video/');
}

export async function analyzeVideoWithGemini(
  videoPath: string,
  milestone: number
): Promise<CriterionEvaluation[]> {
  const apiKey = process.env.GEMINI_API_KEY || "";
  const ai = new GoogleGenAI({ apiKey });

  const criteria = getConversationDesignCriteria(milestone);

  const videoBytes = await fs.readFile(videoPath);
  const videoBase64 = videoBytes.toString("base64");

  const prompt = `You are an expert evaluator of conversational AI agents. You are reviewing a screen recording of a conversation with an AI agent.

Evaluate the conversation against each of the following criteria from the evaluation framework (${milestone === 1 ? "R105" : "Goal"}):

${criteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}

For EACH criterion, provide:
1. A rating from 1-5 (1=Poor, 2=Below Average, 3=Average, 4=Good, 5=Excellent)
2. Specific feedback with examples from the video

Respond in JSON format as an array of objects:
[
  {
    "criterion": "criterion name",
    "rating": 1-5,
    "feedback": "detailed feedback"
  }
]

Be thorough and specific in your feedback, referencing specific moments or behaviors you observed.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        inlineData: {
          data: videoBase64,
          mimeType: "video/mp4",
        },
      },
      prompt,
    ],
  });

  const responseText = response.text || "[]";
  const jsonMatch = responseText.match(/\[[\s\S]*\]/);

  if (!jsonMatch) {
    throw new Error("Failed to parse evaluation results from AI response");
  }

  return JSON.parse(jsonMatch[0]) as CriterionEvaluation[];
}

export async function analyzeDomainCompliance(
  videoPath: string,
  agentSpec: AgentSpec
): Promise<DomainEvaluation> {
  const apiKey = process.env.GEMINI_API_KEY || "";
  const ai = new GoogleGenAI({ apiKey });

  const videoBytes = await fs.readFile(videoPath);
  const videoBase64 = videoBytes.toString("base64");

  const prompt = `You are an expert evaluator reviewing an AI agent's conversation against its specification document.

## Agent Specification: "${agentSpec.name}"
${agentSpec.specContent}

## Your Task
Watch this video recording of an AI agent conversation and evaluate how well it follows the specification above.

Provide:
1. An overall compliance rating (1-5)
2. Specific findings organized by category

Respond in JSON format:
{
  "specName": "${agentSpec.name}",
  "overallCompliance": 1-5,
  "findings": [
    {
      "category": "category name",
      "status": "pass" | "fail" | "partial",
      "details": "detailed explanation with specific examples",
      "severity": "critical" | "major" | "minor"
    }
  ]
}

Be thorough and reference specific moments from the video.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        inlineData: {
          data: videoBase64,
          mimeType: "video/mp4",
        },
      },
      prompt,
    ],
  });

  const responseText = response.text || "{}";
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error("Failed to parse domain evaluation from AI response");
  }

  return JSON.parse(jsonMatch[0]) as DomainEvaluation;
}
