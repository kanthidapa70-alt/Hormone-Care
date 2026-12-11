# Tool Specification: Drug Information Database (`drug-information-database`)

## Purpose

The **Drug Information Database** specifies the operational lookup and verification interface for **Skill 2 (`contraceptive-safety-screening`)** (particularly drug interactions and label contraindications) and **Skill 3 (`personalized-contraceptive-matching`)** (product counseling points, dosage forms, and adverse-effect profiles), implementing the central policies in `AGENTS.md` and `data/README.md`.

It enforces a strict boundary between **product-specific regulatory labeling** (verified against official prescribing information) and **general educational pharmacology** (mechanism concepts across contraceptive classes).

---

## Inputs

1. `query_type` *(enum: `by_method_class` | `by_active_ingredient` | `by_product_name` | `check_drug_interaction`)*
2. `method_class` *(optional filter: `CHC` | `progestin_only` | `non_hormonal`)*
3. `active_ingredients` *(optional list of strings, e.g., specific estrogen or progestin)*
4. `product_name` *(optional string for specific product label lookup)*
5. `concomitant_medications` *(optional list of strings from `patient-data-form` for interaction screening)*

---

## Processing Logic

### 1. Strict Separation: Product-Specific Labeling vs. General Pharmacology
Maintain two isolated schemas/sections so regulatory product claims are never blended with general educational concepts:
- **`product_label_records` (`[Product-Label-Based]`):** Must trace directly to an official regulatory label. Each record includes:
  - `product_name` *(generic/brand identifier as stated on label)*
  - `method_class` *(`CHC` | `progestin_only` | `non_hormonal`)*
  - `active_ingredients` *(list of exact active ingredients)*
  - `estrogen_type` *(string or `none`)*
  - `progestin_type` *(string or `none`)*
  - `strength` *(exact labeled strengths/release rates per unit, only from verified label)*
  - `dosage_form` *(e.g., oral tablet, transdermal patch, vaginal ring, injectable suspension, subdermal implant, intrauterine system)*
  - `route` *(e.g., oral, transdermal, vaginal, intramuscular/subcutaneous, subdermal, intrauterine)*
  - `contraindications` *(verbatim/structured summary from the label's Contraindications section)*
  - `adverse_effects` *(structured summary from the label's Adverse Reactions / Warnings sections)*
  - `drug_interactions` *(structured summary from the label's Drug Interactions section)*
  - `label_provenance`:
    - `regulatory_authority` *(e.g., FDA, EMA, national authority)*
    - `source_repository` *(e.g., DailyMed, Drugs@FDA, FDALabel)*
    - `document_identifier` *(NDA/ANDA/BLA number or DailyMed SetID)*
    - `label_revision_date` *(date)*
    - `verification_status` *(`verified` | `unverified`)*

- **`general_pharmacology_profiles` (`[General Educational Context]`):** Class-level educational summaries only (no fabricated doses, brand claims, or patient hormone-level assumptions):
  - Explains general roles of exogenous estrogen (e.g., FSH suppression, endometrial stabilization, SHBG elevation) and progestin receptor diversity (e.g., ovulation/LH suppression, cervical mucus thickening, endometrial thinning, varied androgenic/anti-androgenic/mineralocorticoid receptor profiles) at a class level.
  - Explicitly states that symptoms do not measure endogenous hormone levels and that product-specific efficacy/indications must be checked on the individual product label.

### 2. Label Verification Gate
- Before returning any `product_label_record`, confirm `verification_status == "verified"` and complete `label_provenance`.
- If a product's strength, ingredient, indication, or contraindication has not been verified against official prescribing information, return `UNVERIFIED`—never infer strengths or copy label claims from another formulation.

### 3. Drug Interaction Screening
- Match `concomitant_medications` against verified `drug_interactions` fields (e.g., CYP3A4 / hepatic enzyme inducers such as certain antiepileptics, rifamycins, or St. John's wort, and other label-documented interactions).
- Flag whether the interaction affects **contraceptive efficacy**, **co-administered drug levels**, or **safety**, and cross-reference with `who-cdc-mec-database` results in Skill 2.

---

## Outputs

1. `verified_product_records` (`[Product-Label-Based]`):
   - Matching verified records containing `active_ingredients`, `estrogen_type`, `progestin_type`, `strength`, `dosage_form`, `route`, `contraindications`, `adverse_effects`, `drug_interactions`, and `label_provenance` (or `UNVERIFIED` status if absent).
2. `interaction_alerts`:
   - Verified drug–drug interaction warnings with affected method classes and counseling/referral notes.
3. `general_pharmacology_context` (`[General Educational Context]`):
   - Clearly separated class-level educational explanation of estrogen and progestin actions without hormone-level assumptions.
4. `unverified_queries`:
   - Any requested product or ingredient lacking a verified official label in `data/`, directing the pharmacist to DailyMed, Drugs@FDA, or local official prescribing information.

---

## Error Handling

- **Unverified or Missing Product Label:** Never populate `strength`, `contraindications`, or `adverse_effects` from memory. Return `status: "UNVERIFIED_LABEL_REQUIRED"` with official lookup links (`DailyMed`, `Drugs@FDA`, `FDALabel`).
- **Outdated or Conflicting Label Revisions:** If multiple label versions exist, surface the latest `label_revision_date` and flag conflicts for pharmacist verification.
- **Cross-Product Extrapolation Attempt:** Reject queries that attempt to apply one product's strength, boxed warning, or non-contraceptive indication to a different salt, ester, or dose without its own verified label record.
- **Unrecognized Concomitant Medication:** Flag `INTERACTION_CHECK_INCOMPLETE` and advise pharmacist verification using official interaction references or product labeling.

---

## Safety Constraints

- **No Fabricated Formulations or Dosages:** Never invent estrogen/progestin microgram doses, release rates, brand names, or generic equivalents.
- **Label vs. MEC Distinction:** Official product labels may list regulatory contraindications that differ from WHO/CDC MEC categories; both must be presented transparently without overwriting one with the other.
- **No Prescribing Authority:** Product data supports pharmacist education and drug-information verification only; it does not authorize prescribing or dispensing without appropriate clinical authority.
- **No Hormone-Level Assumptions:** General pharmacology descriptions must never map patient symptoms to "low/high estrogen or progesterone."

---

## Data Sources

- **Skill Alignment:** `skills/contraceptive-safety-screening/SKILL.md` and `skills/personalized-contraceptive-matching/SKILL.md`.
- **Authoritative Sources (per `data/reference_sources.md`):**
  - Official FDA-Approved Prescribing Information, Medication Guides, and Patient Labeling via:
    - DailyMed (NIH / NLM): `https://dailymed.nlm.nih.gov/`
    - Drugs@FDA (FDA): `https://www.accessdata.fda.gov/scripts/cder/drugsatfda/index.cfm`
    - FDALabel (FDA NCTR): `https://nctr-crs.fda.gov/fdalabel/`
  - Applicable national/regional regulatory labeling authorities for non-U.S. jurisdictions.
  - CDC *U.S. Selected Practice Recommendations for Contraceptive Use, 2024* (for initiation and missed-dose/backup guidance alongside product instructions).
- Governance reference: `data/README.md`.
