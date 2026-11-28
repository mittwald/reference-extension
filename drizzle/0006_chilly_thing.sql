CREATE TABLE "feedback_backend" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"glasspaneInstanceId" varchar(36) NOT NULL,
	"type" varchar(32) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "feedback_backend_glasspaneInstanceId_unique" UNIQUE("glasspaneInstanceId")
);
--> statement-breakpoint
CREATE TABLE "github_feedback_backend_config" (
	"feedbackBackendId" varchar(36) PRIMARY KEY NOT NULL,
	"pat" text NOT NULL,
	"repoFullName" text NOT NULL,
	"repoId" text NOT NULL,
	"tokenExpiresAt" timestamp
);
--> statement-breakpoint
ALTER TABLE "feedback_backend" ADD CONSTRAINT "feedback_backend_glasspaneInstanceId_glasspane_instance_id_fk" FOREIGN KEY ("glasspaneInstanceId") REFERENCES "public"."glasspane_instance"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_feedback_backend_config" ADD CONSTRAINT "github_feedback_backend_config_feedbackBackendId_feedback_backend_id_fk" FOREIGN KEY ("feedbackBackendId") REFERENCES "public"."feedback_backend"("id") ON DELETE cascade ON UPDATE no action;