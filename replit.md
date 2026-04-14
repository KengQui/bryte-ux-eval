# Agent Eval Framework

## Overview

This project is an AI chatbot evaluation framework designed to help teams assess conversational AI agents against predefined design principles and maturity levels. It primarily focuses on evaluating AI chatbots embedded in Human Capital Management (HCM) applications, which answer employee questions. The tool provides three core functionalities: displaying a spreadsheet-based evaluation framework, analyzing screen recordings of AI agent conversations using Google Gemini for design compliance, and managing AI agent specification documents to aid in domain-specific evaluations. Its main purpose is to measure agent performance against best practices across various maturity milestones (M1-M4).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application is built with a React 18 frontend using TypeScript, Wouter for routing, and TanStack React Query for state management. UI components are developed with shadcn/ui on Radix UI primitives and styled with Tailwind CSS, supporting light/dark modes. The backend is a Node.js Express server, also in TypeScript, handling REST API endpoints. It uses Multer for file uploads and FFmpeg for video compression. Google Gemini is integrated for both chat assistance and video analysis.

Data persistence is managed via Drizzle ORM with a PostgreSQL database. A shared schema (`shared/schema.ts`) ensures type safety across the stack. Core data includes `framework_content` (JSON), `video_analyses`, and `agent_specs`. The system employs a hybrid storage approach, keeping framework data and chat messages in memory while persisting analyses and specs in PostgreSQL. A smart sync mechanism merges seed data with existing database content on startup, preserving user-generated data.

Key architectural decisions include using a shared schema for full-stack type safety, hybrid storage for optimized data access, and video compression before AI analysis to comply with API limits. The evaluation process is milestone-based, dynamically adjusting criteria based on the selected maturity level.

The Agent Assessment section in the sidebar has two separate menu items under the "Agent Assessment" group label:
- **Scorecards** (`/scorecards`) — 6 scorecard cards (Simple Q&A, Multi-step Transactions, Emotional & Sensitive, Error & Recovery, Agent Handoffs, Session & Memory). Each links to a detail page at `/scorecards/:id` showing criteria in a table (Criteria, Example, R105) with ExamplePanel integration.
- **Assessments** (`/assessments`) — Assessment management (create, filter, sort, view details at `/assessments/:id`). When creating an assessment, users select one or more agents and one or more scorecards (multi-select). The assessment detail page groups evaluations by agent — each agent gets its own copy of all selected scorecards, allowing independent evaluation per agent. The criteria table includes Yes/No/Partial evaluation buttons, an Example column (with ExamplePanel integration), and an inline note editor per criterion. Evaluation data is stored in the `assessment_scorecard_evaluations` table, keyed by assessmentId + agentName + scorecardId + criterionIndex.

Scorecard data is defined as static client-side data in `client/src/data/scorecards.ts`. The scorecards page is at `client/src/pages/scorecards.tsx` and detail page at `client/src/pages/scorecard-detail.tsx`.

## External Dependencies

-   **PostgreSQL Database**: Used by Drizzle ORM for persistent storage (`DATABASE_URL`).
-   **Google Gemini API**: Essential for AI functionalities, including the chat assistant and video analysis (`GEMINI_API_KEY`).
-   **FFmpeg**: Required on the server for video compression.
-   **NPM Packages**:
    -   `@google/genai`: Google Gemini AI SDK.
    -   `drizzle-orm`, `drizzle-kit`: ORM and migration tools.
    -   `express`, `multer`: HTTP server and file uploads.
    -   `@tanstack/react-query`: Client-side state management.
    -   `wouter`: Client-side routing.
    -   `zod`, `drizzle-zod`: Schema validation.
    -   `pg`, `connect-pg-simple`: PostgreSQL client.
    -   Radix UI, shadcn/ui: Component library foundation.