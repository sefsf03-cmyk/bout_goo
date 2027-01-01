-- File: rouad ibdae/schema.sql
-- MySQL 8.0+  (utf8mb4, InnoDB) – ready for PDO prepared statements

-- ------------------------------------------------------------
-- USERS
-- ------------------------------------------------------------
CREATE TABLE `users` (
    `id`               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `username`         VARCHAR(50)   NOT NULL UNIQUE,
    `email`            VARCHAR(255)  NOT NULL UNIQUE,
    `password_hash`    CHAR(60)      NOT NULL,               -- bcrypt/argon2 hash
    `full_name`        VARCHAR(150) NULL,
    `role`             ENUM('member','moderator','admin') NOT NULL DEFAULT 'member',
    `points`           INT UNSIGNED  NOT NULL DEFAULT 0,
    `volunteer_hours`  DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    `last_login_at`    DATETIME      NULL,
    `created_at`       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `is_active`        TINYINT(1)    NOT NULL DEFAULT 1,
    `email_verified`   TINYINT(1)    NOT NULL DEFAULT 0,
    `mfa_enabled`      TINYINT(1)    NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- DEVICES (new devices used for login / MFA)
-- ------------------------------------------------------------
CREATE TABLE `devices` (
    `id`                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`           BIGINT UNSIGNED NOT NULL,
    `device_fingerprint` VARCHAR(255) NOT NULL,
    `device_name`       VARCHAR(150) NULL,
    `added_at`          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_used_at`      DATETIME NULL,
    UNIQUE KEY `uq_user_fingerprint` (`user_id`,`device_fingerprint`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- SESSIONS (session verification tokens)
-- ------------------------------------------------------------
CREATE TABLE `sessions` (
    `id`            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`       BIGINT UNSIGNED NOT NULL,
    `token_hash`    CHAR(64) NOT NULL,                -- SHA‑256 hash of the raw token
    `ip_address`    VARBINARY(16) NOT NULL,           -- store IPv4/IPv6 binary
    `user_agent`    VARCHAR(255) NOT NULL,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `expires_at`    DATETIME NOT NULL,
    `device_id`     BIGINT UNSIGNED NULL,
    UNIQUE KEY `uq_token_hash` (`token_hash`),
    INDEX `idx_user_expires` (`user_id`,`expires_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- COMMITTEES
-- ------------------------------------------------------------
CREATE TABLE `committees` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name`        VARCHAR(100) NOT NULL UNIQUE,
    `description` TEXT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- JOIN_REQUESTS
-- ------------------------------------------------------------
CREATE TABLE `join_requests` (
    `id`           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`      BIGINT UNSIGNED NOT NULL,
    `committee_id` BIGINT UNSIGNED NOT NULL,
    `status`       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    `created_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_user_committee` (`user_id`,`committee_id`),
    FOREIGN KEY (`user_id`)      REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`committee_id`) REFERENCES `committees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- EVENTS
-- ------------------------------------------------------------
CREATE TABLE `events` (
    `id`                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `committee_id`      BIGINT UNSIGNED NOT NULL,
    `title`             VARCHAR(150) NOT NULL,
    `description`       TEXT NULL,
    `location`          VARCHAR(255) NULL,
    `start_time`        DATETIME NOT NULL,
    `end_time`          DATETIME NOT NULL,
    `volunteer_hours`   DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    `created_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_committee` (`committee_id`),
    FOREIGN KEY (`committee_id`) REFERENCES `committees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- ATTENDANCE (users attending events)
-- ------------------------------------------------------------
CREATE TABLE `attendance` (
    `id`            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `event_id`      BIGINT UNSIGNED NOT NULL,
    `user_id`       BIGINT UNSIGNED NOT NULL,
    `status`        ENUM('registered','checked_in','checked_out','absent') NOT NULL DEFAULT 'registered',
    `check_in_at`   DATETIME NULL,
    `check_out_at`  DATETIME NULL,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_event_user` (`event_id`,`user_id`),
    INDEX `idx_user` (`user_id`),
    FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`)  REFERENCES `users`(`id`)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- POLLS
-- ------------------------------------------------------------
CREATE TABLE `polls` (
    `id`           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `committee_id` BIGINT UNSIGNED NOT NULL,
    `question`     VARCHAR(255) NOT NULL,
    `description`  TEXT NULL,
    `start_at`     DATETIME NOT NULL,
    `end_at`       DATETIME NOT NULL,
    `created_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_committee` (`committee_id`),
    FOREIGN KEY (`committee_id`) REFERENCES `committees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- POLL_OPTIONS
-- ------------------------------------------------------------
CREATE TABLE `poll_options` (
    `id`        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `poll_id`   BIGINT UNSIGNED NOT NULL,
    `option_text` VARCHAR(200) NOT NULL,
    `position`  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    UNIQUE KEY `uq_poll_option` (`poll_id`,`option_text`),
    INDEX `idx_poll` (`poll_id`),
    FOREIGN KEY (`poll_id`) REFERENCES `polls`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- POLL_VOTES
-- ------------------------------------------------------------
CREATE TABLE `poll_votes` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `poll_id`     BIGINT UNSIGNED NOT NULL,
    `option_id`   BIGINT UNSIGNED NOT NULL,
    `user_id`     BIGINT UNSIGNED NOT NULL,
    `voted_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_user_poll` (`user_id`,`poll_id`),
    INDEX `idx_option` (`option_id`),
    FOREIGN KEY (`poll_id`)   REFERENCES `polls`(`id`)   ON DELETE CASCADE,
    FOREIGN KEY (`option_id`) REFERENCES `poll_options`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`)   REFERENCES `users`(`id`)   ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- BADGES
-- ------------------------------------------------------------
CREATE TABLE `badges` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name`        VARCHAR(100) NOT NULL UNIQUE,
    `description` TEXT NULL,
    `icon_url`    VARCHAR(255) NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- USER_BADGES (many‑to‑many)
-- ------------------------------------------------------------
CREATE TABLE `user_badges` (
    `id`         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`    BIGINT UNSIGNED NOT NULL,
    `badge_id`   BIGINT UNSIGNED NOT NULL,
    `awarded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_user_badge` (`user_id`,`badge_id`),
    INDEX `idx_badge` (`badge_id`),
    FOREIGN KEY (`user_id`)  REFERENCES `users`(`id`)  ON DELETE CASCADE,
    FOREIGN KEY (`badge_id`) REFERENCES `badges`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- SECURITY_LOGS (audit trail)
-- ------------------------------------------------------------
CREATE TABLE `security_logs` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`     BIGINT UNSIGNED NULL,
    `action`      VARCHAR(150) NOT NULL,
    `ip_address`  VARBINARY(16) NOT NULL,
    `user_agent`  VARCHAR(255) NOT NULL,
    `details`     JSON NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_user` (`user_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- LOGIN_ATTEMPTS (rate‑limiting & brute‑force protection)
-- ------------------------------------------------------------
CREATE TABLE `login_attempts` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id`     BIGINT UNSIGNED NULL,
    `email`       VARCHAR(255) NULL,               -- used when user not found
    `ip_address`  VARBINARY(16) NOT NULL,
    `user_agent`  VARCHAR(255) NOT NULL,
    `success`     TINYINT(1) NOT NULL,
    `attempted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_ip_time` (`ip_address`,`attempted_at`),
    INDEX `idx_user_time` (`user_id`,`attempted_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;