-- NULL preserves the previous eight-card catalogue membership.
ALTER TABLE services ADD COLUMN IF NOT EXISTS show_in_solutions BOOLEAN NULL DEFAULT NULL;
