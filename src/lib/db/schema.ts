import {
  pgTable,
  uuid,
  text,
  timestamp,
  date,
  boolean,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const schools = pgTable("schools", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: text("name").notNull(),
  district: text("district").notNull(),
  town: text("town"),
  address: text("address"),

  schoolType: text("school_type"),

  contactPerson: text("contact_person"),
  phone: text("phone"),
  altPhone: text("alt_phone"),

  // NEW: School relationship status
  status: text("status")
    .notNull()
    .default("new"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

export const visits = pgTable("visits", {
  id: uuid("id").defaultRandom().primaryKey(),

  schoolId: uuid("school_id")
    .references(() => schools.id, { onDelete: "cascade" })
    .notNull(),

  visitedAt: timestamp("visited_at")
    .defaultNow()
    .notNull(),

  purpose: text("purpose"),
  personMet: text("person_met"),
  notes: text("notes"),

  outcome: text("outcome"),

  followUpDate: date("follow_up_date"),

  followUpCompleted: boolean("follow_up_completed")
  .default(false)
  .notNull(),
  
  followUpNotes: text("follow_up_notes"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});

export const leads = pgTable("leads", {
  id: uuid("id").defaultRandom().primaryKey(),

  schoolId: uuid("school_id")
    .references(() => schools.id, { onDelete: "cascade" })
    .notNull(),

  status: text("status").notNull().default("new"),

  product: text("product"),
  notes: text("notes"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

export const followUps = pgTable("follow_ups", {
  id: uuid("id").defaultRandom().primaryKey(),

  schoolId: uuid("school_id")
    .references(() => schools.id, { onDelete: "cascade" })
    .notNull(),

  leadId: uuid("lead_id")
    .references(() => leads.id, { onDelete: "set null" }),

  title: text("title").notNull(),
  notes: text("notes"),

  scheduledDate: date("scheduled_date").notNull(),

  completed: boolean("completed")
    .default(false)
    .notNull(),

  completedAt: timestamp("completed_at"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: text("name").notNull(),
  email: text("email").notNull().unique(),

  passwordHash: varchar("password_hash", { length: 255 }),

  role: text("role").default("user").notNull(),

  active: boolean("active")
    .default(true)
    .notNull(),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    endpointUnique: uniqueIndex("push_subscriptions_endpoint_unique").on(table.endpoint),
  })
);

export const pushNotificationLogs = pgTable(
  "push_notification_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subscriptionId: uuid("subscription_id")
      .references(() => pushSubscriptions.id, { onDelete: "cascade" })
      .notNull(),
    visitId: uuid("visit_id")
      .references(() => visits.id, { onDelete: "cascade" })
      .notNull(),
    reminderType: text("reminder_type").notNull(),
    followUpDate: date("follow_up_date").notNull(),
    sentAt: timestamp("sent_at").defaultNow().notNull(),
  },
  (table) => ({
    reminderUnique: uniqueIndex("push_notification_logs_reminder_unique").on(
      table.subscriptionId,
      table.visitId,
      table.reminderType,
      table.followUpDate
    ),
  })
);
