import type { RollInput, RollReview } from "@/lib/jiu-jitsu-journal";
import type { JiuJitsuEffort } from "@/lib/jiu-jitsu";
import type {
  EquipmentProfile,
  MuscleProfile,
  WorkoutSnapshot,
  SkippedSet,
} from "@/lib/training-prescription";
import { sql } from "drizzle-orm";
import {
  pgTable,
  jsonb,
  serial,
  uuid,
  text,
  integer,
  real,
  boolean,
  timestamp,
  date,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

// Neon Auth owns credentials and sessions. This table maps each openly
// registered Neon user to their private Fitlog data; revoked users stay blocked.
export const appUsers = pgTable("app_users", {
  id: serial("id").primaryKey(),
  authUserId: text("auth_user_id").unique(),
  email: text("email").notNull().unique(),
  name: text("name"),
  // Lowercase handle used for friend requests. Nullable at the DB level
  // (kept simple, no two-phase NOT NULL migration) but every account-creation
  // path assigns one deterministically — see src/lib/username.ts.
  username: text("username").unique(),
  role: text("role").notNull().default("member"),
  status: text("status").notNull().default("active"),
  invitedAt: timestamp("invited_at").notNull().defaultNow(),
  joinedAt: timestamp("joined_at"),
});

// A friend request/relationship between two accounts. status: pending |
// accepted | declined. The unique index only blocks an exact duplicate
// (same requester, same recipient) — the reverse-direction and
// already-friends checks happen in application code (src/lib/friends-data.ts)
// since Postgres has no unordered-pair uniqueness without a generated column.
export const friendships = pgTable(
  "friendships",
  {
    id: serial("id").primaryKey(),
    requesterId: integer("requester_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    recipientId: integer("recipient_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    respondedAt: timestamp("responded_at"),
  },
  (table) => [
    uniqueIndex("friendships_requester_recipient_unique").on(
      table.requesterId,
      table.recipientId,
    ),
  ],
);

// Built-in and user-created exercise library.
export const exercises = pgTable(
  "exercises",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    muscleGroup: text("muscle_group"),
    equipment: text("equipment"),
    category: text("category"),
    source: text("source"),
    externalId: text("external_id"),
    imageUrl: text("image_url"),
    notes: text("notes"),
    ownerUserId: integer("owner_user_id").references(() => appUsers.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("exercises_source_external_id_unique").on(
      table.source,
      table.externalId,
    ),
  ],
);

// A saved workout plan (e.g. "Push A", "Legs").
export const routines = pgTable("routines", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  notes: text("notes"),
  archived: boolean("archived").notNull().default(false),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// An exercise slot within a routine, with target prescription.
export const routineExercises = pgTable("routine_exercises", {
  id: serial("id").primaryKey(),
  routineId: integer("routine_id")
    .notNull()
    .references(() => routines.id, { onDelete: "cascade" }),
  exerciseId: integer("exercise_id")
    .notNull()
    .references(() => exercises.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  targetSets: integer("target_sets").notNull().default(3),
  targetReps: integer("target_reps").notNull().default(10),
  minReps: integer("min_reps").notNull().default(8),
  maxReps: integer("max_reps").notNull().default(12),
  targetWeightKg: real("target_weight_kg"),
  weightIncrementKg: real("weight_increment_kg").notNull().default(2.5),
  restSeconds: integer("rest_seconds").notNull().default(120),
  targetRirMin: integer("target_rir_min"),
  targetRirMax: integer("target_rir_max"),
  avoidFailure: boolean("avoid_failure").notNull().default(false),
  instruction: text("instruction"),
  supersetGroup: text("superset_group"),
  isAnchor: boolean("is_anchor").notNull().default(false),
  equipmentProfile: jsonb("equipment_profile").$type<EquipmentProfile>(),
  muscleProfile: jsonb("muscle_profile").$type<MuscleProfile>(),
});

// A performed workout instance.
export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  routineId: integer("routine_id").references(() => routines.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  notes: text("notes"),
  // User-chosen display order of exercise IDs for this session only; falls
  // back to routine/plan position when null or an ID is missing from it.
  exerciseOrder: integer("exercise_order").array(),
  prescriptionSnapshot: jsonb("prescription_snapshot").$type<WorkoutSnapshot>(),
  performanceContext: text("performance_context").notNull().default("normal"),
  skippedSets: jsonb("skipped_sets")
    .$type<SkippedSet[]>()
    .notNull()
    .default([]),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  finishedAt: timestamp("finished_at"),
});

// A single logged set within a session.
export const sessionSets = pgTable(
  "session_sets",
  {
    // Optional for legacy clients; one key identifies one attempted row creation.
    clientRequestId: uuid("client_request_id"),
    id: serial("id").primaryKey(),
    sessionId: integer("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    exerciseId: integer("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    setNumber: integer("set_number").notNull(),
    weightKg: real("weight_kg").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    rir: integer("rir"),
    isWarmup: boolean("is_warmup").notNull().default(false),
    // A drop shares its parent's set_number and is excluded from progression,
    // personal records and other working-set analysis.
    isDropSet: boolean("is_drop_set").notNull().default(false),
    completedAt: timestamp("completed_at"),
  },
  (table) => [
    uniqueIndex("session_sets_session_request_unique").on(
      table.sessionId,
      table.clientRequestId,
    ),
  ],
);

// A logged food entry.
export const nutritionLogs = pgTable("nutrition_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  day: date("day").notNull(),
  meal: text("meal").notNull().default("snack"), // breakfast | lunch | dinner | snack
  name: text("name").notNull(),
  barcode: text("barcode"),
  quantityG: real("quantity_g").notNull().default(100),
  calories: real("calories").notNull().default(0),
  proteinG: real("protein_g").notNull().default(0),
  carbsG: real("carbs_g").notNull().default(0),
  fatG: real("fat_g").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// A single-row settings table (id is always 1).
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  targetCalories: real("target_calories").notNull().default(2200),
  targetProteinG: real("target_protein_g").notNull().default(160),
  targetCarbsG: real("target_carbs_g").notNull().default(220),
  targetFatG: real("target_fat_g").notNull().default(70),
  goal: text("goal").notNull().default("recomposition"),
  goalStartedOn: date("goal_started_on"),
  targetWeeklyChangePct: real("target_weekly_change_pct")
    .notNull()
    .default(-0.25),
  adaptiveTargets: boolean("adaptive_targets").notNull().default(true),
  lastTargetReviewAt: timestamp("last_target_review_at"),
  currentWeightKg: real("current_weight_kg"),
  goalWeightKg: real("goal_weight_kg"),
  heightCm: real("height_cm"),
  ageYears: integer("age_years"),
  biologicalSex: text("biological_sex").notNull().default("unspecified"),
  // Food search order and localized names are user preferences. "both" keeps
  // Portuguese and Swiss official sources at equal regional priority.
  foodRegion: text("food_region").notNull().default("both"),
  foodLanguage: text("food_language").notNull().default("pt"),
  // Null until the account finishes onboarding; existing accounts are
  // backfilled so they are never sent through it.
  onboardedAt: timestamp("onboarded_at"),
  // Self-reported, mutually exclusive with creatineMaintenance (enforced in
  // the API route, not the DB): widens the deterministic hydration target
  // while true (src/lib/hydration.ts). Not a supplement log, just a flag.
  creatineLoading: boolean("creatine_loading").notNull().default(false),
  // Past the loading phase, on a 3-5 g/day maintenance dose. No extra
  // hydration bump — see src/lib/hydration.ts for why.
  creatineMaintenance: boolean("creatine_maintenance").notNull().default(false),
});

// Bodyweight measurements over time.
export const bodyweightLogs = pgTable("bodyweight_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  day: date("day").notNull(),
  weightKg: real("weight_kg").notNull(),
});

// Optional recurring defaults for days without an explicit choice.
export const workoutSchedule = pgTable(
  "workout_schedule",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    dayOfWeek: integer("day_of_week").notNull(), // 1 = Monday, 7 = Sunday
    routineId: integer("routine_id").references(() => routines.id, {
      onDelete: "set null",
    }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.dayOfWeek] })],
);

