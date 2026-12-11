# Clinical Reference Sources Registry

This registry documents the authoritative clinical guidelines and regulatory drug-information sources approved for **HormonCare**. All structured clinical rules, safety screenings, and contraceptive method details added to `data/` must trace directly to one of these verified sources.

> [!IMPORTANT]
> **Phase 1 Registry Status:** No MEC category numbers, clinical thresholds, drug dosages, or product-specific recommendations are extracted or stored here. Any missing or inaccessible metadata is explicitly marked `UNVERIFIED` and must never be guessed.

---

## Framework Distinctions: WHO vs. CDC and MEC vs. SPR

HormonCare maintains two independent axes of separation:

1. **Jurisdictional / Organizational Separation (WHO vs. CDC):**
   - **WHO** guidelines (`WHO MEC`, `WHO SPR`) reflect global normative guidance across diverse international healthcare settings.
   - **CDC** guidelines (`CDC U.S. MEC`, `CDC U.S. SPR`) reflect U.S. clinical practice adaptations tailored to U.S.-available formulations and delivery contexts.
   - HormonCare keeps WHO and CDC records strictly separate and **never infers that one guideline replaces, merges with, or overrides the other**.
2. **Functional Separation (MEC Eligibility vs. SPR Method-Use Practice):**
   - **MEC (Medical Eligibility Criteria):** Determines *who* may safely use a contraceptive method (Categories 1–4) given specific medical conditions and personal characteristics.
   - **SPR (Selected Practice Recommendations):** Determines *how* to initiate, administer, monitor, and manage a contraceptive method once eligibility is established (e.g., pregnancy exclusion, baseline exams, missed doses, bleeding management).
   - **SPR guidance must never be substituted for MEC eligibility screening.**

| Source Pair | Issuing Body | Guidance Type | Edition / Year | Tag in `data/` |
| :--- | :--- | :--- | :--- | :--- |
| **WHO MEC** | World Health Organization (WHO) | Eligibility (Categories 1–4) | 6th edition (2025) | `WHO MEC (6th ed., 2025)` |
| **WHO SPR** | World Health Organization (WHO) | Method-use practice | 4th edition (2025) | `WHO SPR (4th ed., 2025)` |
| **CDC U.S. MEC** | Centers for Disease Control and Prevention (CDC) | Eligibility (Categories 1–4) | 2024 | `CDC U.S. MEC (2024)` |
| **CDC U.S. SPR** | Centers for Disease Control and Prevention (CDC) | Method-use practice | 2024 | `CDC U.S. SPR (2024)` |

---

## Registered Sources

### 1. WHO Medical Eligibility Criteria for Contraceptive Use *(MEC Eligibility Guidance)*

- **Exact Title:** *Medical eligibility criteria for contraceptive use, sixth edition*
- **Issuing Organization:** World Health Organization (WHO)
- **Edition:** 6th edition (replaces 5th edition, 2015)
- **Publication Date:** November 2025 *(exact day of month: `UNVERIFIED`)*
- **ISBN:**
  - Electronic version: `978-92-4-011558-3` *(ISBN-10: `9240115587`)*
  - Print version: `978-92-4-011559-0`
- **Official URL:**
  - WHO Institutional Repository (IRIS): `https://iris.who.int/`
  - WHO Publications Portal: `https://www.who.int/publications`
  - Exact item-level permalink / IRIS handle: `UNVERIFIED` *(must be captured directly from WHO IRIS / WHO Publications before table extraction)*
- **Document Format:** Electronic publication (PDF / web annexes via WHO Publications & IRIS) and print
- **Verification Status:** `PARTIALLY_VERIFIED` *(title, organization, edition, electronic/print ISBNs, and November 2025 publication verified via WHO sources; exact item-level permalink / IRIS handle and exact day of publication remain `UNVERIFIED`)*
- **Information HormonCare May Use:**
  - MEC Categories 1–4 definitions and global safety eligibility classifications across contraceptive methods, medical conditions, and personal characteristics.
  - Guideline-level distinctions regarding safety vs. contraceptive effectiveness (e.g., interacting therapies).
