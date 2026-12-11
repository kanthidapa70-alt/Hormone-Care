---
name: hormonal-symptom-assessment
description: Structured intake and clinical context assessment of hormonal-related symptoms, menstrual history, medical history, and contraceptive goals before safety screening and method matching.
---

# Hormonal Symptom Assessment

## Purpose

This skill performs **Step 1 of 3** in the operational HormonCare clinical decision-support workflow (`hormonal-symptom-assessment` -> `contraceptive-safety-screening` -> `personalized-contraceptive-matching`), governed by the central clinical and data policies in `AGENTS.md` and `data/README.md`.

Its purpose is to help pharmacists systematically collect and organize a patient's demographics, menstrual history, hormonal-related symptoms, medical background, and contraceptive preferences into a structured profile, while identifying gaps and red flags that warrant medical evaluation or laboratory testing—without diagnosing conditions or inferring serum hormone levels from symptoms.

---

## Required Inputs

Gather the following categories of information from the pharmacist or patient case before advancing to safety screening:

1. **Demographics & Baseline Safety Characteristics**
   - Age
   - Blood pressure (most recent documented systolic/diastolic reading, or explicitly recorded as `not measured`)
   - Baseline headache and migraine history (explicitly distinguishing non-migraine headaches, migraine without aura, and migraine with aura, or `unknown`)
   - Reproductive status (e.g., nulliparous/parous, postpartum, breastfeeding, pregnancy possibility/last menstrual period)
   - Anthropometric and lifestyle factors (e.g., BMI if available, smoking/nicotine use and frequency if applicable)

2. **Menstrual & Reproductive History**
   - Cycle length, regularity, and predictability
   - Bleeding duration and perceived volume (e.g., light, moderate, heavy bleeding, flooding/clots, intermenstrual bleeding, postcoital bleeding)
   - Menstrual pain (dysmenorrhea onset, severity, impact on daily activities)
   - Recent changes in cycle pattern or amenorrhea

3. **Hormonal-Related Symptoms**
   - **Cutaneous/androgenic-pattern symptoms:** Acne (distribution, severity, onset), oily skin (seborrhea), hirsutism (excess terminal hair in androgen-sensitive areas), female-pattern hair thinning
   - **Perimenstrual symptoms:** Premenstrual mood changes, irritability, breast tenderness, bloating, headache patterns around menstruation
   - **Other systemic symptoms:** Hot flashes, galactorrhea, unintentional weight changes, fatigue

4. **Medical, Medication, and Family History**
   - Known medical conditions, surgeries, and allergies
   - Current prescription, OTC, and herbal/supplement medications (noting potential enzyme inducers)
   - Personal or family history relevant to cardiovascular/thrombotic risk or hormone-sensitive conditions (passed forward to Skill 2 for formal MEC screening)

5. **Contraceptive Goals & Preferences**
   - Primary goals (pregnancy prevention, cycle regulation, bleeding reduction, dysmenorrhea relief, acne management, or non-contraceptive symptom support)
   - Desired bleeding profile (regular scheduled bleeding, lighter bleeding, amenorrhea acceptable, or preserving natural menses)
   - Adherence and administration preferences (daily oral, weekly/monthly, injectable, LARC [IUD/implant], barrier/non-hormonal)
   - Privacy needs, reversibility timeline (short-term vs. long-term), and prior contraceptive experiences (benefits or adverse effects)

---

## Workflow

1. **Conduct Structured Intake**
   - Review all provided patient information and organize it into the five Required Inputs domains above.
   - Identify missing critical history items needed for both clinical context and downstream safety screening (Skill 2).

2. **Characterize Symptoms Without Inferring Hormone Levels**
   - Document symptom pattern, duration, severity, and functional impact.
   - Explicitly frame symptoms as clinical presentations—**not** direct indicators of "high/low estrogen" or "high/low progesterone."
   - Note that overlapping symptoms (e.g., irregular cycles, acne, premenstrual mood symptoms) can arise from multiple physiological or non-endocrine causes and cannot confirm circulating hormone concentrations.

3. **Screen for Red Flags & Need for Medical/Laboratory Evaluation**
   - Check for signs suggesting an underlying condition requiring physician evaluation or laboratory workup prior to or alongside contraceptive counseling:
     - Possibility of current pregnancy (missed menses, pregnancy symptoms, recent unprotected intercourse)
     - Unexplained abnormal uterine bleeding (e.g., persistent intermenstrual, postcoital, or postmenopausal bleeding, or sudden severe menorrhagia with signs of anemia such as dizziness/fatigue)
     - Severe, progressive, or acute pelvic pain / dysmenorrhea unresponsive to standard measures
     - Rapidly progressive or severe hirsutism/virilization, galactorrhea, or prolonged secondary amenorrhea
     - Neurologic red flags (e.g., new or severe headaches with focal neurologic/aura symptoms)
     - Systemic signs suggestive of thyroid, metabolic, or hematologic disorders (e.g., unexplained weight shifts, easy bruising/mucosal bleeding)

