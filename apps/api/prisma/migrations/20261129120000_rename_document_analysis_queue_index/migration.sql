-- RenameIndex
ALTER INDEX "documents_analysis_queue_idx" RENAME TO "documents_status_analysisNextAttemptAt_analysisLeaseUntil_idx";
