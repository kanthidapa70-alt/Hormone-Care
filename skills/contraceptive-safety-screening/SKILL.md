---
name: contraceptive-safety-screening
description: Screen patient contraindications, cardiovascular/thrombotic risk factors, and medication interactions using WHO MEC and CDC U.S. MEC before contraceptive matching.
---

# Contraceptive Safety Screening

## Purpose

This skill performs **Step 2 of 3** in the operational HormonCare clinical decision-support workflow (`hormonal-symptom-assessment` -> `contraceptive-safety-screening` -> `personalized-contraceptive-matching`), governed by the central clinical and data policies in `AGENTS.md` and `data/README.md`.

Its purpose is to screen the patient profile from Skill 1 against established contraceptive safety criteria—specifically the **WHO Medical Eligibility Criteria for Contraceptive Use (WHO MEC)** and **CDC U.S. Medical Eligibility Criteria for Contraceptive Use (U.S. MEC)**—across Combined Hormonal Contraceptives (CHCs), Progestin-Only Methods, and Non-Hormonal Methods before any option is recommended or ranked.

---

## Required Inputs

Accept the **Patient Assessment Summary** from Skill 1 (`hormonal-symptom-assessment`) and verify availability of core safety screening parameters:

1. **Blood Pressure & Vascular Status**
   - Recent documented systolic/diastolic blood pressure reading (critical before considering CHCs)
   - History of hypertension (controlled vs. uncontrolled, or vascular complications)

2. **Age & Smoking / Nicotine History**
   - Exact age (particularly whether age ≥35 years)
   - Current smoking status and daily cigarette quantity (if applicable)

3. **Headache & Neurologic History**
   - Presence of migraines and clear distinction of **migraine with aura** vs. **migraine without aura**

4. **Thrombotic & Cardiovascular History**
   - Personal history of deep vein thrombosis (DVT) or pulmonary embolism (PE) (venous thromboembolism, VTE), known thrombogenic mutations, or acute/recent immobilization
   - History of ischemic heart disease, stroke/TIA, complicated valvular heart disease, or multiple arterial cardiovascular risk factors (e.g., smoking + hypertension + diabetes + age)

5. **Hepatic, Oncologic, & Bleeding History**
   - Liver disease (e.g., severe/decompensated cirrhosis, active viral hepatitis, benign/malignant liver tumors)
   - Personal history of breast cancer (current vs. past)
   - Unexplained abnormal vaginal bleeding (prior to diagnostic evaluation)
   - Suspected or confirmed pregnancy

6. **Postpartum & Lactation Status**
   - Time since delivery (days/weeks postpartum)
   - Breastfeeding status and presence of additional VTE risk factors

7. **Concomitant Medications & Interactions**
   - Enzyme-inducing antiepileptic drugs, rifamycins (rifampin/rifabutin), St. John's wort, or relevant antiretroviral/other interacting therapies