export const workoutDayChoices = pgTable(
  "workout_day_choices",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    jiuJitsu: boolean("jiu_jitsu").notNull().default(false),
    // False when only the jiu-jitsu plan was set and no gym choice has been made yet.
    gymChosen: boolean("gym_chosen").notNull().default(true),
    // A null routine means no gym workout for the day.
    routineId: integer("routine_id").references(() => routines.id, {
      onDelete: "set null",
    }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.day] })],
);

// State for the current training block and its autoregulated deload week.
export const trainingPlanState = pgTable("training_plan_state", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  planName: text("plan_name").notNull().default("PPL 6-day A/B"),
  blockStartedOn: date("block_started_on").notNull(),
  isDeload: boolean("is_deload").notNull().default(false),
  deloadStartedOn: date("deload_started_on"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const trainingCheckins = pgTable(
  "training_checkins",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    sleepPoor: boolean("sleep_poor").notNull().default(false),
    appetiteLow: boolean("appetite_low").notNull().default(false),
    jointPain: boolean("joint_pain").notNull().default(false),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("training_checkins_user_day_unique").on(
      table.userId,
      table.day,
    ),
  ],
);

// Daily energy expenditure copied from Garmin Connect.
export const expenditureLogs = pgTable(
  "expenditure_logs",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    totalCalories: real("total_calories").notNull(),
    activeCalories: real("active_calories"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.day] })],
);