- **Limitations & Verification Requirements:**
  - Do not assume 5th-edition (2015) categories remain unchanged; verify every rating directly against the 6th edition (2025) text and tables before encoding.
  - Does not provide product-specific brand names or national regulatory labeling.
  - Must remain strictly separated from CDC U.S. MEC (2024) records.

---

### 2. CDC U.S. Medical Eligibility Criteria for Contraceptive Use *(MEC Eligibility Guidance)*

- **Exact Title:** *U.S. Medical Eligibility Criteria for Contraceptive Use, 2024*
- **Issuing Organization:** Centers for Disease Control and Prevention (CDC)
- **Edition:** 2024 (replaces the 2016 edition)
- **Publication Date:** August 8, 2024
- **MMWR Citation:** *MMWR Recomm Rep* 2024;73(No. RR-4):1–126 *(Vol. 73, No. RR-4, pp. 1–126; DOI: `10.15585/mmwr.rr7304a1`)*
- **Official URL:**
  - Direct MMWR HTML Report: `https://www.cdc.gov/mmwr/volumes/73/rr/rr7304a1.htm`
  - DOI: `https://doi.org/10.15585/mmwr.rr7304a1`
  - CDC U.S. MEC Portal: `https://www.cdc.gov/contraception/hcp/usmec/`
  - CDC Contraceptive Guidance Portal: `https://www.cdc.gov/contraception/hcp/contraceptive-guidance`
- **Document Format:** MMWR HTML report and CDC web guidance resources *(direct MMWR PDF URL: `UNVERIFIED` until retrieved)*
- **Verification Status:** `VERIFIED` *(exact title, organization, edition, MMWR volume, report number, page range, publication date, DOI, and official HTML URL verified)*
- **Information HormonCare May Use:**
  - U.S. MEC Categories 1–4 eligibility classifications for contraceptive methods available in the United States.
  - Qualifying footnotes and initiation (`I`) vs. continuation (`C`) distinctions.
- **Limitations & Verification Requirements:**
  - Tailored to U.S.-marketed methods and U.S. clinical practice; does not replace WHO MEC for international contexts.
  - Verify both the main category number and any qualifying footnotes directly from the 2024 MMWR report before encoding into `data/`.

---

### 3. CDC U.S. Selected Practice Recommendations for Contraceptive Use *(SPR Method-Use Guidance)*

- **Exact Title:** *U.S. Selected Practice Recommendations for Contraceptive Use, 2024*
- **Issuing Organization:** Centers for Disease Control and Prevention (CDC)
- **Edition:** 2024 (replaces the 2016 edition)
- **Publication Date:** August 8, 2024
- **MMWR Citation:** *MMWR Recomm Rep* 2024;73(No. RR-3):1–77 *(Vol. 73, No. RR-3, pp. 1–77; Authors: Curtis KM, Nguyen AT, Tepper NK, et al.; DOI: `10.15585/mmwr.rr7303a1`)*
- **Official URL:**
  - Direct MMWR HTML Report: `https://www.cdc.gov/mmwr/volumes/73/rr/rr7303a1.htm`
  - DOI: `https://doi.org/10.15585/mmwr.rr7303a1`
  - CDC Contraceptive Guidance Portal: `https://www.cdc.gov/contraception/hcp/contraceptive-guidance`
- **Document Format:** MMWR HTML report and CDC web guidance resources *(direct MMWR PDF URL: `UNVERIFIED` until retrieved)*
- **Verification Status:** `VERIFIED` *(exact title, organization, edition, MMWR volume, report number, page range, publication date, DOI, and official HTML URL verified)*
- **Information HormonCare May Use:**
  - Operational U.S. guidance on *how* to initiate and manage contraceptive methods safely once medical eligibility is established.
  - Pregnancy exclusion criteria, required vs. unnecessary baseline exams/tests, initiation timing, missed-dose guidance, and side-effect management.
- **Limitations & Verification Requirements:**
  - Addresses **method-use practice** only—not medical eligibility category assignment (which comes from MEC).
  - Must remain separate from WHO SPR (4th ed., 2025) and must never substitute for WHO MEC or CDC U.S. MEC contraindication screening.

---

### 4. WHO Selected Practice Recommendations for Contraceptive Use *(SPR Method-Use Guidance)*

