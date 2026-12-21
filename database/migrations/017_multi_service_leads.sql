-- 017: quote and consultation requests can name several services, stored joined with ", ".
ALTER TABLE quote_requests MODIFY project_type VARCHAR(1000) NOT NULL;
