-- 002: media library. Files live on persistent disk (UPLOAD_DIR); rows hold metadata only.
CREATE TABLE media_assets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  storage_key VARCHAR(512) NOT NULL,
  original_filename VARCHAR(255) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL DEFAULT '',
  mime_type VARCHAR(100) NOT NULL,
  source_mime_type VARCHAR(100) NOT NULL DEFAULT '',
  alt_text VARCHAR(500) NOT NULL DEFAULT '',
  width_px INT UNSIGNED NOT NULL,
  height_px INT UNSIGNED NOT NULL,
  bytes_size BIGINT UNSIGNED NOT NULL,
  checksum_sha256 CHAR(64) NOT NULL DEFAULT '',
  version INT UNSIGNED NOT NULL DEFAULT 1,
  uploaded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  UNIQUE KEY uq_media_storage_key (storage_key),
  KEY idx_media_deleted_created (deleted_at, created_at),
  CONSTRAINT fk_media_uploader FOREIGN KEY (uploaded_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE media_variants (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  asset_id BIGINT UNSIGNED NOT NULL,
  purpose ENUM('responsive','thumb') NOT NULL DEFAULT 'responsive',
  format ENUM('webp','avif') NOT NULL,
  width_px INT UNSIGNED NOT NULL,
  height_px INT UNSIGNED NOT NULL,
  bytes_size BIGINT UNSIGNED NOT NULL,
  storage_key VARCHAR(512) NOT NULL,
  UNIQUE KEY uq_media_variants_key (storage_key),
  KEY idx_media_variants_asset (asset_id),
  CONSTRAINT fk_media_variants_asset FOREIGN KEY (asset_id) REFERENCES media_assets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
