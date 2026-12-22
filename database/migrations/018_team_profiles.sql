-- 018: fuller team profiles for the Who Are We page: areas of expertise and responsibilities
-- (one item per line), shown under each person's bio.
ALTER TABLE team_members
  ADD COLUMN expertise TEXT NULL AFTER bio,
  ADD COLUMN responsibilities TEXT NULL AFTER expertise;
