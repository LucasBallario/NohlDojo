import {
  pgTable,
  text,
  timestamp,
  jsonb,
  integer,
  boolean,
  uuid,
  real,
} from "drizzle-orm/pg-core";

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  traceId: text("trace_id").notNull(),
  demoClientId: text("demo_client_id").notNull(),
  status: text("status").notNull(),
  scenario: jsonb("scenario").notNull(),
  coachEnabled: boolean("coach_enabled").notNull().default(true),
  degraded: boolean("degraded").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
});

export const turns = pgTable("turns", {
  id: uuid("id").primaryKey(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id),
  speaker: text("speaker").notNull(),
  text: text("text").notNull(),
  startedAtMs: integer("started_at_ms").notNull(),
  endedAtMs: integer("ended_at_ms").notNull(),
  truncated: boolean("truncated").notNull().default(false),
});

export const coachEvents = pgTable("coach_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id),
  turnId: uuid("turn_id").notNull(),
  objectionLabel: text("objection_label").notNull(),
  suggestion: text("suggestion").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const traces = pgTable("traces", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id),
  stage: text("stage").notNull(),
  atMs: integer("at_ms").notNull(),
  meta: jsonb("meta"),
});

export const scorecards = pgTable("scorecards", {
  sessionId: uuid("session_id")
    .primaryKey()
    .references(() => sessions.id),
  dimensions: jsonb("dimensions").notNull(),
  talkListenRatio: real("talk_listen_ratio").notNull(),
  avgResponseLatencyMs: real("avg_response_latency_ms").notNull(),
  fillerWordCount: integer("filler_word_count").notNull(),
  durationMs: integer("duration_ms").notNull(),
  keyMoments: jsonb("key_moments").notNull(),
  nextActions: jsonb("next_actions").notNull(),
});

export const promptVersions = pgTable("prompt_versions", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  model: text("model").notNull(),
  systemPrompt: text("system_prompt").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const evalRuns = pgTable("eval_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  promptVersionA: text("prompt_version_a").notNull(),
  promptVersionB: text("prompt_version_b").notNull(),
  results: jsonb("results").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
