-- Publication timestamps also serve as scheduled release dates. No existing row is removed.
ALTER TABLE pages ADD KEY idx_pages_publication_date (published_at, category);
