-- 019: education and years of experience for each team member (Who Are We page).
ALTER TABLE team_members
  ADD COLUMN education VARCHAR(300) NULL AFTER role,
  ADD COLUMN experience VARCHAR(150) NULL AFTER education;
