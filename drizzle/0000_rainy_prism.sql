CREATE TABLE "activity_checklist_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" text NOT NULL,
	"label" text NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"order_index" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activity_reactions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sticker_id" varchar NOT NULL,
	"type" text NOT NULL,
	"author_name" text NOT NULL,
	"author_id" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activity_scenario_votes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scenario_id" text NOT NULL,
	"option_id" text NOT NULL,
	"author_name" text NOT NULL,
	"author_id" text DEFAULT '' NOT NULL,
	"reason" text
);
--> statement-breakpoint
CREATE TABLE "activity_stickers" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"section_id" text NOT NULL,
	"content" text NOT NULL,
	"author_name" text NOT NULL,
	"author_id" text DEFAULT '' NOT NULL,
	"color" text DEFAULT 'yellow' NOT NULL,
	"position_x" integer DEFAULT 0 NOT NULL,
	"position_y" integer DEFAULT 0 NOT NULL,
	"is_example" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_specs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"spec_content" text NOT NULL,
	"upload_date" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "agent_specs_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "analysis_notes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"activity_id" text NOT NULL,
	"content" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assessment_checklist_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" varchar NOT NULL,
	"criterion_id" varchar NOT NULL,
	"evaluation_state" text DEFAULT 'not_reviewed' NOT NULL,
	"acknowledged_new" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_name" text NOT NULL,
	"target_release" text NOT NULL,
	"reviewer_name" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_updated_by" text NOT NULL,
	"last_updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bryte_examples" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"criterion_key" text NOT NULL,
	"category" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	"timestamp" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "criteria" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "custom_phases" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "decisions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question" text NOT NULL,
	"description" text,
	"category" text NOT NULL,
	"responsibility" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"phase" text DEFAULT 'both' NOT NULL,
	"answer" text,
	"due_date" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"display_label" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discussion_flags" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"criterion_key" text NOT NULL,
	"category" text NOT NULL,
	"flagged" boolean DEFAULT true NOT NULL,
	"flagged_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "framework_content" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"row_data" json NOT NULL
);
--> statement-breakpoint
CREATE TABLE "phase_values" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase_id" varchar NOT NULL,
	"criterion_key" text NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "video_analyses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"video_file_name" text NOT NULL,
	"milestone" integer NOT NULL,
	"evaluations" json NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"average_rating" real NOT NULL,
	"agent_spec_id" varchar,
	"agent_spec_name" text,
	"domain_evaluation" json
);
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_reaction_sticker_type_author" ON "activity_reactions" USING btree ("sticker_id","type","author_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_vote_scenario_author" ON "activity_scenario_votes" USING btree ("scenario_id","author_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_analysis_note_category_activity" ON "analysis_notes" USING btree ("category","activity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_discussion_flag_criterion_category" ON "discussion_flags" USING btree ("criterion_key","category");