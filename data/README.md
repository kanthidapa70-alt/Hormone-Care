# HormonCare Clinical Reference Data (`data/`)

## Purpose

The `data/` directory serves as the structured, auditable clinical reference layer for **HormonCare** and—together with `AGENTS.md`—defines the project's central data-governance policy (while `skills/` and `tools/` define operational workflows). It holds source registries, clinical governance rules, and—once verified against primary documentation—structured guideline mappings and product-level reference tables used by the three core skills:

1. `skills/hormonal-symptom-assessment/`
2. `skills/contraceptive-safety-screening/`
3. `skills/personalized-contraceptive-matching/`

This directory is dedicated strictly to verified clinical reference data and provenance documentation. It does **not** store fabricated patient datasets, unverified clinical claims, or application/tool code.

---

## Planned Data Organization

To keep clinical evidence modular, inspectable, and strictly separated by source authority, files inside `data/` follow this organization:

```text
data/
├── README.md                  # Data governance, structure, and verification policy
├── reference_sources.md       # Authoritative registry of clinical guidelines & drug labels
└── (planned verified tables)  # To be added only after primary-source verification:
    ├── who_mec/               # Structured eligibility mappings strictly from WHO MEC
    ├── cdc_us_mec/            # Structured eligibility mappings strictly from CDC U.S. MEC
    ├── practice_guidance/     # Initiation, baseline exam, and follow-up rules (kept strictly separate for CDC U.S. SPR [2024] and WHO SPR [4th ed., 2025])
    └── method_profiles/       # Contraceptive class profiles & label-verified product details
```

### Separation of WHO MEC and CDC U.S. MEC

- **WHO MEC** and **CDC U.S. MEC** must be stored or tagged separately and never silently merged.
- Although both frameworks use Categories 1–4, they reflect distinct global vs. U.S. clinical contexts, update cycles, available formulations, and occasional differences in condition definitions or category assignments.
- Any table or record referencing MEC categories must explicitly state whether the rating originates from `WHO MEC (6th ed., 2025)` or `CDC U.S. MEC (2024)`.

---

## Traceability & Provenance Requirements

Every clinical fact placed in `data/` must be traceable to a reliable, authoritative source listed in [reference_sources.md](file:///C:/Users/ASUS/OneDrive/รูปภาพ/เดสก์ท็อป/HormoneCare/data/reference_sources.md) (or an approved national regulatory equivalent documented there).

Each future data entry must record:
- **Source identifier** (matching `reference_sources.md`)
- **Edition / publication year** (or label revision date for product inserts)
- **Exact section, table, or condition identifier** in the primary document
- **Verification status** (`verified` vs. `pending_verification`)

---

## Strict Prohibition on Unverified Data

1. **Never Generate or Assume Unverified MEC Categories:**
   - MEC Categories (`1`, `2`, `3`, `4`) must **never** be guessed, approximated, extrapolated from related medical conditions, or generated from memory.
   - If a specific condition–method pair has not been directly checked in the primary WHO MEC or CDC U.S. MEC table, it must be omitted or explicitly marked as `UNVERIFIED — REQUIRES PRIMARY SOURCE CHECK`.
2. **No Fabricated Drug or Clinical Details:**
   - Do not invent estrogen/progestin dosages, brand formulations, pharmacokinetic parameters, comparative efficacy percentages, or clinical trial findings.
3. **No Fabricated Patient Datasets:**
   - Do not create synthetic clinical datasets presented as real-world evidence or clinical reference data inside `data/`.
4. **Preserve Evidence Boundaries:**
   - Distinguish **guideline-verified MEC eligibility** (`WHO MEC`, `CDC U.S. MEC`), **guideline-verified SPR method-use practice** (`WHO SPR`, `CDC U.S. SPR`), **regulatory product labeling** (approved prescribing information), and **general educational explanations**.
