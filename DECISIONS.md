# Decisions taken without asking

- **Repository.** The plan says the git repository lives in `platform/`. The parent folder already had its own
  repository (`empresa-lab`, public), so it was left alone and the site went into a new one, `empresa-trainer`.
  The course folder was added to the parent's local exclude list so it cannot be committed by accident.
- **Commit identity.** GitHub noreply address, so no personal email is in the history.
- **ROI.** BAII / assets, with the EBITDA version shown beside it.
- **Acid test.** Course version: cash / current liabilities.
- **Answer keys.** “key checked” means the point the question tests is confirmed by the official key of the past test
  named in its source line (checked against the highlighted or bold answer on the rendered page). Questions written
  for the site with no official counterpart show “unverified”.
- **Old current-data questions** (unemployment, CPI, GDP of past years) are not practised; current figures replace them.
- **2025 GDP question.** The two models of the paper give 3.4% and 2.8%; flagged as unverified in the private pack.
- **Private pack.** Official 2nd parcial tests from 2017-18 to 2025-26 and 1st parcial tests from 2019-20 to
  2026-27; the 2013-14 paper is left out (old syllabus). Several are in Spanish, as the originals are.
- **Exam fixtures.** The input figures of past exam exercises stay in `private/fixtures.json`; the fixture tests
  are skipped where that file is absent.
- **Investment exercise.** The official solution rounds the IRR to 21% and gives a payback of “3”, meaning during
  year 3.
- **Elasticity.** Reported positive, as the course does, with the arc (average) version beside it.
- **Current figures.** All four were checked on ine.es and ecb.europa.eu on 26 December 2026. Re-check on 7 January.
