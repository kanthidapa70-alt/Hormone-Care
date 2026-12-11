# Tool Specification: WHO-CDC-MEC Database (`who-cdc-mec-database`)

## Purpose

The **WHO-CDC-MEC Database** specifies the operational eligibility lookup interface for **Skill 2 (`contraceptive-safety-screening`)** and feeds verified safety constraints into **Skill 3 (`personalized-contraceptive-matching`)**, implementing the central governance policies in `AGENTS.md` and `data/README.md`.

Its core responsibility is to check patient conditions, characteristics, and medication interactions against **WHO MEC** and **CDC U.S. MEC** while keeping the two guideline datasets strictly separate and guaranteeing that unverified MEC categories are never invented or guessed.

---

## Inputs

1. `validated_patient_profile` *(from `patient-data-form`)*:
   - Extracted clinical conditions and characteristics (e.g., age, smoking status + quantity, blood pressure category, migraine with/without aura, VTE/thrombophilia, cardiovascular disease, liver disease, breast cancer status, postpartum days + breastfeeding, unexplained bleeding, interacting medications, IUD-specific anatomical/infectious factors).
2. `target_methods` *(optional filter list; defaults to all standard classes)*:
   - **Combined Hormonal Contraceptives (CHCs):** Combined oral contraceptives (COCs), transdermal patch, vaginal ring
   - **Progestin-Only Methods:** Progestin-only pills (POPs), DMPA injectable, etonogestrel implant, levonorgestrel IUD (LNG-IUD)
   - **Non-Hormonal Methods:** Copper IUD (Cu-IUD), barrier methods, fertility awareness-based methods (where represented in the source)
3. `guideline_scope` *(enum: `both` [default] / `who_only` / `cdc_us_only`)*
4. `use_context` *(enum: `initiation` / `continuation` / `both`, for conditions with `I` vs `C` distinctions)*

---

## Processing Logic

1. **Strict Source Separation**
   - Query the **WHO MEC** dataset (`WHO MEC (6th ed., 2025)`) and the **CDC U.S. MEC** dataset (`CDC U.S. MEC (2024)`) as completely separate collections.
   - Never merge, average, or overwrite a WHO MEC record with a CDC U.S. MEC record.

2. **Record Structure & Required Fields**
   Every database record must contain:
   - `condition` *(string: exact guideline condition name and sub-condition/severity qualifier)*
   - `contraceptive_method` *(string + method class: `CHC` / `progestin_only` / `non_hormonal`)*
   - `mec_category` *(enum: `1`, `2`, `3`, `4`, or `UNVERIFIED`; may include `initiation` / `continuation` sub-values when specified by the guideline)*
   - `source_edition` *(enum: `WHO MEC, 6th edition (2025)` | `CDC U.S. MEC (2024)`)*
   - `table_reference` *(string: exact section, table number/title, or condition ID in the primary guideline)*
   - `verification_status` *(enum: `verified` | `unverified`)*
   - `footnotes_and_clarifications` *(string, optional: exact qualifying criteria from the guideline table)*

3. **Verification Gate**
   - Only records with `verification_status == "verified"` and a valid `table_reference` may return a numeric `mec_category` (`1`–`4`).
   - If a condition–method record is absent from the verified table or has `verification_status == "unverified"`, the lookup **must return `UNVERIFIED`** for `mec_category`.

4. **Multi-Condition Aggregation & Guideline Scope Respect (Per Method & Per Guideline)**
   - Respect `guideline_scope`: query only `WHO MEC` when `who_only`, only `CDC U.S. MEC` when `cdc_us_only`, or both independently when `both`.
   - For a patient with multiple conditions, retrieve all matching records separately under each active guideline in scope.
   - Compute the worst-case verified category (`4` > `3` > `2` > `1`) per method **within each active guideline independently**—while preserving `UNVERIFIED` flags if any active patient condition could not be verified for that method.
   - Highlight any **WHO vs. CDC discrepancy** explicitly when both sources are in scope, verified, and assign different categories or scope notes—never silently merge or average them.

5. **CHC Contraindication & High-Risk Safety Guard (Per Active Guideline)**
   - Evaluate CHC screening status **independently for each active guideline** within `guideline_scope` (`WHO MEC` and `CDC U.S. MEC`):
     - If any active verified condition maps to **Category 4** for CHCs in a queried guideline, mark CHCs in **that guideline's summary** as `EXCLUDED_VERIFIED_CAT_4` (without overwriting the other guideline's category if it differs) and block recommendation.
     - If a high-priority CHC safety trigger (e.g., migraine with aura, personal VTE history, severe hypertension) is present while primary-source tables remain `UNVERIFIED`, flag CHCs as `WITHHELD_HIGH_RISK_SAFETY_HOLD` (a provisional safety hold that **does not** imply a confirmed Category 4 contraindication) and block recommendation pending primary-source verification.
     - If essential CHC safety inputs (e.g., blood pressure, migraine aura status, smoking in age ≥35) are marked missing in `patient-data-form`, return `PENDING_MISSING_SAFETY_DATA` (triggering `WITHHELD_MISSING_SAFETY_DATA` downstream) rather than `Category 1` or `2`.

---

## Outputs

