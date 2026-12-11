# Tool Specification: Contraceptive Comparison Engine (`contraceptive-comparison-engine`)

## Purpose

The **Contraceptive Comparison Engine** specifies the operational multi-factor synthesis logic for **Skill 3 (`personalized-contraceptive-matching`)**, implementing the central clinical and data-governance policies defined in `AGENTS.md` and `data/README.md`.

It integrates the **Validated Patient Profile** (`patient-data-form`), **Separate-Source MEC Eligibility Matrix** (`who-cdc-mec-database`), and **Verified Drug Information** (`drug-information-database`) to compare **Combined Hormonal Contraceptives (CHCs)**, **Progestin-Only Methods**, and **Non-Hormonal Methods**—producing a transparent, conditional ranking only when essential clinical and safety inputs are satisfied.

---

## Inputs

1. `validated_patient_profile` *(from `patient-data-form`)*:
   - `readiness_status`, demographics, symptoms, goals, preferences, and `medical_evaluation_flags`
2. `mec_eligibility_matrix` *(from `who-cdc-mec-database`)*:
   - Separate WHO MEC (6th ed., 2025) and CDC U.S. MEC (2024) category assignments (`1`–`4` or `UNVERIFIED`) across all candidate methods
3. `drug_information_bundle` *(from `drug-information-database`)*:
   - Verified product/class labeling profiles, drug interaction alerts, and clearly separated general pharmacology context

---

## Processing Logic

### 1. Mandatory Readiness & Safety Gate
Before any ranking is computed (`RANKED_OPTIONS_READY`), **both** of the following conditions must be met:
1. **Complete Patient Safety Information:**
   - `validated_patient_profile.readiness_status == "READY_FOR_FULL_SCREENING"` (no unresolved essential safety checks such as missing blood pressure, unclear migraine aura status, unverified smoking status at age ≥35, or uninvestigated unexplained vaginal bleeding).
   - **Global Ranking Gate:** Whenever essential safety fields are missing, **all** comparative method ranking across CHCs, progestin-only methods, and non-hormonal methods is withheld globally (`ranking_status = "WITHHELD_MISSING_SAFETY_DATA"`), so incomplete safety data cannot bias comparison toward or away from CHCs before full screening. Return only an unranked educational overview of the three contraceptive classes plus the exact follow-up questions required before ranking.
2. **Verified Applicable MEC Data in Active Guideline Scope:**
   - Every candidate method evaluated for ranking must have `verification_status == "verified"` across all active patient conditions within the selected `guideline_scope` (`who_only`, `cdc_us_only`, or `both`).
   - If applicable MEC lookups return `UNVERIFIED` for the active `guideline_scope` (e.g., when primary-source `data/` tables are not yet populated), halt ranking with `ranking_status = "WITHHELD_UNVERIFIED_MEC_DATA"` and provide only an unranked educational class comparison with primary-source verification prompts.

### 2. Hard Safety Filtering & Cross-Guideline Handling (WHO MEC vs. CDC U.S. MEC)
- **Respect Selected `guideline_scope` & Preserve Separate Results:** Always preserve and display `WHO MEC (6th ed., 2025)` and `CDC U.S. MEC (2024)` results and eligibility summaries independently according to `guideline_scope` (`both`, `who_only`, or `cdc_us_only`). Never average, silently merge, or replace a jurisdiction-specific result with a rating from another guideline.
- **Cross-Guideline Divergence & Partial `UNVERIFIED` Handling:**
  - If `guideline_scope == "both"` and **either** active guideline returns `UNVERIFIED` for an active condition–method pair, treat that method as `SAFETY_UNVERIFIED_MANUAL_CHECK_REQUIRED` and prevent `RANKED_OPTIONS_READY` (returning `WITHHELD_UNVERIFIED_MEC_DATA`) until the unverified guideline entry is resolved (or the clinician explicitly narrows `guideline_scope` to the verified jurisdiction).
  - If `guideline_scope == "both"` and both guidelines are verified with differing categories (e.g., Category 2 in one and Category 3 in the other, or Category 3 vs. Category 4), display **both** jurisdiction-specific results and separate eligibility summaries side-by-side and explicitly flag the discrepancy. The stricter (higher-risk) category may be shown **as an additional conservative caution only** (e.g., conservatively flagging or holding ranking under `both` scope unless a single jurisdiction is selected); it **must not** replace the applicable jurisdiction-specific result or be presented as a universal MEC category.
