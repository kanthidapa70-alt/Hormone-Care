# Tool Specification: Patient Data Form (`patient-data-form`)

## Purpose

The **Patient Data Form** specifies the operational intake schema for **Skill 1 (`hormonal-symptom-assessment`)** and supplies validated baseline and safety inputs to **Skill 2 (`contraceptive-safety-screening`)** and **Skill 3 (`personalized-contraceptive-matching`)**, in accordance with the central policies in `AGENTS.md` and `data/README.md`.

Its goal is to ensure that every pharmacist assessment captures demographics, menstrual history, hormonal-related symptoms, medical and medication history, vital safety parameters, and patient preferences in a consistent structure—while blocking downstream contraceptive ranking whenever essential safety information is missing.

---

## Inputs

Structured intake fields accepted from the pharmacist or clinical case interface:

### 1. Demographics
- `age` *(integer, years)* — **Required (Essential Safety Field)**
- `bmi` *(number or category, optional)*
- `reproductive_timeline` *(string: short-term / long-term / spacing / avoiding pregnancy, optional)*

### 2. Menstrual History
- `cycle_regularity` *(enum: regular / irregular / absent_amenorrhea / unknown)*
- `cycle_length_days` *(range or integer, optional)*
- `bleeding_duration_days` *(integer, optional)*
- `bleeding_volume` *(enum: light / moderate / heavy_menorrhagia / flooding_clots / unknown)*
- `unscheduled_or_abnormal_bleeding` *(boolean or enum: intermenstrual / postcoital / postmenopausal / none / unknown)* — **Required (Essential Safety Field)**
- `dysmenorrhea` *(object: present, severity [mild/moderate/severe], onset/progression)*
- `last_menstrual_period_date` *(date or descriptive timing, optional)*

### 3. Hormonal-Related Symptoms
- `cutaneous_symptoms` *(list/flags: acne [location/severity], oily_skin, hirsutism, female_pattern_hair_thinning)*
- `perimenstrual_symptoms` *(list/flags: premenstrual_mood_changes, irritability, breast_tenderness, bloating, menstrual_headache)*
- `systemic_red_flag_symptoms` *(list/flags: galactorrhea, rapid_virilization, severe_acute_pelvic_pain, anemia_symptoms_dizziness_fatigue, unintentional_weight_change)*