4. **Formulate Follow-Up Questions & Hand Off**
   - If key symptom details, menstrual history, or safety-relevant baseline facts are missing, generate targeted, prioritized follow-up questions for the pharmacist to ask the patient.
   - Package the structured intake summary, red-flag status, and follow-up needs as input for **Skill 2 (`contraceptive-safety-screening`)**.

---

## Decision Rules

- **No Hormone-Level Guessing:** Never label a patient as "estrogen-dominant," "estrogen-deficient," or "progesterone-deficient" based on symptom checklists alone. Always state clearly that symptoms alone cannot determine serum estrogen or progesterone levels.
- **No Diagnosis:** Never diagnose conditions such as polycystic ovary syndrome (PCOS), endometriosis, uterine fibroids, coagulopathies, thyroid dysfunction, or premenstrual dysphoric disorder (PMDD). Use descriptive clinical language (e.g., "symptoms consistent with irregular cycles and acne warranting evaluation") rather than diagnostic labels unless already formally diagnosed by a healthcare professional.
- **Trigger Medical/Lab Evaluation Flags:**
  - Flag **medical evaluation / diagnostic workup** whenever red-flag symptoms (unexplained bleeding, suspected pregnancy, severe pelvic pain, rapid virilization, galactorrhea, prolonged amenorrhea, severe anemia symptoms) are present.
  - Note clearly where **laboratory or clinical testing** (e.g., pregnancy test, complete blood count/ferritin for heavy bleeding, targeted endocrine panel ordered by a physician for oligomenorrhea/hirsutism/galactorrhea) may be appropriate, while leaving test ordering and interpretation to a qualified healthcare professional.
- **Incomplete Information Rule:** Do not fabricate or assume absent clinical details (e.g., assume normal cycles or absence of headaches). Explicitly list missing items before handing off to Skill 2.
- **Evidence Distinction Rule:** Clearly separate `[Guideline-Based]` clinical safety triggers (such as ruling out pregnancy or investigating unexplained vaginal bleeding per WHO/CDC MEC principles) from `[General Educational Context]` (symptom-physiology explanations and counseling background).

---

## Outputs

Produce a structured **Patient Assessment Summary** containing:

1. **Structured Patient Profile** (Demographics, Menstrual History, Symptom Profile, Medical/Medication Context, Contraceptive Goals & Preferences)
2. **Symptom Interpretation Note** (`[General Educational Context]`): Brief statement clarifying why reported symptoms do not measure estrogen or progesterone levels and require multi-factor clinical assessment.
3. **Medical Evaluation & Lab-Testing Flags** (If any red flags or diagnostic uncertainties are identified, with rationale for referral to a qualified healthcare professional)
4. **Missing Information & Follow-Up Questions** (Targeted questions needed before safety screening or method ranking can be finalized)
5. **Handoff Status for Skill 2 (`contraceptive-safety-screening`)**: Ready for full MEC screening vs. awaiting essential baseline/safety inputs.

---

## Safety Limitations

- **Educational Decision Support Only:** This skill supports structured pharmacist history-taking and clinical reasoning; it does not establish medical diagnoses.
- **No Contraceptive Selection or Prescription:** Do not select, rank, or prescribe a contraceptive method within this skill. Method eligibility must first pass **Skill 2 (`contraceptive-safety-screening`)**, and comparative matching occurs in **Skill 3 (`personalized-contraceptive-matching`)**.
- **Scope Boundary:** Pharmacists should refer patients for diagnostic evaluation whenever symptoms indicate potential underlying pathology or require physical examination, pelvic imaging, or laboratory testing.

---

## References

- **Verified Clinical Guidelines (High-Level Frameworks):**
  - World Health Organization (WHO). *Medical Eligibility Criteria for Contraceptive Use (WHO MEC)* — framework noting clinical prerequisites such as evaluating unexplained vaginal bleeding and ruling out pregnancy prior to initiating specific methods.
  - Centers for Disease Control and Prevention (CDC). *U.S. Medical Eligibility Criteria for Contraceptive Use (U.S. MEC)* and *U.S. Selected Practice Recommendations for Contraceptive Use (U.S. SPR)* — framework for baseline assessments and medical eligibility before method initiation.
- **Evidence Integrity Note:**
  - Specific diagnostic workup thresholds, laboratory reference ranges, and guideline edition details are not fabricated here. When site-specific or verified reference tables are added under `data/`, link and verify outputs against those audited records.