A **Separate-Source MEC Eligibility Matrix** structured for Skill 2 (`contraceptive-safety-screening`):

1. `who_mec_results`:
   - Per-method results tagged `WHO MEC, 6th edition (2025)` with `condition`, `contraceptive_method`, `mec_category` (`1`–`4` or `UNVERIFIED`), `table_reference`, `verification_status`, and `footnotes_and_clarifications`.
2. `cdc_us_mec_results`:
   - Per-method results tagged `CDC U.S. MEC (2024)` with the same auditable fields.
3. `guideline_comparison_notes`:
   - Explicit list of any differences between WHO MEC and CDC U.S. MEC for the patient's conditions (or confirmation that verified ratings align). When categories differ, both jurisdiction-specific results remain preserved; a stricter category from one guideline may be noted as an `additional_conservative_caution` only, never replacing the other jurisdiction's result or presented as a universal category.
4. `unverified_lookups`:
   - Explicit list of any `(condition, method, source_edition)` combinations that returned `UNVERIFIED`, requiring manual clinician lookup in the primary guideline (triggers `WITHHELD_UNVERIFIED_MEC_DATA` downstream when applicable to active `guideline_scope`).
5. `eligibility_summary_by_class` *(reported separately as `who_mec_summary_by_class` and `cdc_us_mec_summary_by_class` whenever `guideline_scope == "both"`, or for the single selected guideline otherwise)*:
   - Clear separation across **CHCs**, **Progestin-Only Methods**, and **Non-Hormonal Methods**, using status labels aligned with `tools/contraceptive-comparison-engine.md`:
     - `Eligible (Verified Cat 1–2)`
     - `Caution — Professional Review (Verified Cat 3 / CATEGORY_3_CAUTION_PROFESSIONAL_REVIEW)`
     - `Excluded — Verified Contraindication (Verified Cat 4 / EXCLUDED_VERIFIED_CAT_4)`
     - `Withheld — High-Risk Safety Hold (WITHHELD_HIGH_RISK_SAFETY_HOLD)` *(provisional clinical hold when a high-risk trigger is present while MEC data are `UNVERIFIED`; explicitly distinct from `EXCLUDED_VERIFIED_CAT_4` and does not imply confirmed Category 4)*
     - `Pending — Missing Patient Safety Data (PENDING_MISSING_SAFETY_DATA; triggers WITHHELD_MISSING_SAFETY_DATA downstream)`
     - `Unverified — Primary Source Check Required (UNVERIFIED / SAFETY_UNVERIFIED_MANUAL_CHECK_REQUIRED; triggers WITHHELD_UNVERIFIED_MEC_DATA downstream)`

---

## Error Handling

- **Missing Condition–Method Record:** Never interpolate from a similar condition or fallback to an older guideline edition (e.g., 2015 WHO or 2016 CDC). Return `mec_category: "UNVERIFIED"` with `verification_status: "unverified"` and log the gap in `unverified_lookups`.
- **Unverified Record Stored Without Citation:** Any record missing `source_edition`, `table_reference`, or `verification_status == "verified"` must be rejected at lookup time and treated as `UNVERIFIED`.
- **Missing Essential Patient Safety Field:** If `patient-data-form` flags `INCOMPLETE_SAFETY_DATA`, withhold final eligibility confirmation for dependent methods and return `PENDING_MISSING_SAFETY_DATA` with the required follow-up questions.
- **Ambiguous Condition Input:** (e.g., "migraine" without aura status, or "hypertension" without BP reading/control status): Do not choose the milder category. Return both possible subcategory boundaries as `REQUIRES_CLARIFICATION` or `PENDING_MISSING_SAFETY_DATA` and request clarification.

---

## Safety Constraints

- **Zero Fabrication of MEC Categories:** The database and query layer must never generate, guess, or infer a Category 1–4 number when verified source data are unavailable.
- **Strict WHO vs. CDC Separation:** Global WHO MEC (6th ed., 2025) and U.S. CDC U.S. MEC (2024) entries must remain independently stored and independently reported.
- **No Override of Category 4:** Verified Category 4 contraindications (especially for CHCs) must always surface as `EXCLUDED_VERIFIED_CAT_4` within the applicable guideline and cannot be downgraded by symptom goals or patient preferences.
- **Multiple Risk Factors Caution:** Note explicitly when patients have multiple cardiovascular or VTE risk factors (e.g., age, smoking, hypertension, diabetes, obesity) where combined risk may elevate the MEC category beyond individual conditions alone.

---

## Data Sources

- **Skill Alignment:** `skills/contraceptive-safety-screening/SKILL.md` (primary consumer) and `skills/personalized-contraceptive-matching/SKILL.md` (downstream consumer).
- **Authoritative Sources (per `data/reference_sources.md`):**
  - World Health Organization (WHO). *Medical eligibility criteria for contraceptive use*, 6th edition (2025) — `https://iris.who.int/` and `https://www.who.int/publications`.
  - Centers for Disease Control and Prevention (CDC). *U.S. Medical Eligibility Criteria for Contraceptive Use, 2024* — `https://www.cdc.gov/contraception/hcp/usmec/` and `https://www.cdc.gov/contraception/hcp/contraceptive-guidance`.
- Governance reference: `data/README.md`.