### 4. Medical History
- `vte_or_thrombophilia_history` *(enum: yes / no / unknown; personal DVT/PE, known thrombogenic mutations, recent major immobilization)* — **Required (Essential Safety Field)**
- `cardiovascular_disease_history` *(enum: yes / no / unknown; ischemic heart disease, stroke/TIA, complicated valvular disease, peripartum cardiomyopathy)* — **Required (Essential Safety Field)**
- `hypertension_history` *(enum: none / controlled / uncontrolled / with_vascular_disease / unknown)* — **Required (Essential Safety Field)**
- `liver_disease_history` *(enum: none / mild_chronic / severe_decompensated_cirrhosis / active_viral_hepatitis / liver_tumor / unknown)* — **Required (Essential Safety Field)**
- `breast_cancer_history` *(enum: none / current / past_no_evidence_of_disease / unknown)* — **Required (Essential Safety Field)**
- `other_relevant_conditions` *(list: e.g., diabetes with vascular disease, SLE, chronic kidney disease, sickle cell disease, pelvic infection/PID risk, uterine cavity anomaly, Wilson's disease/copper allergy)*

### 5. Medication History
- `current_medications` *(list of strings: prescription, OTC, herbal/supplements)* — **Required (Essential Safety Field; explicit `none` or list)**
- `suspected_interacting_agents` *(flags/screen for enzyme-inducing antiepileptics, rifamycins, St. John's wort, antiretrovirals, or other documented interacting therapies)*

### 6. Blood Pressure
- `systolic_bp_mmhg` *(integer or `not_measured`)* — **Required (Essential Safety Field for CHCs)**
- `diastolic_bp_mmhg` *(integer or `not_measured`)* — **Required (Essential Safety Field for CHCs)**
- `bp_measurement_context` *(date/recency and setting, if available)*

### 7. Smoking Status
- `smoking_status` *(enum: never / former / current / unknown)* — **Required (Essential Safety Field, critical for age ≥35)**
- `cigarettes_per_day` *(integer or range, required if `smoking_status == current`)*

### 8. Migraine History
- `headache_or_migraine_status` *(enum: none / non_migraine_headache / migraine_without_aura / migraine_with_aura / migraine_aura_unclear / unknown)* — **Required (Essential Safety Field)**

### 9. Pregnancy & Postpartum Status
- `pregnancy_status` *(enum: ruled_out / suspected_or_possible / confirmed / unknown)* — **Required (Essential Safety Field)**
- `postpartum_status` *(enum: not_postpartum / postpartum / postabortion / unknown)* — **Required (Essential Safety Field)**
- `days_or_weeks_postpartum` *(integer, required if `postpartum_status == postpartum`)*
- `breastfeeding_status` *(enum: yes / no / not_applicable / unknown, required if postpartum)*

### 10. Contraceptive Preferences
- `primary_goals` *(list: pregnancy_prevention, cycle_regulation, bleeding_reduction, dysmenorrhea_relief, acne_management, other)*
- `desired_bleeding_profile` *(enum: regular_scheduled / lighter / amenorrhea_acceptable / preserve_natural_cycle / no_preference)*
- `preferred_routes_or_schedule` *(list: daily_oral, patch, ring, injectable, implant, iud, barrier_non_hormonal, no_preference)*
- `privacy_and_adherence_notes` *(string: e.g., difficulty with daily pills, need for discreet method)*
- `prior_contraceptive_experience` *(list: prior methods tried, benefits, adverse effects)*

---

## Processing Logic

1. **Schema Validation & Normalization**
   - Validate field types and enumerated values; preserve `unknown` / `not_measured` explicitly rather than coercing missing values to `no` or `normal`.
2. **Essential Safety Gate Check**
   - Evaluate whether all fields marked **Required (Essential Safety Field)** contain non-`unknown` / non-missing values.
   - Check conditional dependencies:
     - If `smoking_status == current` and `age >= 35`, require `cigarettes_per_day`.
     - If `postpartum_status == postpartum`, require `days_or_weeks_postpartum` and `breastfeeding_status`.
     - If `headache_or_migraine_status == migraine_aura_unclear`, treat aura status as **missing/unresolved** for CHC safety.
     - If `systolic_bp_mmhg` or `diastolic_bp_mmhg` is `not_measured`, flag blood pressure as **missing** for CHC eligibility confirmation.
3. **Red-Flag & Diagnostic Evaluation Screening**
   - Scan `unscheduled_or_abnormal_bleeding`, `pregnancy_status`, `systemic_red_flag_symptoms`, and severe/progressive symptom flags.
   - Generate `medical_evaluation_flags` when symptoms suggest potential underlying pathology or require laboratory/physical workup.
4. **Missing-Data Handling**
   - Partition missing fields into:
     - `missing_essential_safety_fields` (blocks eligibility confirmation for dependent methods and blocks final ranking in `contraceptive-comparison-engine`)
     - `missing_preference_or_symptom_fields` (allows safety screening to proceed, with targeted follow-up questions to refine personalization)
   - Generate prioritized, plain-language follow-up questions for each missing item.
5. **Non-Diagnostic & No-Hormone-Guessing Annotation**
   - Attach an explicit clinical context note stating that recorded symptoms do not measure endogenous estrogen or progesterone concentrations and do not establish a medical diagnosis.

---

## Outputs

A structured **Validated Patient Profile** object compatible with Skill 1 (`hormonal-symptom-assessment`) and Skill 2 (`contraceptive-safety-screening`), containing:

1. `patient_profile`: Normalized structured sections (Demographics, Menstrual History, Symptoms, Medical History, Medication History, Blood Pressure, Smoking, Migraine, Pregnancy/Postpartum, Contraceptive Preferences)
2. `readiness_status` *(intake completeness gate only)*:
   - `READY_FOR_FULL_SCREENING` (all essential safety fields present)
   - `INCOMPLETE_SAFETY_DATA` (one or more essential safety fields missing or unclear)
3. `referral_priority_flagged` *(boolean — independent of `readiness_status`, so red flags and incomplete safety data can co-occur without collision)*: `true` if suspected pregnancy, unexplained abnormal bleeding, or acute red-flag symptoms are present; `false` otherwise
4. `missing_essential_safety_fields`: List of missing required safety fields + targeted follow-up questions
5. `missing_optional_context_fields`: List of helpful non-blocking preference/symptom questions
6. `medical_evaluation_flags`: Structured list of red flags requiring physician/healthcare professional assessment or laboratory testing

---

## Error Handling

- **Missing Essential Safety Fields:** Never substitute defaults (e.g., never assume normal blood pressure or absence of aura). Set `readiness_status = INCOMPLETE_SAFETY_DATA` and return specific follow-up prompts.
- **Conflicting Inputs:** (e.g., `pregnancy_status == confirmed` alongside `bleeding_volume == regular`, or `age < 12` / `age > 60` with routine contraception goals, or `smoking_status == never` with `cigarettes_per_day > 0`): Flag a `DATA_CONFLICT` warning requesting pharmacist clarification before advancing.
- **Invalid Vital Sign Values:** (e.g., non-physiological blood pressure entries such as `systolic <= diastolic` or negative numbers): Reject the measurement, mark blood pressure as `invalid_requires_recheck`, and treat as missing safety data.
- **Unrecognized Medical Terms or Medications:** Preserve raw text in `unparsed_clinical_notes` and flag for pharmacist/prescriber review rather than silently dropping the entry.

---

## Safety Constraints

- **No Hormone-Level Inference:** The form must never compute or output fields estimating "estrogen dominance," "low estrogen," or "low progesterone" from symptoms.
- **No Automated Diagnosis:** Red-flag detection triggers referral alerts only; the tool must never label a patient with PCOS, endometriosis, PMDD, thyroid disease, or bleeding disorders based on intake fields.
- **Safety-First Missing-Data Gate:** Downstream eligibility confirmation for CHCs and ranked recommendations must remain blocked whenever essential safety fields are missing or `invalid_requires_recheck`.
- **Privacy & Scope:** No fabricated patient records may be stored in `data/`; intake structures represent runtime educational/counseling cases only.

---

## Data Sources

- **Skill Alignment:** `skills/hormonal-symptom-assessment/SKILL.md` (primary consumer) and `skills/contraceptive-safety-screening/SKILL.md` (downstream consumer).
- **Guideline Alignment:**
  - World Health Organization (WHO), *Medical eligibility criteria for contraceptive use*, 6th edition (2025) — defines clinical conditions and characteristics required for eligibility screening.
  - Centers for Disease Control and Prevention (CDC), *U.S. Medical Eligibility Criteria for Contraceptive Use, 2024* — defines U.S. eligibility screening criteria and risk thresholds.
  - Centers for Disease Control and Prevention (CDC), *U.S. Selected Practice Recommendations for Contraceptive Use, 2024* — defines pregnancy exclusion criteria and baseline clinical assessment requirements (such as blood pressure measurement prior to CHC initiation).
- Registry reference: `data/reference_sources.md` and `data/README.md`.
