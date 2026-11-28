CREATE TABLE "glasspane_user" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"glasspaneInstanceId" varchar(36) NOT NULL,
	"firstName" text NOT NULL,
	"lastName" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "glasspane_user" ADD CONSTRAINT "glasspane_user_glasspaneInstanceId_glasspane_instance_id_fk" FOREIGN KEY ("glasspaneInstanceId") REFERENCES "public"."glasspane_instance"("id") ON DELETE cascade ON UPDATE no action;