# Remove redundant homepage preview

The homepage's `custom-systems-preview` starter link grid was created by `2026-12-managed-redesign-and-blog-schedule-v1`. It is separate from the CMS service catalogue and links to `/custom-solutions`.

The new one-time upgrade `2026-12-hide-redundant-custom-systems-preview-v1` hides only the exact, unchanged starter section when a visible services/solutions grid is present. It applies to the home draft and published revision through the existing revision-preserving upgrade helper. No service, route, image, or other section is deleted. Customized sections are retained. The admin can re-enable the section after the upgrade; the one-time ledger prevents subsequent forced hiding.

Changed files: `server/src/cli/upgrades.js`, `server/src/cli/home-preview-cleanup.js`, `scripts/home-preview-cleanup.test.mjs`, `HOME-PREVIEW-FIX.md`, `HOME-PREVIEW-FIX-TESTS.txt`.

No new database migration or dependencies. Back up the production database, deploy the complete ZIP or the three code/test files over Phase 5, run `npm ci` and `npm run build`, and run `npm run cms:upgrade` against the intended database (normal production startup also runs upgrades). Do not reset or reseed the database.

Manual alternative without deploying: Admin → Pages → Home → section `#custom-systems-preview` → toggle Visible off → Save and Publish. This also works if the section was customized. Verify that Our Services remains present, the redundant section is hidden, `/custom-solutions` remains available if published, and unrelated content is unchanged.

55 dependency-free tests passed, including 3 new tests; syntax checks passed for the changed backend modules. Full application build, browser and live MariaDB execution not performed.
