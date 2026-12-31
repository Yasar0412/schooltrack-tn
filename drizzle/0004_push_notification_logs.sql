CREATE TABLE IF NOT EXISTS "push_notification_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "subscription_id" uuid NOT NULL REFERENCES "push_subscriptions"("id") ON DELETE CASCADE,
  "visit_id" uuid NOT NULL REFERENCES "visits"("id") ON DELETE CASCADE,
  "reminder_type" text NOT NULL,
  "follow_up_date" date NOT NULL,
  "sent_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "push_notification_logs_reminder_unique"
  ON "push_notification_logs" USING btree
  ("subscription_id", "visit_id", "reminder_type", "follow_up_date");
