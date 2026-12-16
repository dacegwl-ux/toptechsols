-- 005: quotation requests (private; never exposed through public endpoints).
CREATE TABLE quote_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NULL,
  project_type VARCHAR(100) NOT NULL,
  budget_range VARCHAR(100) NULL,
  expected_launch VARCHAR(100) NULL,
  project_details TEXT NOT NULL,
  status ENUM('new','contacted','in_progress','closed','spam') NOT NULL DEFAULT 'new',
  assigned_to BIGINT UNSIGNED NULL,
  idempotency_key CHAR(64) NULL,
  content_hash CHAR(64) NOT NULL DEFAULT '',
  source_path VARCHAR(190) NOT NULL DEFAULT '',
  ip_hash CHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  UNIQUE KEY uq_quotes_idempotency (idempotency_key),
  KEY idx_quotes_status_created (status, created_at),
  KEY idx_quotes_created (created_at),
  KEY idx_quotes_dedupe (content_hash, created_at),
  KEY idx_quotes_email (email),
  CONSTRAINT fk_quotes_assignee FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quote_notes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quote_id BIGINT UNSIGNED NOT NULL,
  author_id BIGINT UNSIGNED NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_quote_notes_quote (quote_id, created_at),
  CONSTRAINT fk_quote_notes_quote FOREIGN KEY (quote_id) REFERENCES quote_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_quote_notes_author FOREIGN KEY (author_id) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