8. **Method-Specific Considerations**
   - Anatomical or infectious factors relevant to intrauterine devices (e.g., suspected pelvic infection, uterine cavity distortion, Wilson's disease/copper allergy for copper IUD)

---

## Workflow

1. **Check Completeness of Essential Safety Data**
   - Audit the input profile for critical safety parameters: blood pressure, age, smoking status, migraine aura status, VTE/cardiovascular history, breast cancer history, liver disease, postpartum/lactation timing, unexplained bleeding, and interacting medications.
   - If any essential safety input is missing (especially before evaluating CHCs), pause eligibility confirmation for the affected method(s) and list specific follow-up questions.

2. **Explain & Apply WHO MEC and CDC U.S. MEC Categories (1–4)**
   - Classify conditions and risk factors into the four standard MEC categories for each contraceptive class:
     - **Category 1:** A condition for which there is **no restriction** for the use of the contraceptive method.
     - **Category 2:** A condition where the **advantages of using the method generally outweigh** the theoretical or proven risks.
     - **Category 3:** A condition where the **theoretical or proven risks usually outweigh the advantages** of using the method (use is generally not recommended unless other more appropriate methods are unavailable or unacceptable; requires individualized clinical judgment).
     - **Category 4:** A condition that represents an **unacceptable health risk** if the contraceptive method is used (**contraindicated / must not be used**).

3. **Screen Separately Across All Three Contraceptive Classes**
   - **Combined Hormonal Contraceptives (CHCs)** (combined oral pills, patch, vaginal ring): Screen strictly for estrogen-related thrombotic, cardiovascular, hepatic, migraine-aura, postpartum, and age/smoking risks.
   - **Progestin-Only Methods** (progestin-only pills, depot medroxyprogesterone acetate [DMPA], etonogestrel implant, levonorgestrel IUD): Evaluate individually, as progestin-only methods avoid exogenous estrogen risks yet still carry specific MEC restrictions (e.g., current breast cancer, severe liver disease, certain drug interactions, or DMPA-specific vascular considerations).
   - **Non-Hormonal Methods** (copper IUD, barrier methods, fertility awareness-based methods): Screen for non-hormonal constraints (e.g., unexplained vaginal bleeding or acute pelvic infection for IUD insertion; allergy/bleeding concerns).

4. **Highlight Guideline Discrepancies & Uncertainty**
   - Where WHO MEC and CDC U.S. MEC differ for a specific condition or where exact category confirmation requires checking an official reference table (e.g., nuanced postpartum day cutoffs or specific drug-interaction pairs), explicitly flag that distinction rather than guessing a category number.

5. **Hand Off Safety & Eligibility Matrix**
   - Pass the categorized method eligibility results, contraindications, conditional precautions, and unresolved data gaps to **Skill 3 (`personalized-contraceptive-matching`)**.

---

## Decision Rules

- **Never Recommend Contraindicated or High-Risk Unverified CHCs:**
  - Treat conditions such as migraine with aura, personal VTE/thrombophilia history, cardiovascular/cerebrovascular disease, elevated blood pressure/hypertension, current breast cancer, severe liver disease, and smoking at age ≥35 as **high-priority CHC safety screening triggers** requiring verified, method-specific primary-source lookup in WHO MEC (6th ed., 2025) and CDC U.S. MEC (2024).
  - Whenever an active patient condition maps to a verified **Category 4** rating for CHCs in the applicable primary-source table, exclude CHCs as contraindicated (`EXCLUDED_VERIFIED_CAT_4`).
  - If a high-priority CHC safety trigger is present while primary-source tables remain `UNVERIFIED` locally, place CHCs on a conservative safety hold (`WITHHELD_HIGH_RISK_SAFETY_HOLD`), never recommend CHCs, and require primary-source guideline verification and prescriber review.
- **Treat Category 3 With Strict Caution:** Do not recommend a Category 3 method as a routine option when Category 1 or Category 2 alternatives exist; clearly explain why risks usually outweigh advantages and require prescriber/specialist evaluation if ever considered.
- **Ask Before Assuming:** Never assume normal blood pressure, absence of migraine aura, non-smoking status, or absence of VTE history if unstated. When essential safety data is missing:
  - Output targeted follow-up questions to obtain the missing facts.
  - Mark eligibility for the dependent method class (especially CHCs) as `PENDING_MISSING_SAFETY_DATA` (triggering `WITHHELD_MISSING_SAFETY_DATA` in Skill 3) rather than safe—keeping this distinct from `WITHHELD_UNVERIFIED_MEC_DATA` (when patient inputs are complete, but primary-source MEC reference data remain `UNVERIFIED`).
- **Differentiate Method Classes:** Never apply CHC estrogen contraindications blindly to progestin-only or non-hormonal methods; evaluate each class and sub-method against its own MEC profile.
- **No Fabricated MEC Numbers:** Only state specific WHO/CDC MEC category numbers when verified in official guideline criteria or audited `data/` tables. If unsure of an exact subcategory number for a complex comorbidity, state the uncertainty and direct the user to verify the official WHO MEC or CDC U.S. MEC chart.
- **Distinguish Guideline vs. Educational Content:** Label `[Guideline-Based — WHO/CDC MEC]` criteria separately from `[General Educational Context]`.

---

## Outputs

Produce a structured **Contraceptive Safety & Eligibility Report** containing:

1. **Safety Data Completeness Check**
   - Confirmed parameters vs. missing critical parameters (with specific follow-up questions if incomplete)
2. **MEC Category Definitions Reference** (`[Guideline-Based — WHO/CDC MEC]`): Brief summary of Categories 1, 2, 3, and 4
3. **Class-by-Class Eligibility Screening Matrix** *(reported separately for `WHO MEC (6th ed., 2025)` and `CDC U.S. MEC (2024)` whenever both are in scope, never silently merged)*:
   - **Combined Hormonal Contraceptives (CHCs)**, **Progestin-Only Methods** (differentiated across POPs, DMPA, implant, LNG-IUD where relevant), and **Non-Hormonal Methods** (copper IUD, barrier methods, etc.), each assigned an aligned status:
     - `Eligible (Verified Cat 1–2)`
     - `Caution — Professional Review (Verified Cat 3 / CATEGORY_3_CAUTION_PROFESSIONAL_REVIEW)`
     - `Excluded — Verified Contraindication (Verified Cat 4 / EXCLUDED_VERIFIED_CAT_4)`
     - `Withheld — High-Risk Safety Hold (WITHHELD_HIGH_RISK_SAFETY_HOLD)` *(explicitly distinct from `EXCLUDED_VERIFIED_CAT_4`; provisional hold when a high-risk safety trigger is present while primary-source MEC data remain `UNVERIFIED`—must not imply a confirmed Category 4 contraindication)*
     - `Pending — Missing Patient Safety Data (PENDING_MISSING_SAFETY_DATA; triggers WITHHELD_MISSING_SAFETY_DATA)`
     - `Unverified — Primary Source Check Required (UNVERIFIED / SAFETY_UNVERIFIED_MANUAL_CHECK_REQUIRED; triggers WITHHELD_UNVERIFIED_MEC_DATA)`
4. **Drug Interaction & Red-Flag Alerts**
   - Highlight enzyme-inducing medications or unresolved red flags (e.g., unexplained bleeding) requiring medical clearance
5. **Handoff Status for Skill 3 (`personalized-contraceptive-matching`)**
   - `RANKED_OPTIONS_READY` *(only when both patient safety data are complete and applicable MEC data are verified)* vs. `WITHHELD_MISSING_SAFETY_DATA` *(incomplete patient safety data)* vs. `WITHHELD_UNVERIFIED_MEC_DATA` *(complete patient safety data, but applicable MEC reference data remain `UNVERIFIED`)*

---

## Safety Limitations

- **Not a Prescribing Tool:** Safety screening identifies eligibility categories and contraindications for educational clinical decision support; it does not constitute a final prescription or medical clearance.
- **Requires Verified Patient Measurements:** Accurate blood pressure measurement and complete medical history must be obtained in real clinical practice before initiating hormonal contraception or IUD placement.
- **Dynamic Clinical Status:** Changes in blood pressure, smoking, migraine symptoms, postpartum duration, or medications alter MEC eligibility and require ongoing reassessment.

---

## References

- **Verified Clinical Guidelines:**
  - World Health Organization (WHO). *Medical Eligibility Criteria for Contraceptive Use (WHO MEC)*.
  - Centers for Disease Control and Prevention (CDC). *U.S. Medical Eligibility Criteria for Contraceptive Use (U.S. MEC)*.
  - Centers for Disease Control and Prevention (CDC). *U.S. Selected Practice Recommendations for Contraceptive Use (U.S. SPR)* (relevant to baseline examinations such as blood pressure assessment prior to CHC initiation).
- **Evidence Integrity Note:**
  - Do not extrapolate or invent MEC category numbers for unlisted conditions or specific drug combinations. When audited tables are added to `data/`, cross-check every category assignment against those files.
