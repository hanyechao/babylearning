-- CreateTable
CREATE TABLE "parent_accounts" (
    "id" UUID NOT NULL,
    "phone" VARCHAR(20),
    "phone_enc" VARCHAR(256),
    "phone_hash" VARCHAR(128),
    "wechat_openid" VARCHAR(64),
    "nickname" VARCHAR(40),
    "role" VARCHAR(20) NOT NULL DEFAULT 'parent',
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "member_tier" VARCHAR(20) NOT NULL DEFAULT 'free',
    "agreement_version" VARCHAR(20),
    "last_login_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "parent_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "device_info" VARCHAR(120),
    "expires_at" TIMESTAMPTZ NOT NULL,
    "revoked_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "otp_codes" (
    "id" UUID NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "code_hash" TEXT NOT NULL,
    "scene" VARCHAR(20) NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "attempts" SMALLINT NOT NULL DEFAULT 0,
    "used_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "otp_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_profiles" (
    "id" UUID NOT NULL,
    "parent_id" UUID NOT NULL,
    "nickname" VARCHAR(20) NOT NULL,
    "birth_month" VARCHAR(7) NOT NULL,
    "gender" VARCHAR(10) NOT NULL DEFAULT 'unknown',
    "avatar_code" VARCHAR(30) NOT NULL DEFAULT 'default_01',
    "age_band" VARCHAR(5) NOT NULL,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "child_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parent_settings" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "daily_minutes_limit" SMALLINT NOT NULL DEFAULT 15,
    "enabled_subjects" TEXT[] DEFAULT ARRAY['literacy', 'numeracy', 'english', 'general']::TEXT[],
    "preset" VARCHAR(10) NOT NULL DEFAULT 'std',
    "first_learn_then_play" BOOLEAN NOT NULL DEFAULT true,
    "need_parent_approve" BOOLEAN NOT NULL DEFAULT true,
    "remind_time" VARCHAR(5) NOT NULL DEFAULT '19:00',
    "eye_care_enabled" BOOLEAN NOT NULL DEFAULT true,
    "unlock_mode" VARCHAR(15) NOT NULL DEFAULT 'sequential',
    "weekly_coin_budget" INTEGER,
    "exchange_week_limit" SMALLINT NOT NULL DEFAULT 1,
    "exchange_single_limit" INTEGER NOT NULL DEFAULT 300,
    "version" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "parent_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(20) NOT NULL,
    "icon_code" VARCHAR(30) NOT NULL,
    "color" VARCHAR(9) NOT NULL,
    "layout" VARCHAR(15) NOT NULL DEFAULT 'path',
    "sort" SMALLINT NOT NULL DEFAULT 0,
    "age_bands" TEXT[] DEFAULT ARRAY['l1', 'l2', 'l3']::TEXT[],
    "status" VARCHAR(15) NOT NULL DEFAULT 'published',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stages" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "age_band" VARCHAR(5) NOT NULL,
    "seq" SMALLINT NOT NULL,
    "unlock_rule" JSONB NOT NULL DEFAULT '{}',
    "est_weeks" SMALLINT NOT NULL DEFAULT 2,
    "status" VARCHAR(15) NOT NULL DEFAULT 'published',

    CONSTRAINT "stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_points" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "label" VARCHAR(40) NOT NULL,
    "parent_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" UUID NOT NULL,
    "stage_id" UUID NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "seq" SMALLINT NOT NULL,
    "kp_ids" UUID[],
    "est_minutes" SMALLINT NOT NULL,
    "difficulty" SMALLINT NOT NULL DEFAULT 1,
    "layout" VARCHAR(15) NOT NULL DEFAULT 'path',
    "theme_group" VARCHAR(30),
    "game_level_id" UUID,
    "status" VARCHAR(15) NOT NULL DEFAULT 'published',
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_units" (
    "id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "kp_id" UUID NOT NULL,
    "subject_code" VARCHAR(20) NOT NULL,
    "age_band" VARCHAR(5) NOT NULL,
    "type" VARCHAR(15) NOT NULL,
    "stem" JSONB NOT NULL,
    "options" JSONB,
    "answer" JSONB NOT NULL,
    "explanation" JSONB,
    "assets" JSONB NOT NULL DEFAULT '[]',
    "est_seconds" SMALLINT NOT NULL DEFAULT 12,
    "can_in_game" BOOLEAN NOT NULL DEFAULT true,
    "status" VARCHAR(15) NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "content_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_assets" (
    "id" UUID NOT NULL,
    "kind" VARCHAR(10) NOT NULL,
    "oss_key" TEXT NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "duration_ms" INTEGER,
    "width" SMALLINT,
    "height" SMALLINT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_tasks" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "task_date" DATE NOT NULL,
    "unit_count" SMALLINT NOT NULL,
    "est_minutes" SMALLINT NOT NULL,
    "status" VARCHAR(15) NOT NULL DEFAULT 'pending',
    "gen_reason" JSONB NOT NULL DEFAULT '{}',
    "completed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_task_items" (
    "id" UUID NOT NULL,
    "daily_task_id" UUID NOT NULL,
    "subject_code" VARCHAR(20) NOT NULL,
    "unit_id" UUID NOT NULL,
    "content_ids" UUID[],
    "kind" VARCHAR(10) NOT NULL,
    "coin_reward" SMALLINT NOT NULL,
    "seq" SMALLINT NOT NULL,
    "status" VARCHAR(15) NOT NULL DEFAULT 'pending',
    "replaced_from" UUID,
    "done_at" TIMESTAMPTZ,

    CONSTRAINT "daily_task_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "answer_records" (
    "id" BIGSERIAL NOT NULL,
    "child_id" UUID NOT NULL,
    "content_unit_id" UUID NOT NULL,
    "scene" VARCHAR(15) NOT NULL,
    "ref_id" UUID NOT NULL,
    "attempt" SMALLINT NOT NULL DEFAULT 1,
    "is_correct" BOOLEAN NOT NULL,
    "cost_ms" INTEGER NOT NULL,
    "answered_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "answer_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_knowledge_states" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "kp_id" UUID NOT NULL,
    "mastery" DECIMAL(4,3) NOT NULL DEFAULT 0,
    "state" VARCHAR(15) NOT NULL DEFAULT 'unknown',
    "correct_total" SMALLINT NOT NULL DEFAULT 0,
    "wrong_total" SMALLINT NOT NULL DEFAULT 0,
    "next_review_at" DATE,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "child_knowledge_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wrong_questions" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "content_unit_id" UUID NOT NULL,
    "error_count" SMALLINT NOT NULL DEFAULT 1,
    "status" VARCHAR(15) NOT NULL DEFAULT 'open',
    "next_due_at" DATE NOT NULL,
    "first_wrong_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMPTZ,

    CONSTRAINT "wrong_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_levels" (
    "id" UUID NOT NULL,
    "subject_code" VARCHAR(20) NOT NULL,
    "unit_id" UUID,
    "scene" VARCHAR(10) NOT NULL,
    "age_band" VARCHAR(5) NOT NULL,
    "seq" SMALLINT NOT NULL,
    "mode" VARCHAR(10) NOT NULL DEFAULT 'clear',
    "waves" JSONB NOT NULL,
    "coin_cost" SMALLINT NOT NULL DEFAULT 0,
    "status" VARCHAR(15) NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "game_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_sessions" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "level_id" UUID NOT NULL,
    "mode" VARCHAR(10) NOT NULL,
    "coin_spent" SMALLINT NOT NULL DEFAULT 0,
    "question_count" SMALLINT NOT NULL DEFAULT 0,
    "correct_count" SMALLINT NOT NULL DEFAULT 0,
    "stars" SMALLINT NOT NULL DEFAULT 0,
    "coin_earned" SMALLINT NOT NULL DEFAULT 0,
    "status" VARCHAR(15) NOT NULL DEFAULT 'reserved',
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMPTZ,

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "point_rules" (
    "id" UUID NOT NULL,
    "child_id" UUID,
    "preset" VARCHAR(10) NOT NULL DEFAULT 'std',
    "event" VARCHAR(30) NOT NULL,
    "value" SMALLINT NOT NULL,
    "multiplier" DECIMAL(3,2) NOT NULL DEFAULT 1.0,
    "daily_cap" SMALLINT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "point_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "point_ledgers" (
    "id" BIGSERIAL NOT NULL,
    "child_id" UUID NOT NULL,
    "event_id" TEXT NOT NULL,
    "event" VARCHAR(30) NOT NULL,
    "delta" INTEGER NOT NULL,
    "balance_after" INTEGER NOT NULL,
    "ref_type" VARCHAR(30),
    "ref_id" UUID,
    "note" VARCHAR(120),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "point_ledgers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "badges" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "rule" JSONB NOT NULL,
    "icon_code" VARCHAR(30) NOT NULL,

    CONSTRAINT "badges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_records" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "badge_code" VARCHAR(40) NOT NULL,
    "source" VARCHAR(30) NOT NULL,
    "granted_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mall_items" (
    "id" UUID NOT NULL,
    "type" VARCHAR(15) NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "description" VARCHAR(80) NOT NULL,
    "cover_asset_id" UUID,
    "price" INTEGER NOT NULL,
    "age_bands" TEXT[] DEFAULT ARRAY['l1', 'l2', 'l3']::TEXT[],
    "stock" INTEGER NOT NULL DEFAULT -1,
    "per_child_limit" SMALLINT NOT NULL DEFAULT 1,
    "need_approve" BOOLEAN NOT NULL DEFAULT false,
    "week_slot" SMALLINT,
    "status" VARCHAR(15) NOT NULL DEFAULT 'draft',
    "deleted_at" TIMESTAMPTZ,
    "version" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mall_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchange_orders" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "item_name" VARCHAR(30) NOT NULL,
    "item_type" VARCHAR(15) NOT NULL,
    "price" INTEGER NOT NULL,
    "order_type" VARCHAR(15) NOT NULL,
    "status" VARCHAR(15) NOT NULL DEFAULT 'pending',
    "parent_action_at" TIMESTAMPTZ,
    "fulfilled_at" TIMESTAMPTZ,
    "child_confirmed_at" TIMESTAMPTZ,
    "debit_ledger_id" BIGINT,
    "refund_ledger_id" BIGINT,
    "reject_reason" VARCHAR(80),
    "request_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exchange_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "actor_id" UUID NOT NULL,
    "actor_role" VARCHAR(20) NOT NULL,
    "action" VARCHAR(60) NOT NULL,
    "target_type" VARCHAR(40),
    "target_id" VARCHAR(64),
    "before_data" JSONB,
    "after_data" JSONB,
    "ip" INET,
    "user_agent" VARCHAR(140),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feature_flags" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "rollout" SMALLINT NOT NULL DEFAULT 0,
    "rules" JSONB NOT NULL DEFAULT '{}',
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weekly_reports" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "week_start" DATE NOT NULL,
    "payload" JSONB NOT NULL,
    "parent_note" VARCHAR(100),
    "generated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "weekly_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parent_accounts_phone_key" ON "parent_accounts"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "parent_accounts_phone_hash_key" ON "parent_accounts"("phone_hash");

-- CreateIndex
CREATE UNIQUE INDEX "parent_accounts_wechat_openid_key" ON "parent_accounts"("wechat_openid");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "otp_codes_phone_scene_idx" ON "otp_codes"("phone", "scene");

-- CreateIndex
CREATE INDEX "child_profiles_parent_id_idx" ON "child_profiles"("parent_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_profiles_parent_id_nickname_birth_month_key" ON "child_profiles"("parent_id", "nickname", "birth_month");

-- CreateIndex
CREATE UNIQUE INDEX "parent_settings_child_id_key" ON "parent_settings"("child_id");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_code_key" ON "subjects"("code");

-- CreateIndex
CREATE UNIQUE INDEX "stages_subject_id_age_band_seq_key" ON "stages"("subject_id", "age_band", "seq");

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_points_subject_id_code_key" ON "knowledge_points"("subject_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "units_stage_id_seq_key" ON "units"("stage_id", "seq");

-- CreateIndex
CREATE INDEX "content_units_unit_id_status_idx" ON "content_units"("unit_id", "status");

-- CreateIndex
CREATE INDEX "content_units_subject_code_age_band_status_idx" ON "content_units"("subject_code", "age_band", "status");

-- CreateIndex
CREATE INDEX "content_units_kp_id_idx" ON "content_units"("kp_id");

-- CreateIndex
CREATE UNIQUE INDEX "content_assets_oss_key_key" ON "content_assets"("oss_key");

-- CreateIndex
CREATE INDEX "daily_tasks_child_id_task_date_idx" ON "daily_tasks"("child_id", "task_date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_tasks_child_id_task_date_key" ON "daily_tasks"("child_id", "task_date");

-- CreateIndex
CREATE INDEX "daily_task_items_daily_task_id_seq_idx" ON "daily_task_items"("daily_task_id", "seq");

-- CreateIndex
CREATE UNIQUE INDEX "daily_task_items_daily_task_id_seq_key" ON "daily_task_items"("daily_task_id", "seq");

-- CreateIndex
CREATE INDEX "answer_records_child_id_answered_at_idx" ON "answer_records"("child_id", "answered_at");

-- CreateIndex
CREATE INDEX "answer_records_scene_ref_id_idx" ON "answer_records"("scene", "ref_id");

-- CreateIndex
CREATE UNIQUE INDEX "answer_records_child_id_content_unit_id_scene_ref_id_attemp_key" ON "answer_records"("child_id", "content_unit_id", "scene", "ref_id", "attempt");

-- CreateIndex
CREATE INDEX "child_knowledge_states_child_id_state_idx" ON "child_knowledge_states"("child_id", "state");

-- CreateIndex
CREATE UNIQUE INDEX "child_knowledge_states_child_id_kp_id_key" ON "child_knowledge_states"("child_id", "kp_id");

-- CreateIndex
CREATE INDEX "wrong_questions_child_id_status_next_due_at_idx" ON "wrong_questions"("child_id", "status", "next_due_at");

-- CreateIndex
CREATE UNIQUE INDEX "wrong_questions_child_id_content_unit_id_key" ON "wrong_questions"("child_id", "content_unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "game_levels_scene_age_band_mode_seq_key" ON "game_levels"("scene", "age_band", "mode", "seq");

-- CreateIndex
CREATE INDEX "game_sessions_child_id_started_at_idx" ON "game_sessions"("child_id", "started_at");

-- CreateIndex
CREATE UNIQUE INDEX "point_rules_child_id_event_key" ON "point_rules"("child_id", "event");

-- CreateIndex
CREATE UNIQUE INDEX "point_ledgers_event_id_key" ON "point_ledgers"("event_id");

-- CreateIndex
CREATE INDEX "point_ledgers_child_id_created_at_idx" ON "point_ledgers"("child_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "badges_code_key" ON "badges"("code");

-- CreateIndex
CREATE UNIQUE INDEX "reward_records_child_id_badge_code_key" ON "reward_records"("child_id", "badge_code");

-- CreateIndex
CREATE INDEX "mall_items_status_week_slot_type_idx" ON "mall_items"("status", "week_slot", "type");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_orders_request_id_key" ON "exchange_orders"("request_id");

-- CreateIndex
CREATE INDEX "exchange_orders_child_id_status_created_at_idx" ON "exchange_orders"("child_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "exchange_orders_status_created_at_idx" ON "exchange_orders"("status", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "feature_flags_code_key" ON "feature_flags"("code");

-- CreateIndex
CREATE UNIQUE INDEX "weekly_reports_child_id_week_start_key" ON "weekly_reports"("child_id", "week_start");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "parent_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_profiles" ADD CONSTRAINT "child_profiles_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parent_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parent_settings" ADD CONSTRAINT "parent_settings_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stages" ADD CONSTRAINT "stages_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_points" ADD CONSTRAINT "knowledge_points_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_points" ADD CONSTRAINT "knowledge_points_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "knowledge_points"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "units" ADD CONSTRAINT "units_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "stages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_units" ADD CONSTRAINT "content_units_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_units" ADD CONSTRAINT "content_units_kp_id_fkey" FOREIGN KEY ("kp_id") REFERENCES "knowledge_points"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_tasks" ADD CONSTRAINT "daily_tasks_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_task_items" ADD CONSTRAINT "daily_task_items_daily_task_id_fkey" FOREIGN KEY ("daily_task_id") REFERENCES "daily_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_task_items" ADD CONSTRAINT "daily_task_items_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answer_records" ADD CONSTRAINT "answer_records_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answer_records" ADD CONSTRAINT "answer_records_content_unit_id_fkey" FOREIGN KEY ("content_unit_id") REFERENCES "content_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_knowledge_states" ADD CONSTRAINT "child_knowledge_states_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_knowledge_states" ADD CONSTRAINT "child_knowledge_states_kp_id_fkey" FOREIGN KEY ("kp_id") REFERENCES "knowledge_points"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wrong_questions" ADD CONSTRAINT "wrong_questions_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wrong_questions" ADD CONSTRAINT "wrong_questions_content_unit_id_fkey" FOREIGN KEY ("content_unit_id") REFERENCES "content_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "point_rules" ADD CONSTRAINT "point_rules_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "point_ledgers" ADD CONSTRAINT "point_ledgers_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_records" ADD CONSTRAINT "reward_records_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_records" ADD CONSTRAINT "reward_records_badge_code_fkey" FOREIGN KEY ("badge_code") REFERENCES "badges"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exchange_orders" ADD CONSTRAINT "exchange_orders_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exchange_orders" ADD CONSTRAINT "exchange_orders_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "mall_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_reports" ADD CONSTRAINT "weekly_reports_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "child_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
