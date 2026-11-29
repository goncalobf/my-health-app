CREATE TABLE "jiu_jitsu_roll_entries" (
	"id" uuid NOT NULL,
	"user_id" integer NOT NULL,
	"format" text NOT NULL,
	"level" text NOT NULL,
	"notes" text NOT NULL,
	"review" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "jiu_jitsu_roll_entries_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
ALTER TABLE "jiu_jitsu_roll_entries" ADD CONSTRAINT "jiu_jitsu_roll_entries_user_id_app_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jiu_jitsu_roll_entries_history_idx" ON "jiu_jitsu_roll_entries" USING btree ("user_id","created_at","id");