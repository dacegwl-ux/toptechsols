-- 008: optional card / header image for each service.
ALTER TABLE services
  ADD COLUMN image_media_id BIGINT UNSIGNED NULL AFTER icon,
  ADD COLUMN image_alt VARCHAR(300) NOT NULL DEFAULT '' AFTER image_media_id,
  ADD CONSTRAINT fk_services_image FOREIGN KEY (image_media_id) REFERENCES media_assets(id) ON DELETE SET NULL;
