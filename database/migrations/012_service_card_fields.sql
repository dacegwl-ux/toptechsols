-- Additive fields; no existing content or publication status is changed.
ALTER TABLE services
  ADD COLUMN price_min DECIMAL(12,2) NULL,
  ADD COLUMN price_max DECIMAL(12,2) NULL,
  ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'USD',
  ADD COLUMN price_unit ENUM('project','month','hour') NOT NULL DEFAULT 'project',
  ADD COLUMN show_price TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN focus_keyword VARCHAR(200) NOT NULL DEFAULT '',
  ADD COLUMN secondary_keywords TEXT NULL,
  ADD COLUMN faq_items LONGTEXT NULL;