- **Verified Category 4 Exclusion (`EXCLUDED_VERIFIED_CAT_4`):** Exclude a method as Category 4 **only** when an applicable verified MEC Category 4 rating in the active `guideline_scope` (or an active verified product label absolute contraindication) supports exclusion. Place it in `excluded_category_4_options` with explicit source and jurisdiction citation (`WHO MEC` and/or `CDC U.S. MEC`).
- **Provisional High-Risk Safety Hold (`WITHHELD_HIGH_RISK_SAFETY_HOLD`):** When a high-priority clinical safety trigger (e.g., migraine with aura or personal VTE history for CHCs) is present while primary-source `data/` MEC lookups remain `UNVERIFIED`, do **not** fabricate or imply a Category 4 rating; instead, place the affected method on `WITHHELD_HIGH_RISK_SAFETY_HOLD` inside `high_risk_safety_hold_options`, block recommendation, and require primary-source WHO/CDC MEC verification and prescriber review.
- **Flag Category 3 Methods:** Any method with a verified **Category 3** rating in an active guideline within `guideline_scope` is **excluded from routine first-line ranking** whenever verified Category 1 or Category 2 alternatives exist. Tag it `CATEGORY_3_CAUTION_PROFESSIONAL_REVIEW` citing the exact guideline(s), explaining why theoretical or proven risks usually outweigh advantages, and noting that only a qualified clinician/specialist could consider it if safer alternatives are unacceptable or unavailable.
- **Handle Remaining `UNVERIFIED` Status:** Any other candidate method with `mec_category == "UNVERIFIED"` for an active patient condition must not be assumed safe (Category 1/2) or excluded as Category 4; mark it `SAFETY_UNVERIFIED_MANUAL_CHECK_REQUIRED` and exclude it from confident ranking.

### 3. Multi-Factor Comparison Criteria
Evaluate all remaining eligible (`Category 1` and `Category 2`) methods across **CHCs**, **Progestin-Only Methods**, and **Non-Hormonal Methods** using seven explicit criteria:
1. **Effectiveness:** Typical-use vs. perfect-use contraceptive reliability tier (e.g., LARC vs. short-acting hormonal vs. user-dependent non-hormonal), grounded in guideline/educational facts without fabricating exact unverified study percentages.
2. **Safety:** WHO MEC and CDC U.S. MEC category status (Cat 1 vs. Cat 2), interaction clearance, and label precautions.
3. **Bleeding Profile:** Expected cycle control, scheduled bleeding, unscheduled spotting/irregularity, heavy bleeding reduction, or potential amenorrhea.
4. **Adverse Effects:** Common hormonal or local side effects (e.g., spotting, mood/breast symptoms, bone/weight considerations if relevant to a specific method class, increased cramping/bleeding with copper IUD).
5. **Convenience:** Dosing frequency, daily adherence burden vs. non-daily/LARC autonomy, clinic procedure requirement (e.g., IUD/implant placement), privacy, and return-to-fertility timing.
6. **Patient Preferences:** Fit with the patient's stated route preference, desired bleeding profile, reversibility timeline, and willingness to use hormonal vs. non-hormonal methods.
7. **Symptom-Related Benefits:** Alignment with reported symptoms (e.g., dysmenorrhea, heavy menstrual bleeding, cycle irregularity, acne/oily skin) based on clinical evidence for method effects—**never** based on presumed endogenous estrogen/progesterone levels.

### 4. Structured Rationale Generation
For every compared option (and every ranked option when ranking is permitted), generate four mandatory explanatory blocks:
- `rationale`: Why this method fits or does not fit the patient's clinical profile, symptoms, preferences, and MEC status.
- `benefits`: Contraceptive effectiveness and relevant non-contraceptive benefits.
- `risks_and_side_effects`: MEC Category 2/3 nuances, drug interaction considerations, and common adverse effects.
- `limitations_and_counseling_points`: Adherence needs, delayed return to fertility (if applicable), follow-up/initiation notes (per CDC U.S. SPR), and explicit note on **lack of STI protection** (counseling on barrier protection where relevant).

### 5. Referral Determination
Evaluate whether referral to a physician, gynecologist, or prescriber is required based on:
- `medical_evaluation_flags` from `patient-data-form` (unexplained bleeding, suspected pregnancy, severe pelvic pain, endocrine/anemia workup needs)
- Presence of Category 3/4 complexities or `UNVERIFIED` MEC checks
- Need for physical assessment (e.g., blood pressure check), diagnostic testing, prescription issuance, or LARC placement/removal

---

## Outputs

A **Comparison & Decision-Support Bundle** consumed by Skill 3 (`personalized-contraceptive-matching`):

1. `ranking_status`:
   - `RANKED_OPTIONS_READY` (both essential patient safety inputs complete AND applicable MEC data verified within active `guideline_scope`)
   - `WITHHELD_MISSING_SAFETY_DATA` (ranking suppressed globally due to incomplete essential safety data; unranked educational comparison + follow-up questions returned)
   - `WITHHELD_UNVERIFIED_MEC_DATA` (patient safety inputs complete, but ranking suppressed because applicable MEC data in active `guideline_scope` are `UNVERIFIED`; unranked educational comparison + primary-source verification prompts returned)
