-- CreateTable
CREATE TABLE "public"."cards" (
    "id" SERIAL NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "card_number" VARCHAR(20),
    "card_type" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "issue_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiry_date" TIMESTAMP(3),
    "cvv" VARCHAR(4),
    "card_holder_name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cards_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cards_card_number_key" ON "public"."cards"("card_number");

-- CreateIndex
CREATE INDEX "idx_cards_customer_id" ON "public"."cards"("customer_id");

-- CreateIndex
CREATE INDEX "idx_cards_status" ON "public"."cards"("status");

-- CreateIndex
CREATE INDEX "idx_cards_issue_date" ON "public"."cards"("issue_date");
