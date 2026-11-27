-- Skema Database Menfess untuk MySQL / MariaDB

CREATE DATABASE IF NOT EXISTS `menfess_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `menfess_db`;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` VARCHAR(36) NOT NULL,
  `sender_name` VARCHAR(255) NOT NULL,
  `sender_contact` VARCHAR(255) NULL,
  `subject` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_is_read` (`is_read`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
