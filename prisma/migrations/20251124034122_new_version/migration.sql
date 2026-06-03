-- CreateEnum
CREATE TYPE "GameSessionStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'REVIEW_4', 'REVIEW_8', 'FINISHED', 'RESULTS', 'RAFFLE');

-- CreateTable
CREATE TABLE "game_session" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sessionDate" TIMESTAMP(3) NOT NULL,
    "status" "GameSessionStatus" NOT NULL DEFAULT 'WAITING',
    "currentQuestionIndex" INTEGER NOT NULL DEFAULT -1,
    "totalQuestions" INTEGER NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,

    CONSTRAINT "game_session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "official_answer" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" INTEGER NOT NULL,
    "selectedAnswer" INTEGER NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeSpent" INTEGER NOT NULL,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "official_answer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_activation" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "questionId" INTEGER NOT NULL,
    "activatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deactivatedAt" TIMESTAMP(3),
    "duration" INTEGER NOT NULL DEFAULT 60,

    CONSTRAINT "question_activation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "game_session_status_idx" ON "game_session"("status");

-- CreateIndex
CREATE INDEX "official_answer_sessionId_idx" ON "official_answer"("sessionId");

-- CreateIndex
CREATE INDEX "official_answer_userId_idx" ON "official_answer"("userId");

-- CreateIndex
CREATE INDEX "official_answer_questionId_idx" ON "official_answer"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "official_answer_sessionId_userId_questionId_key" ON "official_answer"("sessionId", "userId", "questionId");

-- CreateIndex
CREATE INDEX "question_activation_sessionId_idx" ON "question_activation"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "question_activation_sessionId_questionId_key" ON "question_activation"("sessionId", "questionId");

-- AddForeignKey
ALTER TABLE "official_answer" ADD CONSTRAINT "official_answer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "game_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "official_answer" ADD CONSTRAINT "official_answer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_activation" ADD CONSTRAINT "question_activation_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "game_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