// Reusable foods keep gram-based nutrition while also supporting a serving label.
export const savedFoods = pgTable("saved_foods", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  barcode: text("barcode"),
  servingName: text("serving_name"),
  servingGrams: real("serving_grams").notNull().default(100),
  caloriesPer100: real("calories_per_100").notNull().default(0),
  proteinPer100: real("protein_per_100").notNull().default(0),
  carbsPer100: real("carbs_per_100").notNull().default(0),
  fatPer100: real("fat_per_100").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Shared, versioned national food-composition records. These contain no user
// data. Consumer-package barcodes stay in Open Food Facts; documented Swiss
// branded exceptions (mostly mineral water/alcohol) retain their official ID.
export const foodCatalogItems = pgTable(
  "food_catalog_items",
  {
    id: serial("id").primaryKey(),
    provider: text("provider").notNull(),
    providerId: text("provider_id").notNull(),
    countryCode: text("country_code").notNull(),
    category: text("category"),
    basisQuantity: real("basis_quantity").notNull().default(100),
    basisUnit: text("basis_unit").notNull().default("g"),
    caloriesKcal: real("calories_kcal"),
    proteinG: real("protein_g"),
    carbsG: real("carbs_g"),
    fatG: real("fat_g"),
    fiberG: real("fiber_g"),
    sugarG: real("sugar_g"),
    saturatedFatG: real("saturated_fat_g"),
    saltG: real("salt_g"),
    sodiumMg: real("sodium_mg"),
    sourceVersion: text("source_version").notNull(),
    sourceUrl: text("source_url").notNull(),
    attribution: text("attribution").notNull(),
    importedAt: timestamp("imported_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("food_catalog_provider_id_unique").on(
      table.provider,
      table.providerId,
    ),
    index("food_catalog_country_provider_idx").on(
      table.countryCode,
      table.provider,
    ),
  ],
);

export const foodCatalogNames = pgTable(
  "food_catalog_names",
  {
    id: serial("id").primaryKey(),
    foodId: integer("food_id")
      .notNull()
      .references(() => foodCatalogItems.id, { onDelete: "cascade" }),
    language: text("language").notNull(),
    name: text("name").notNull(),
    synonyms: text("synonyms"),
    // Diacritic-free, lower-case text generated by the importer. It permits
    // consistent matching without depending on a database collation.
    searchText: text("search_text").notNull(),
  },
  (table) => [
    uniqueIndex("food_catalog_name_language_unique").on(
      table.foodId,
      table.language,
    ),
    index("food_catalog_names_search_idx").using(
      "gin",
      table.searchText.asc().op("gin_trgm_ops"),
    ),
  ],
);

// A compact JSON snapshot is intentional: meal templates are private, immutable
// recipes whose items are copied into the daily log when used.
export const mealTemplates = pgTable("meal_templates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  itemsJson: text("items_json").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const measurementLogs = pgTable("measurement_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  day: date("day").notNull(),
  waistCm: real("waist_cm"),
  chestCm: real("chest_cm"),
  armsCm: real("arms_cm"),
  thighsCm: real("thighs_cm"),
  bodyFatPct: real("body_fat_pct"),
  notes: text("notes"),
  photoDataUrl: text("photo_data_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// AI output is cached in Fitlog so dashboard reads never require a model call.
// Only aggregated inputs are sent to OpenAI; photos and private notes are excluded.
export const coachInsights = pgTable("coach_insights", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // daily | weekly | post_workout | meal
  sourceKey: text("source_key"),
  payloadJson: text("payload_json").notNull(),
  model: text("model").notNull(),
  dismissedAt: timestamp("dismissed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const coachRevisions = pgTable("coach_revisions", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  chatRevision: integer("chat_revision").notNull().default(0),
  memoryRevision: integer("memory_revision").notNull().default(0),
});

export const coachMessages = pgTable("coach_messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // user | assistant
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// A small, self-authored profile the coach carries across sessions: durable
// observations about the person (patterns, preferences), not a chat log.
// Capped and trimmed in application code (src/lib/coach-memory.ts), oldest first.
export const coachMemory = pgTable("coach_memory", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  notes: text("notes")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Activity sessions for running, cycling, Hyrox, and jiu-jitsu. Gym workouts
// use the existing `sessions` and `session_sets` tables.
export const activitySessions = pgTable("activity_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  finishedAt: timestamp("finished_at"),
  effort: text("effort").$type<JiuJitsuEffort>(),
  durationSeconds: integer("duration_seconds"),
  avgHeartRate: integer("avg_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  calories: integer("calories"),
  notes: text("notes"),
  // Run + outdoor cycling fields
  distanceM: real("distance_m"),
  elevationM: real("elevation_m"),
  // Cycling fields
  avgSpeedKmh: real("avg_speed_kmh"),
  avgPowerW: integer("avg_power_w"),
  avgCadence: integer("avg_cadence"),
  // Hyrox fields
  division: text("division"), // open | pro | elite_15 | women | doubles | relay
  location: text("location"),
  roxZoneSeconds: integer("rox_zone_seconds"),
  // Garmin import reference (null for manually logged sessions)
  garminActivityId: text("garmin_activity_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const jiuJitsuRollEntries = pgTable(
  "jiu_jitsu_roll_entries",
  {
    id: uuid("id").notNull(),
    userId: integer("user_id").notNull().references(() => appUsers.id, { onDelete: "cascade" }),
    format: text("format").$type<RollInput["format"]>().notNull(),
    level: text("level").$type<RollInput["level"]>().notNull(),
    notes: text("notes").notNull(),
    review: jsonb("review").$type<RollReview>().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.id] }),
    index("jiu_jitsu_roll_entries_history_idx").on(table.userId, table.createdAt, table.id),
  ],
);

// Per-interval data for interval run sessions.
export const activityIntervals = pgTable("activity_intervals", {
  id: serial("id").primaryKey(),
  activitySessionId: integer("activity_session_id")
    .notNull()
    .references(() => activitySessions.id, { onDelete: "cascade" }),
  intervalNumber: integer("interval_number").notNull(),
  targetDistanceM: real("target_distance_m"),
  actualDistanceM: real("actual_distance_m"),
  durationSeconds: integer("duration_seconds"),
  avgHeartRate: integer("avg_heart_rate"),
});

// One row per segment in a Hyrox session (8 run legs + 8 stations = 16 rows).
// segmentType: run | station
// stationName (stations only): ski_erg | sled_push | sled_pull |
//   burpee_broad_jump | rowing | farmers_carry | sandbag_lunges | wall_balls
export const hyroxSegments = pgTable("hyrox_segments", {
  id: serial("id").primaryKey(),
  activitySessionId: integer("activity_session_id")
    .notNull()
    .references(() => activitySessions.id, { onDelete: "cascade" }),
  segmentNumber: integer("segment_number").notNull(), // 1–8
  segmentType: text("segment_type").notNull(), // run | station
  stationName: text("station_name"),
  durationSeconds: integer("duration_seconds"),
  avgHeartRate: integer("avg_heart_rate"),
  weightKg: real("weight_kg"),
  repsOrDistanceM: real("reps_or_distance_m"),
});

// Per-user Garmin Connect credentials, AES-256-GCM encrypted with
// GARMIN_ENCRYPTION_KEY. The plaintext never touches the database.
export const garminConnections = pgTable("garmin_connections", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  encryptedData: text("encrypted_data").notNull(), // JSON: {iv, ciphertext, authTag}
  lastSyncedAt: timestamp("last_synced_at"),
  lastActivitiesSyncedAt: timestamp("last_activities_synced_at"),
  connectedAt: timestamp("connected_at").notNull().defaultNow(),
});

// Raw Garmin activities staged for labeling. Strength training types are
// filtered out at sync time and never appear here.
export const garminPendingImports = pgTable(
  "garmin_pending_imports",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    garminActivityId: text("garmin_activity_id").notNull(),
    garminActivityType: text("garmin_activity_type").notNull(),
    garminDataJson: text("garmin_data_json").notNull(),
    labeledAt: timestamp("labeled_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("garmin_pending_imports_user_activity_unique").on(
      table.userId,
      table.garminActivityId,
    ),
  ],
);

// Daily health metrics pulled from Garmin Connect during sync.
export const garminDailyMetrics = pgTable(
  "garmin_daily_metrics",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    restingHrBpm: integer("resting_hr_bpm"),
    hrvScore: integer("hrv_score"),
    hrvBalanceScore: integer("hrv_balance_score"),
    sleepDurationSeconds: integer("sleep_duration_seconds"),
    sleepScoreValue: integer("sleep_score_value"),
    caloriesActive: integer("calories_active"),
    caloriesTotal: integer("calories_total"),
    steps: integer("steps"),
    syncedAt: timestamp("synced_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("garmin_daily_metrics_user_date_unique").on(
      table.userId,
      table.date,
    ),
  ],
);

export type Exercise = typeof exercises.$inferSelect;
export type AppUser = typeof appUsers.$inferSelect;
export type Friendship = typeof friendships.$inferSelect;
export type Routine = typeof routines.$inferSelect;
export type RoutineExercise = typeof routineExercises.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type SessionSet = typeof sessionSets.$inferSelect;
export type NutritionLog = typeof nutritionLogs.$inferSelect;
export type Settings = typeof settings.$inferSelect;
export type BodyweightLog = typeof bodyweightLogs.$inferSelect;
export type ExpenditureLog = typeof expenditureLogs.$inferSelect;
export type TrainingPlanState = typeof trainingPlanState.$inferSelect;
export type TrainingCheckin = typeof trainingCheckins.$inferSelect;
export type SavedFood = typeof savedFoods.$inferSelect;
export type FoodCatalogItem = typeof foodCatalogItems.$inferSelect;
export type FoodCatalogName = typeof foodCatalogNames.$inferSelect;
export type MealTemplate = typeof mealTemplates.$inferSelect;
export type MeasurementLog = typeof measurementLogs.$inferSelect;
export type CoachInsight = typeof coachInsights.$inferSelect;
export type CoachMessage = typeof coachMessages.$inferSelect;
export type CoachMemory = typeof coachMemory.$inferSelect;
export type ActivitySession = typeof activitySessions.$inferSelect;
export type ActivityInterval = typeof activityIntervals.$inferSelect;
export type HyroxSegment = typeof hyroxSegments.$inferSelect;
export type GarminConnection = typeof garminConnections.$inferSelect;
export type GarminPendingImport = typeof garminPendingImports.$inferSelect;
export type GarminDailyMetrics = typeof garminDailyMetrics.$inferSelect;

// Short-lived handshakes for browser sign-in and the legacy token fallbacks.
export const garminAuthSessions = pgTable("garmin_auth_sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => appUsers.id, { onDelete: "cascade" }),
  secret: text("secret").notNull(),
  status: text("status").notNull().default("pending"),
  errorMessage: text("error_message"),
  purpose: text("purpose").notNull().default("unclassified"),
  attemptId: uuid("attempt_id"),
  challengeDigest: text("challenge_digest"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type GarminAuthSession = typeof garminAuthSessions.$inferSelect;

// Durable per-account Garmin rate limits and a fenced sync lease.
export const garminOperationState = pgTable("garmin_operation_state", {
  userId: integer("user_id").primaryKey().references(() => appUsers.id, { onDelete: "cascade" }),
  syncLease: uuid("sync_lease"),
  syncExpiresAt: timestamp("sync_expires_at"),
  authRate: jsonb("auth_rate").$type<Partial<Record<"session" | "start" | "resume" | "sync", { count: number; resetAt: number }>>>().notNull().default({}),
});

export const garminRequestNonces = pgTable("garmin_request_nonces", {
  nonce: uuid("nonce").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
}, (table) => [index("garmin_request_nonces_expires_idx").on(table.expiresAt)]);