- **Exact Title:** *Selected practice recommendations for contraceptive use, fourth edition*
- **Issuing Organization:** World Health Organization (WHO)
- **Edition:** 4th edition *(companion document to WHO MEC, 6th edition)*
- **Publication Date:** 2025 *(late 2025 / October–November 2025 summary release; exact day of month: `UNVERIFIED`)*
- **ISBN:**
  - Electronic version: `978-92-4-011560-6` *(ISBN-10: `9240115609`)*
  - Print version: `978-92-4-011561-3`
- **Official URL:**
  - WHO Publications Item Page: `https://www.who.int/publications/i/item/9789240115606`
  - WHO Institutional Repository (IRIS): `https://iris.who.int/`
- **Document Format:** Electronic publication (PDF / web pages via WHO Publications & IRIS) and print
- **Verification Status:** `PARTIALLY_VERIFIED` *(title, organization, edition, electronic/print ISBNs, 2025 publication year, and official WHO item URL verified; exact day of publication remains `UNVERIFIED`)*
- **Information HormonCare May Use:**
  - Global normative guidance on *how* to initiate, continue, and manage contraceptive methods safely (missed pills, late injections, side-effect management, provider implementation considerations).
- **Limitations & Verification Requirements:**
  - Addresses **method-use practice** only—never substitutes for WHO MEC or CDC U.S. MEC eligibility categories.
  - Must remain strictly separated from CDC U.S. SPR (2024); never infer that WHO SPR and CDC U.S. SPR recommendations are identical without verifying both primary texts.

---

### 5. Official Regulatory Sources for Contraceptive Product Labeling

- **Issuing Organizations:**
  - U.S. Food and Drug Administration (FDA) and National Library of Medicine (NLM) / National Institutes of Health (NIH) for U.S.-approved product labeling (or applicable national/regional regulatory authorities for non-U.S. jurisdictions).
- **Exact Title / Resource Scope:** Official Approved Prescribing Information (Package Inserts), Medication Guides, Patient Package Inserts, Instructions for Use, and FDA Labeling Standards
- **Edition / Publication Date:** Product-specific (governed by each product's latest approved label revision date; no single universal edition)
- **Official URLs & Formats:**
  - **DailyMed (NIH / NLM):** `https://dailymed.nlm.nih.gov/` — official provider of FDA-submitted prescription and OTC drug labels (SPL XML, HTML, PDF). Verification Status: `VERIFIED` (portal) / `UNVERIFIED` (individual product records pending Phase 2+ extraction).
  - **Drugs@FDA (FDA):** `https://www.accessdata.fda.gov/scripts/cder/drugsatfda/index.cfm` and `https://www.fda.gov/drugs/drug-approvals-and-databases/drugsafda` — searchable FDA database of approved brand-name, generic, and biological drug labels and approval histories (HTML, PDF). Verification Status: `VERIFIED` (portal).
  - **FDALabel (FDA NCTR):** `https://nctr-crs.fda.gov/fdalabel/` — full-text search tool across FDA product labeling (web interface). Verification Status: `VERIFIED` (portal).
  - **FDA's Labeling Resources for Human Prescription Drugs (FDA):** `https://www.fda.gov/drugs/laws-acts-and-rules/fdas-labeling-resources-human-prescription-drugs` — regulatory hub for Prescribing Information, Patient Labeling, and Structured Product Labeling (SPL) standards (HTML, PDF). Verification Status: `VERIFIED` (portal).
- **Information HormonCare May Use:**
  - Exact active ingredients, strengths/release rates, dosage forms, routes, approved indications, label contraindications, boxed warnings, adverse reactions, and pharmacokinetic drug–drug interactions from verified individual product labels.
  - Patient administration and counseling instructions from official Medication Guides / Instructions for Use.
- **Limitations & Verification Requirements:**
  - Product labels vary across brands, generics, and regulatory jurisdictions; never extrapolate one product's indication, dose, or warning to another formulation.
  - Regulatory labels are distinct from WHO/CDC MEC categories and must be recorded separately.
  - Each product-specific entry added in later phases must record exact product name, NDA/ANDA/BLA or DailyMed SetID, and label revision date (`UNVERIFIED` until retrieved and verified).
