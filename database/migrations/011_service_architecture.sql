-- Additive Phase 1 service hierarchy and contextual relationships.
-- NULL is distinct from an administrator's explicitly empty selection.
ALTER TABLE services
  ADD COLUMN parent_service_id BIGINT UNSIGNED NULL,
  ADD COLUMN related_paths TEXT NULL,
  ADD INDEX idx_services_parent (parent_service_id),
  ADD CONSTRAINT fk_services_parent FOREIGN KEY (parent_service_id) REFERENCES services(id) ON DELETE SET NULL;
