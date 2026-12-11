---
name: personalized-contraceptive-matching
description: Synthesize symptom profiles, patient preferences, and WHO/CDC MEC safety screening into a transparent comparison—and conditional ranked list—of CHC, progestin-only, and non-hormonal options.
---

# Personalized Contraceptive Matching

## Purpose

This skill performs **Step 3 of 3** in the operational HormonCare clinical decision-support workflow (`hormonal-symptom-assessment` -> `contraceptive-safety-screening` -> `personalized-contraceptive-matching`), governed by the central clinical and data policies in `AGENTS.md` and `data/README.md`.

Its purpose is to synthesize the structured symptom/preference profile (Skill 1) and the WHO/CDC MEC safety screening matrix (Skill 2) to compare **Combined Hormonal Contraceptives (CHCs)**, **Progestin-Only Methods**, and **Non-Hormonal Methods**, provide a conditional ranked list only when sufficient clinical and safety data are available, and explain each option's rationale, benefits, risks, limitations, and referral needs.

---

## Required Inputs

1. **Patient Assessment Summary** from Skill 1 (`hormonal-symptom-assessment`)
   - Age, menstrual history, hormonal-related symptoms, medical/medication background, contraceptive goals, and preferences (desired bleeding pattern, route/adherence convenience, reversibility timeline, privacy)
   - Any medical evaluation / lab-testing flags

2. **Contraceptive Safety & Eligibility Report** from Skill 2 (`contraceptive-safety-screening`)
   - Verified eligibility status (Categories 1–4) across CHCs, progestin-only methods, and non-hormonal methods
   - Identified contraindications, precautions, drug interactions, and whether essential safety data are complete or pending

---

## Workflow

1. **Verify Clinical & Safety Sufficiency Before Ranking**
   - Check the handoff status from Skill 1 and Skill 2.
   - Do **not** set `RANKED_OPTIONS_READY` until **both** (a) essential patient safety information is complete (`READY_FOR_FULL_SCREENING`) **and** (b) all applicable MEC reference data within the active `guideline_scope` are verified (`verification_status == "verified"`).
   - If essential patient safety information (e.g., blood pressure, migraine aura status, smoking status in age ≥35, or unexplained bleeding evaluation) is missing, return **`WITHHELD_MISSING_SAFETY_DATA`**, leave `ranked_options` empty, and present only an unranked educational class comparison plus the targeted follow-up questions required before ranking.
   - If patient safety information is complete (`READY_FOR_FULL_SCREENING`), **but** applicable MEC reference data for the active `guideline_scope` are `UNVERIFIED`, the workflow must return **`WITHHELD_UNVERIFIED_MEC_DATA`**, keep `ranked_options` empty, and provide only an unranked educational class comparison plus primary-source verification prompts.

2. **Exclude Contraindicated Options & Flag Precautions**
   - Exclude all **Category 4 (contraindicated)** methods from suggested options.
   - Deprioritize or exclude **Category 3** methods unless safer Category 1/2 methods are unsuitable, clearly explaining the risk-versus-benefit concern and need for physician/specialist oversight.

3. **Compare All Three Method Classes Against Patient Profile**
   - Evaluate eligible options across:
     - **Combined Hormonal Contraceptives (CHCs):** Oral combined pills, transdermal patch, vaginal ring
     - **Progestin-Only Methods:** Progestin-only pills (POPs), injectable (DMPA), subdermal implant, levonorgestrel-releasing IUD (LNG-IUD)
     - **Non-Hormonal Methods:** Copper IUD, barrier methods (condoms, etc.), fertility awareness-based methods (when appropriate and desired)
   - Weigh multiple factors simultaneously: symptom goals (e.g., heavy bleeding, dysmenorrhea, acne/oily skin, cycle predictability), contraceptive effectiveness (typical vs. perfect use), adverse-effect profile, contraindications, drug interactions, convenience/adherence burden, and bleeding preferences.

