-- 003: CMS pages. The working draft lives on the page row; every publish and
-- rollback writes an immutable revision that the public site reads.
CREATE TABLE pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  title VARCHAR(255) NOT NULL,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  meta_title VARCHAR(255) NOT NULL DEFAULT '',
  meta_description VARCHAR(320) NOT NULL DEFAULT '',
  canonical_url VARCHAR(1024) NOT NULL DEFAULT '',
  og_media_id BIGINT UNSIGNED NULL,
  noindex BOOLEAN NOT NULL DEFAULT FALSE,
  draft_json LONGTEXT NOT NULL CHECK (JSON_VALID(draft_json)),
  draft_dirty BOOLEAN NOT NULL DEFAULT TRUE,
  draft_updated_by BIGINT UNSIGNED NULL,
  draft_updated_at DATETIME NULL,
  published_revision_id BIGINT UNSIGNED NULL,
  published_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pages_slug (slug),
  CONSTRAINT fk_pages_og_media FOREIGN KEY (og_media_id) REFERENCES media_assets(id) ON DELETE SET NULL,
  CONSTRAINT fk_pages_draft_user FOREIGN KEY (draft_updated_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE content_revisions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  page_id BIGINT UNSIGNED NOT NULL,
  kind ENUM('publish','rollback','seed') NOT NULL DEFAULT 'publish',
  title VARCHAR(255) NOT NULL DEFAULT '',
  note VARCHAR(255) NOT NULL DEFAULT '',
  content_json LONGTEXT NOT NULL CHECK (JSON_VALID(content_json)),
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_revisions_page_created (page_id, created_at),
  CONSTRAINT fk_revisions_page FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE,
  CONSTRAINT fk_revisions_user FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE pages
  ADD CONSTRAINT fk_pages_published_revision FOREIGN KEY (published_revision_id) REFERENCES content_revisions(id) ON DELETE SET NULL;
