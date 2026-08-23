# DailyMed research findings

Retrieved 2026-08-23 from the U.S. National Library of Medicine DailyMed database.

The DailyMed search page for the drug class “General Anesthesia” reported 134 results and exposed label pages for etomidate, desflurane, dexmedetomidine, ketamine, and other products. The results identify DailyMed as the National Library of Medicine source and link individual Structured Product Label pages under `/dailymed/drugInfo.cfm?setid=...`.

Candidate source pages surfaced in the search:

- Etomidate / AMIDATE (Hospira): https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b7ed5bf8-ba75-44dc-8f81-96b4ad5766be
- Dexmedetomidine hydrochloride injection (Hikma): https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=de6f01a2-9f2d-4c68-9c02-06643704acb1
- Dexmedetomidine hydrochloride in 0.9% sodium chloride (Sandoz): https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=809e8f77-390f-4cc8-8c8a-4f67a249c9df
- Desflurane liquid (Sandoz): https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=21ba0e18-3dbc-4feb-a3a4-f6470c00910a

Important implementation note: DailyMed contains multiple manufacturer labels for the same generic drug. The app should store the selected label as a source reference, keep imported records marked `needs-review`, and display a warning to reconcile concentration, preparation, pediatric dosing, and local protocols before clinical use.

## Additional label findings

- DailyMed broad search for “Ketamine Hydrochloride Injection” returned only animal products. A human KETALAR query returned a human label page for KETALAR (ketamine hydrochloride) injection, Par Health USA, LLC: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=14e8f864-8b8a-4e7e-8439-e510d3107063
- DailyMed phenylephrine label captured: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=71b8fb8a-e13a-246f-f7b4-aa912b9ccd54. The label page showed a 2025 revision and perioperative hypotension indication. The ready-to-use product highlighted 80 mcg/mL in 0.9% sodium chloride, with IV bolus 50–250 mcg and infusion 0.5–1.4 mcg/kg/min titrated to effect. It also highlighted severe bradycardia/decreased cardiac output, extravasation injury risk, and interaction concerns with oxytocic drugs. These facts should remain `needs-review` and should not be generalized to other manufacturer concentrations.

- DailyMed search for “NOREPINEPHRINE” returned many human labels and exposed this direct label URL for a Baxter norepinephrine bitartrate injection: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9eb4ebe0-fb2f-4147-b117-0fa19bbd2c1e
- The search results include multiple manufacturer presentations. Because concentrations and salt/base expressions vary, the app should not reuse one preparation string as a universal standard; it should state the exact label/source and keep local protocol reconciliation explicit.

## Data mapping summary

The imported bundle adds five records: etomidate, dexmedetomidine, ketamine, phenylephrine, and norepinephrine. All are explicitly marked `needs-review`, not `verified`, because the repository’s policy reserves clinician verification for a reviewer who checks the primary document and local protocol.

The records use DailyMed label facts conservatively: exact product concentrations are kept label-specific, no universal preparation is implied across manufacturers, and adult dose ranges are accompanied by monitoring and warning fields. DailyMed is the U.S. National Library of Medicine’s public repository of current Structured Product Labels; its label pages also expose revision dates and downloadable official label files.
