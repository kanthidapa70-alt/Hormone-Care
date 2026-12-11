# HormonCare – Personalized Contraceptive Selection Agent

> [!NOTE]
> **Educational & Clinical Decision-Support Notice:** HormonCare is an educational clinical decision-support tool designed to assist pharmacists in structured contraceptive assessment. It does **not** diagnose diseases, prescribe medications, or replace individualized clinical judgment and evaluation by a qualified healthcare professional.

## Overview

HormonCare helps pharmacists evaluate contraceptive options for women presenting with diverse hormonal-related symptoms, medical histories, and personal preferences. Rather than relying on oversimplified assumptions about presumed estrogen or progesterone levels, the agent applies structured safety screening and evidence-based matching grounded in established clinical guidelines.

## Core Principles & Clinical Guardrails

1. **Holistic Assessment Beyond Hormone Assumptions:** Never select or recommend contraceptives based solely on presumed estrogen or progesterone levels.
2. **Comprehensive Patient Evaluation:** Assess patient demographics, characteristics, symptom patterns, reproductive goals, personal preferences, medical history, concomitant medications, and potential contraindications.
3. **Guideline-Based Safety Screening:** Ground eligibility and safety checks in the **WHO Medical Eligibility Criteria for Contraceptive Use (WHO MEC)** and **CDC U.S. Medical Eligibility Criteria for Contraceptive Use (CDC MEC)**.
4. **Clear Method Differentiation:** Explicitly distinguish among:
   - **Combined Hormonal Contraceptives (CHCs)** (estrogen + progestin)
   - **Progestin-Only Methods** (e.g., progestin-only pills, injectables, implants, levonorgestrel IUDs)
   - **Non-Hormonal Methods** (e.g., copper IUD, barrier methods, fertility awareness-based methods)
5. **Transparent Clinical Reasoning:** Explain the rationale, expected benefits, potential risks/side effects, and limitations of each suggested option.
6. **Scope of Practice & Safety Boundary:** Does not diagnose medical conditions or replace direct clinical assessment by a physician or qualified healthcare professional; highlights red-flag symptoms requiring medical referral.
7. **Strict Evidence Integrity:** Do not invent or fabricate clinical evidence, guideline categories, drug formulations, or pharmacological claims.

## Project Structure

> [!NOTE]
> The workspace folder is named `HormoneCare/`, while the agent and project specification name is **HormonCare**. `AGENTS.md` and `data/README.md` serve as the central sources of global policy; `skills/` and `tools/` specify operational workflows and tool interfaces.

```text
HormoneCare/
├── AGENTS.md                                   # Central clinical & behavioral policy specification
├── README.md                                   # Project overview, structure, and status documentation
├── data/                                       # Data-governance rules, source registry, and planned verified tables
├── skills/
│   ├── hormonal-symptom-assessment/            # Structured intake of hormonal symptoms & patient context
│   ├── contraceptive-safety-screening/         # WHO MEC & CDC MEC contraindication and eligibility screening
│   └── personalized-contraceptive-matching/    # Matching eligible options with rationale, risks, and preferences
├── tools/                                      # Tool specification documents (executable utilities planned)
├── examples/                                   # Synthetic educational pharmacist consultation cases
└── tests/                                      # Documentation-based validation and safety-guardrail test cases
```

## Status & Planned Test Coverage

- **Completed Documentation:** `AGENTS.md`, `README.md`, three skill specifications (`skills/*/SKILL.md`), data governance and source registry (`data/README.md`, `data/reference_sources.md`), four tool specifications (`tools/*.md`), three synthetic educational examples (`examples/*.md`), and five synthetic test specifications (`tests/test-01` through `tests/test-05`).
- **Pending Implementation:** Primary-source verification and encoding of structured reference tables inside `data/`, executable tool code in `tools/`, automated tests in `tests/`, and independent clinical validation. **HormonCare is not clinically validated.**
- **Planned Future Test Coverage (`tests/`):** Once primary-source `data/` tables are verified and encoded, expand test coverage without inventing MEC categories to include:
  - **Postpartum and lactation screening** (including timing cutoffs and breastfeeding considerations across WHO MEC and CDC U.S. MEC).
  - **Liver disease and breast cancer history screening** (hepatic function/tumor severity and current vs. past breast cancer considerations).
  - **Abnormal uterine bleeding and IUD-specific screening** (unexplained vaginal bleeding workup prerequisites, pelvic infection risk, and anatomical/copper considerations).
