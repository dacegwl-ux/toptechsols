-- 009: lead types (quote / free audit / free consultation) and article categories for the blog.
ALTER TABLE quote_requests
  ADD COLUMN lead_type VARCHAR(20) NOT NULL DEFAULT 'quote' AFTER id,
  ADD COLUMN website_url VARCHAR(1024) NULL AFTER phone,
  ADD COLUMN extra_json TEXT NULL AFTER project_details,
  ADD KEY idx_quotes_type_created (lead_type, created_at);

ALTER TABLE pages
  ADD COLUMN category VARCHAR(60) NOT NULL DEFAULT '' AFTER title;
