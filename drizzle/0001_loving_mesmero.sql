CREATE TABLE "assessment_scorecard_evaluations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" varchar NOT NULL,
	"agent_name" text DEFAULT '' NOT NULL,
	"scorecard_id" integer NOT NULL,
	"criterion_index" integer NOT NULL,
	"evaluation" text DEFAULT 'not_reviewed' NOT NULL,
	"note" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assessments" ALTER COLUMN "target_release" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "assessments" ALTER COLUMN "status" SET DEFAULT 'in_progress';--> statement-breakpoint
ALTER TABLE "assessments" ADD COLUMN "scorecard_ids" json DEFAULT '[]'::json NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_assessment_agent_scorecard_criterion" ON "assessment_scorecard_evaluations" USING btree ("assessment_id","agent_name","scorecard_id","criterion_index");