ALTER TABLE "schools" ADD COLUMN "status" text DEFAULT 'new' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_hash" varchar(255);--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "follow_up_completed" boolean DEFAULT false NOT NULL;