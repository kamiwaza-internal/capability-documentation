# Capability Documentation agent instructions

## Before preparing verification results

Read [report submissions](REPORT-SUBMISSIONS.md) and [verification status](VERIFICATION-STATUS.md). Identify the requested publication destination and check the existing download format. Publish only results accepted in Kajiya and exported in the approved PostgreSQL snapshot. If no approved snapshot exists, stop publication and report the gap privately. Keep diagnostic results, failures and raw evidence private. Never publish a pending report, substitute a README entry or create a separate release card format.

## Before opening a repository report PR

1. Create an append-only directory under `reports/` for this version and date. Never submit a Markdown-only report. Link **For agents (ZIP)**, **Markdown**, **Word (DOCX)** and **PDF** from the report README. The repository README links to the report directory.
2. Generate all formats from the same results. Include `README.md`, `AGENTS.md`, `results.json`, `results.md`, `results.docx`, `results.pdf` and `SHA256SUMS` inside `kit.zip`. Keep identical copies beside the ZIP. Use the exact approved snapshot for `results.json`. Preserve its scope and dates. Exclude secrets, private logs and internal runtime details.
3. Render the Word document and inspect every page. Compare the Word, PDF, Markdown and JSON outcomes. Verify all checksums and compare extracted ZIP members byte for byte with the individual files.
4. After committing and before opening the PR, run `python3 site/scripts/check_report_packages.py "$(git merge-base origin/main HEAD)"` and `python3 -B -m unittest discover -s tests -p test_report_packages.py`. Fix any missing or inconsistent files before submission. If the checkout lacks the checker, verify the same requirements manually.
5. After pushing, fetch the downloads at the PR head and verify them. Provide direct links and state which checks are pending. A green site build alone does not prove that the downloads exist.

## Site publication

Use the shared release download component on every release card, including verification-only releases. Keep **For agents** visible beside ZIP and **For people** beside PDF and Markdown. Run the site build and `npm run check:release-corpus` in `site/` to check the rendered labels and links.

Use the approved release publication workflow for catalog changes. Preserve the separate dated supplement format under `site/static/verification-results/`. Check the standard release card, stream and recipe counts and all site downloads against the approved snapshot. If Cloudflare prevents live checks, report that gap. Do not claim publication until the deployed page and downloads have been checked.