2. `class_comparison_overview`:
   - Side-by-side comparison across **CHCs**, **Progestin-Only Methods**, and **Non-Hormonal Methods**, preserving separate `WHO MEC (6th ed., 2025)` and `CDC U.S. MEC (2024)` eligibility summaries whenever `guideline_scope == "both"` (plus an optional `additional_conservative_caution` note when guidelines differ, without replacing jurisdiction-specific ratings)
3. `ranked_options` *(populated only when `ranking_status == "RANKED_OPTIONS_READY"`; empty `[]` otherwise)*:
   - Ordered list of eligible verified Category 1 / Category 2 options, each with all seven comparison criteria scores/notes plus `rationale`, `benefits`, `risks_and_side_effects`, and `limitations_and_counseling_points`
4. `caution_category_3_options`:
   - Methods flagged `CATEGORY_3_CAUTION_PROFESSIONAL_REVIEW` with explicit risk-vs-benefit explanation
5. `excluded_category_4_options`:
   - Methods excluded via `EXCLUDED_VERIFIED_CAT_4` (verified Category 4 contraindications or verified absolute label contraindications) with source-cited rationale
6. `high_risk_safety_hold_options`:
   - Methods placed on `WITHHELD_HIGH_RISK_SAFETY_HOLD` due to high-risk clinical safety triggers while `data/` MEC lookups remain `UNVERIFIED`, requiring primary-source verification
7. `referral_recommendations`:
   - Structured list of diagnostic, clinical exam, prescribing, or procedural referral triggers

---

## Error Handling

- **Missing Essential Safety Data:** Immediately suppress `ranked_options` (`ranking_status = "WITHHELD_MISSING_SAFETY_DATA"`), explain what critical data are missing (e.g., blood pressure, migraine aura status), and surface the follow-up questions from `patient-data-form`.
- **No Category 1 or 2 Options Available:** If all hormonal options are Category 3/4 or excluded, highlight eligible **Non-Hormonal Methods**, flag Category 3 options strictly for specialist review, and trigger mandatory clinician referral.
- **Unverified MEC or Label Inputs:** Never silently promote an `UNVERIFIED` option into `ranked_options`; set `ranking_status = "WITHHELD_UNVERIFIED_MEC_DATA"` when active `guideline_scope` data are unverified, isolate unverified methods with `SAFETY_UNVERIFIED_MANUAL_CHECK_REQUIRED`, and use `WITHHELD_HIGH_RISK_SAFETY_HOLD` when high-risk clinical safety triggers are present.
- **Contradictory Preferences vs. Safety:** (e.g., patient prefers combined oral pill for acne, but has migraine with aura): Keep CHCs strictly out of `ranked_options` (via `EXCLUDED_VERIFIED_CAT_4` when backed by verified MEC tables, or `WITHHELD_HIGH_RISK_SAFETY_HOLD` when MEC tables are `UNVERIFIED`), clearly explain the vascular safety rationale, and highlight safe progestin-only and non-hormonal alternatives with honest discussion of trade-offs.

---

## Safety Constraints

- **No Ranking Without Safety Clearance:** Ranking is strictly forbidden when essential safety fields are missing.
- **Zero Category 4 Recommendations:** Category 4 contraindicated methods must never appear in `ranked_options`.
- **Mandatory Category 3 Caution Flagging:** Category 3 methods must never be presented as routine unrestricted options.
- **No Hormone-Level Guessing & No Diagnosis:** Comparison rationale must never claim symptoms reflect high/low endogenous hormone levels and must never diagnose underlying conditions.
- **No Prescribing:** Output serves strictly as educational clinical decision support for pharmacist counseling and collaborative care—never a final prescription.
- **Evidence Integrity:** Only cite verified WHO MEC (6th ed., 2025), CDC U.S. MEC (2024), CDC U.S. SPR (2024), or verified product label facts; separate `[Guideline-Based]` facts from `[General Educational Context]`.

---

## Data Sources

- **Skill Alignment:** `skills/personalized-contraceptive-matching/SKILL.md` (primary consumer).
- **Upstream Tool Dependencies:** `tools/patient-data-form.md`, `tools/who-cdc-mec-database.md`, `tools/drug-information-database.md`.
- **Authoritative Guidelines & References (per `data/reference_sources.md`):**
  - World Health Organization (WHO), *Medical eligibility criteria for contraceptive use*, 6th edition (2025)
  - Centers for Disease Control and Prevention (CDC), *U.S. Medical Eligibility Criteria for Contraceptive Use, 2024*
  - Centers for Disease Control and Prevention (CDC), *U.S. Selected Practice Recommendations for Contraceptive Use, 2024*
  - Official approved product labeling (DailyMed, Drugs@FDA, FDALabel)
- Governance reference: `data/README.md`.