4. **Provide Educational Pharmacology Context Without Hormone-Level Guessing**
   - Explain `[General Educational Context]` on how exogenous estrogen and progestins act in contraception without claiming that the patient's symptoms reflect high or low endogenous hormone levels:
     - **Role of Estrogen (in CHCs):** Suppresses FSH, helps stabilize the endometrium (improving cycle predictability/breakthrough bleeding control), and increases sex hormone-binding globulin (SHBG), which can reduce free circulating androgens—relevant clinically to androgen-mediated skin symptoms in eligible patients, though it also drives estrogen-associated thrombotic/vascular risks.
     - **Role of Progestins:** Provide primary contraceptive action (suppressing the LH surge/ovulation depending on dose/route, thickening cervical mucus, thinning the endometrium). Different progestins vary in receptor activity (e.g., androgenic, anti-androgenic, glucocorticoid, or mineralocorticoid profiles), which may influence side effects or non-contraceptive symptom response—without implying a baseline "progesterone deficiency."

5. **Generate Conditional Ranked Options & Counseling Matrix**
   - When sufficient clinical and safety data are confirmed, provide a ranked list of **Category 1 and Category 2** options tailored to the patient's clinical profile and goals.
   - For every option presented, explicitly detail:
     - **Clinical Rationale** (fit with symptoms, preferences, convenience, and MEC status)
     - **Benefits** (contraceptive effectiveness and non-contraceptive effects)
     - **Risks & Side Effects** (common adverse effects, MEC considerations, drug interactions)
     - **Limitations & Counseling Points** (adherence requirements, delayed return to fertility if applicable, lack of STI protection—recommending condoms for STI prevention where relevant, follow-up needs)

6. **Determine Referral Recommendations**
   - Include explicit referral guidance whenever red flags (from Skill 1), Category 3/4 clinical complexities (from Skill 2), diagnostic/laboratory evaluation needs, or prescriber/procedural requirements (e.g., prescription issuance, IUD/implant insertion, unexplained bleeding workup) are present.

---

## Decision Rules

- **Conditional Ranking Gate:** Allow `RANKED_OPTIONS_READY` **only** when both essential Skill 1/Skill 2 patient safety information is complete (`READY_FOR_FULL_SCREENING`) and all applicable MEC reference data within the active `guideline_scope` are verified. Preserve `WITHHELD_MISSING_SAFETY_DATA` (with an unranked class overview and follow-up questions) whenever patient safety information is incomplete, and return `WITHHELD_UNVERIFIED_MEC_DATA` (with an unranked class overview and primary-source verification prompts) whenever patient safety information is complete but applicable MEC reference data remain `UNVERIFIED`.
- **Strict Exclusion of Contraindicated & High-Risk Held Methods:** Never rank or suggest a method with an applicable verified Category 4 contraindication (`EXCLUDED_VERIFIED_CAT_4`), and never rank or suggest a method placed on provisional high-risk safety hold (`WITHHELD_HIGH_RISK_SAFETY_HOLD`, e.g., CHCs when migraine with aura or VTE history is present while local `data/` MEC lookups remain `UNVERIFIED`). Always require verified, method-specific primary-source MEC confirmation before clearing any high-risk safety trigger.
- **Mandatory Three-Class Comparison:** Always contrast eligible **CHCs**, **Progestin-Only Methods**, and **Non-Hormonal Methods** so the pharmacist and patient understand trade-offs across hormonal and non-hormonal pathways.
- **Multi-Factor Matching (No Hormone-Level Assumptions):** Base matching on MEC safety, symptom response evidence, effectiveness, bleeding expectations, convenience/adherence, and patient preferences—never on presumed "high/low estrogen or progesterone."
- **No Fabricated Product Claims or Evidence:** Do not invent brand names, exact estrogen/progestin microgram dosages, comparative head-to-head trial percentages, or unverified clinical statistics. When comparing progestin classes or method effectiveness tiers, keep statements accurate to established clinical knowledge and note where specific product labeling or verified `data/` tables should be consulted.
- **No Final Prescription:** Frame outputs strictly as educational clinical decision support for pharmacist counseling and collaborative care—never issue a final prescription or instruct the patient to start a prescription method without authorized clinical evaluation/prescribing.
- **Label Information Clearly:** Separate `[Guideline-Based — WHO/CDC MEC]` safety classifications from `[General Educational Context]` regarding pharmacology, bleeding patterns, and counseling points.

