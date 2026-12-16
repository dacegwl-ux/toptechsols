-- Internal keyword planning only. Existing content and publication state are unchanged.
ALTER TABLE pages ADD COLUMN IF NOT EXISTS focus_keyword VARCHAR(200) NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS focus_keyword VARCHAR(200) NOT NULL DEFAULT '';
