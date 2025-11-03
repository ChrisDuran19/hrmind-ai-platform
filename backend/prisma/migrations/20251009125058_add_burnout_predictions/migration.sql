-- CreateTable
CREATE TABLE `BurnoutPrediction` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `riskLevel` VARCHAR(191) NOT NULL,
    `riskIndex` INTEGER NOT NULL,
    `confidence` DOUBLE NOT NULL,
    `burnoutScore` DOUBLE NOT NULL,
    `probabilities` JSON NOT NULL,
    `recommendations` JSON NOT NULL,
    `inputData` JSON NULL,
    `predictedBy` VARCHAR(191) NULL,
    `predictedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BurnoutPrediction_employeeId_idx`(`employeeId`),
    INDEX `BurnoutPrediction_predictedAt_idx`(`predictedAt`),
    INDEX `BurnoutPrediction_riskIndex_idx`(`riskIndex`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