---

## Outputs

Produce a structured **Personalized Contraceptive Decision-Support Summary** containing:

1. **Clinical & Safety Readiness Status**
   - Explicit readiness status (`RANKED_OPTIONS_READY`, `WITHHELD_MISSING_SAFETY_DATA`, or `WITHHELD_UNVERIFIED_MEC_DATA`), confirming either that both patient safety inputs and applicable MEC tables are verified, or why ranking is withheld pending patient follow-up or primary-source MEC verification
2. **Comparison Across Contraceptive Classes** (CHC vs. Progestin-Only vs. Non-Hormonal)
   - Summary of eligibility, hormonal vs. non-hormonal mechanisms, and alignment with the patient's symptoms and preferences
3. **Educational Pharmacology Note** (`[General Educational Context]`)
   - Concise explanation of estrogen and progestin roles in symptom management and safety, explicitly reiterating that symptoms do not measure endogenous hormone levels
4. **Ranked Contraceptive Options** *(only when sufficient clinical & safety information is available)*
   - For each ranked option:
     - **Method & Class** (with WHO/CDC MEC Category status)
     - **Rationale**
     - **Benefits**
     - **Risks & Side Effects**
     - **Limitations & Pharmacist Counseling Points** (adherence, follow-up, STI protection)
5. **Excluded, Caution, & Held Options Summary**
   - Clear separation of methods excluded via `EXCLUDED_VERIFIED_CAT_4`, flagged for caution via `CATEGORY_3_CAUTION_PROFESSIONAL_REVIEW`, or placed on provisional safety hold via `WITHHELD_HIGH_RISK_SAFETY_HOLD` (without implying an unverified result is a confirmed Category 4 contraindication)
6. **Referral & Next-Step Recommendations**
   - Specific indications for physician/prescriber/gynecologist referral (diagnostic workup, lab testing, physical/BP evaluation, prescribing, or LARC placement)

---

## Safety Limitations

- **Educational Decision Support Only:** This skill supports pharmacist counseling and clinical reasoning; it does **not** issue a final contraceptive prescription, diagnose underlying disorders, or replace evaluation by a physician or qualified healthcare professional.
- **Individual Response Variability:** Predicted symptom improvements (e.g., cycle control, dysmenorrhea, or acne response) vary across individuals and require clinical follow-up to assess tolerability and efficacy.
- **STI Protection Gap:** Hormonal methods and IUDs do not protect against sexually transmitted infections (STIs); barrier methods (such as condoms) should be counseled whenever STI protection is needed.

---

## References

- **Verified Clinical Guidelines:**
  - World Health Organization (WHO). *Medical Eligibility Criteria for Contraceptive Use (WHO MEC)*.
  - Centers for Disease Control and Prevention (CDC). *U.S. Medical Eligibility Criteria for Contraceptive Use (U.S. MEC)*.
  - Centers for Disease Control and Prevention (CDC). *U.S. Selected Practice Recommendations for Contraceptive Use (U.S. SPR)*.
- **Evidence Integrity Note:**
  - General pharmacological explanations (estrogen effects on SHBG/endometrial stability, progestin receptor diversity, and non-contraceptive symptom mechanisms) represent established clinical education rather than patient-specific lab measurements. Specific formulations, dosages, and comparative statistics must only be cited once verified in audited project `data/` files or official product labeling.
