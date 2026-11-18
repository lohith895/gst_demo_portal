# GST Demo Portal — Current Status

_Last updated: 16 Oct 2026, 15:45 IST_

---

## 0. GSTR-2B Drilldown & Statutory Tables Integration ✅

- **Select Table to View Details Dropdown (Images 1 & 2)**:
  - Exact button design matching Image 2 (`#2570B0` GST blue, bold white text, down chevron `∨`).
  - Popover dropdown containing all **24 statutory table options** matching Image 1:
    1. `Taxable inward supplies received from registered person - B2B`
    2. `Amendments to previously filed invoices by supplier - B2BA`
    3. `Debit/Credit notes(Original) - B2B CDNR`
    4. `Amendments to previously filed Credit/Debit notes by supplier - B2B CDNRA`
    5. `ISD Credits`
    6. `Amendments ISD Credits received - ISDA`
    7. `Import of goods from overseas on bill of entry - IMPG`
    8. `IMPG (Amendments)`
    9. `Import of goods from SEZ units/developers on bill of entry - IMPGSEZ`
    10. `IMPGSEZ (Amendments)`
    11. `Documents reported by ECO on which ECO is liable to pay tax u/s 9(5) - ECO`
    12. `Amendments to documents reported by ECO on which ECO is liable to pay tax u/s 9(5) - ECOA`
    13. `ITC Reversed - B2B`
    14. `Amendments to previously filed invoices by supplier - B2BA (ITC reversal)`
    15. `Debit notes(Original) - B2B DNR`
    16. `Amendments to previously filed Debit notes by supplier - B2B DNRA`
    17. `Taxable inward supplies received from registered person - B2B (ITC Rejected)`
    18. `Amendments to previously filed invoices by supplier - B2BA (ITC Rejected)`
    19. `Debit/Credit notes (Original) - CDNR (ITC Rejected)`
    20. `Amendments to previously filed Credit/Debit notes by supplier - CDNRA (ITC Rejected)`
    21. `ISD Credit received - ISD (ITC Rejected)`
    22. `Amendments to ISD Credits received - ISDA (ITC Rejected)`
    23. `Inward supplies on which ECO is liable to pay tax u/s 9(5) (ITC Rejected)`
    24. `Amendment to previously reported supplies on which ECO is liable to pay tax u/s 9(5) (ITC Rejected)`
  - Direct selection updates active table title, triggers backend API `/api/returns/gstr2b?gstin=...&period=...&table=...`, and updates table rows.
  - Backdrop and click-outside handler dismisses the menu smoothly.

---

## 1. Environment

| Component | Details | State |
|---|---|---|
| Backend | Spring Boot 4.1.2 / Java 25 — `http://localhost:8080` | Java 25 configured; restart backend to apply |
| Frontend | React + Vite — `http://localhost:5173` | Dev server running; `npm run build` passes |
| Database | MongoDB `localhost:27017`, DB `gst_demo_portal` | Running |

### Taxpayers in the system

| GSTIN | Name | Filing history in DB |
|---|---|---|
| `37AAICG1062F1ZT` | GNCS PRIVATE LIMITED | Apr–Sep 2026 (GSTR-1 + GSTR-3B), 12 records |
| `27AABCA1234F1Z8` | Apex Global Tech | Apr–Sep 2026, 12 records |
| `07ABCDE5678G1Z2` | Bharat Retail Enterprises | Apr–Sep 2026, 12 records |
| `29AADCK9988H1Z4` | Kalyan Sweets and Traders | Apr–Sep 2026, 12 records |

**Current month (October 2026):** No taxpayer has filed. `return_filings` has 0 October records.

---

## 2. Latest Work: Per-Taxpayer Filing Isolation ✅

### Problem
Filing GSTR-1 for one company showed as filed for every company.

### Root cause
- `returnsFilingState.js` fell back to a shared key, `gst_filed_gstr1_months`, that had no GSTIN in it. Once any company filed, every company without its own key read the shared value.
- ARNs and the Table 5–13 drafts were saved under keys like `gst_user_b2cl_October`, with no GSTIN.
- `FileReturnsDashboard` and `Gstr1IffDashboard` called `isMonthFiled` / `markMonthAsFiled` without passing a GSTIN.
- `ViewFiledReturns` added hardcoded Maharashtra (`AA27…`) filings for every login.

### Fixes
| File | Change |
|---|---|
| `frontend/src/services/returnsFilingState.js` | Every filing, ARN, reset and draft key is now `…_${gstin}_${month}`. Removed shared fallbacks. Added `cleanLegacySharedFilingData()`, which runs on load: it deletes the old shared keys and removes October from each taxpayer's filed-months list. |
| `frontend/src/components/returns/FileReturnsDashboard.jsx` | `isMonthFiled(selectedPeriod, currentTaxpayer?.gstin)`. Status events are filtered by GSTIN. |
| `frontend/src/components/returns/Gstr1IffDashboard.jsx` | All loaders, status listeners, refresh, reset and DSC/EVC filing pass `gstin`. Reset no longer clears other companies' backend data (before, it looped over 5 hardcoded GSTINs). |
| `frontend/src/components/returns/ViewFiledReturns.jsx` | Shows only DB filings for the logged-in GSTIN. The fallback sample uses that taxpayer's state code. |
| `Gstr1AddAdvanceTaxDetails.jsx`, `Gstr1AddAdvanceAdjustmentDetails.jsx`, `Gstr1AddCdnurNote.jsx` | Save calls pass `taxpayerGstin`. |
| `backend/.../DataSeederService.java` | Added ledger and Apr–Sep filing history for GNCS (`37AAICG1062F1ZT`). |

### Data cleanup
- MongoDB: deleted all October 2026 `return_filings`. The count is now 0.
- Browser `localStorage`: purged automatically on the next page load by `cleanLegacySharedFilingData()`.

---

## 3. Verification

| Check | Method | Result |
|---|---|---|
| Frontend compiles | `npm run build` | ✅ Pass |
| Backend compiles | `mvn compile` | ✅ Pass |
| October filings cleared | MongoDB query | ✅ 0 records |
| Backend isolation | Filed Oct for Bharat via `POST /api/returns/gstr1/file`, then queried `/api/returns/filings` for the other 3 GSTINs | ✅ Only Bharat showed October. Test record deleted afterwards. |
| UI isolation (click-through) | Browser test | ⚠️ **Not done.** The browser tool failed to start (Playwright driver download returned 404), so nothing was clicked through in the UI. |

### Manual UI test to run
1. Log in as **Bharat Retail** → Returns → FY 2026-27, Q3, October → Search. GSTR-1 should show **Due Date 11/11/2026 / PREPARE ONLINE**.
2. File October GSTR-1 (DSC or EVC). Status changes to **Filed** with an ARN.
3. Switch to **Apex Global Tech** → same search. October must still show **PREPARE ONLINE**.
4. Repeat for GNCS and Kalyan Sweets.

---

## 4. Earlier Work This Session

| Item | Status |
|---|---|
| Unused field warning: `DataSeederService.nilRatedSummaryRepository` | Addressed earlier in the session |
| IMS Accept → buyer's GSTR-2B after Compute | Addressed earlier in the session; not re-checked after the isolation changes |
| Accepted IMS invoices appear only in the **buyer's** 2B | Addressed earlier in the session; not re-checked after the isolation changes |

---

## 5. Open Items / Known Gaps

1. ~~**Implicit GSTIN in `Gstr1IffDashboard` draft saves/deletes.**~~ ✅ **Done (16 Oct).** All 21 save/delete calls and the remaining 1-argument getters now pass `gstin` explicitly. The CDNR/B2CS effects re-run when the taxpayer changes and ignore other taxpayers' events.
2. ~~**GSTR-1 : Remove Reset after Filing completion, When status is “Filed”.**~~ ✅ **Done (16 Oct).** `RESET` button on the main GSTR-1 dashboard is now conditionally rendered only when `!isFiledPeriod`. Once GSTR-1 is filed (Status: "Filed"), the `RESET` button is removed.
3. ~~**GSTR-2B : PDF Download was working as Text File download.**~~ ✅ **Done (16 Oct).** Replaced plain text file export in `Gstr2bDashboard.jsx` with an authentic, multi-section Form GSTR-2B PDF generated via `jsPDF` containing Taxpayer Profile, Part A (ITC Available), Part B (ITC Not Available / Ineligible), and B2B Inward Supply Invoices.
4. ~~**GSTR-1 : Generate Summary Error Records Modal & Alert Banner Workflow.**~~ ✅ **Done (16 Oct).** Clicking `GENERATE SUMMARY` (Image 2) opens the confirmation warning modal (Image 1) with message `"There are some records which are errored out and has not been considered for GSTR-1/IFF summary."` Clicking `PROCEED` renders Image 3: displays the top green notification banner with dismiss button and marks the 4A B2B tile in red with `(!) 1` error indicator.
5. ~~**GSTR-2B : Dynamic Expandable Breakdown Dropdowns for All Tables.**~~ ✅ **Done (16 Oct).** Fully dynamic expandable dropdown sub-rows matching reference screenshot: Part A (Row I: 6 sub-rows, Row II: 2 sub-rows, Row III: 4 sub-rows, Row IV: 4 sub-rows) and Part B (Row I: 6 sub-rows with statutory GSTR-3B table columns). All amounts computed dynamically from invoice and reconciliation records without any hardcoding.
6. ~~**GSTR-3B : Match Statutory Reference Layout & Dynamic ITC / Outward Auto-population.**~~ ✅ **Done (16 Oct).** Form GSTR-3B completely redesigned to match user reference image: Top header with Facilitation button [↻], 3-column taxpayer meta card, Help notice box, green dismissible save banner ("GSTR3B details saved successfully."), system generated summary links, 6 responsive table tiles (3.1, 3.1.1, 3.2, 4, 5, 5.1) with dynamic ITC from GSTR-2B (`₹6,609.62` / `₹6,709.21`), interactive tile breakdown modals, Important Message box, and aligned bottom action buttons (`BACK`, `SYSTEM GENERATED GSTR-3B`, `SAVE GSTR3B`, `PREVIEW DRAFT GSTR-3B`, `PROCEED TO PAYMENT`).
7. ~~**GSTR-1 filing amounts are hardcoded** in `api.fileGstr1` (`200000` taxable, `36000` tax).~~ ✅ **Done (18 Nov).** Both DSC/EVC filing paths now derive taxable and tax totals from the period's actual GSTR-1 records.
8. ~~**`ImsDashboard` compute** also marks `September` as computed when computing another period.~~ ✅ **Done (18 Nov).** Computed state is now recorded only for the selected period.
9. ~~**Seeder log text** still says "all 3 taxpayers"; there are now 4.~~ ✅ **Done (18 Nov).** Updated the seeder completion log to report 4 taxpayers.
10. ~~**Bundle size:** the main JS chunk is about 3 MB.~~ ✅ **Done (18 Nov).** Major routes are lazy-loaded with `React.lazy`/`Suspense`; PDF, React, and icon dependencies are separated into vendor chunks.

---

## 6. Quick Commands

```bash
# Check October filings (should be empty until someone files)
mongosh gst_demo_portal --eval 'db.return_filings.find({returnPeriod:/October/i}).toArray()'

# Reset October filings for ALL taxpayers
mongosh gst_demo_portal --eval 'db.return_filings.deleteMany({returnPeriod:/October|102026/i})'

# Filing history for one taxpayer
curl -s "http://localhost:8080/api/returns/filings?gstin=07ABCDE5678G1Z2" | jq

# Re-run educational seeder
curl -s -X POST http://localhost:8080/api/returns/gstr1/seed-educational
```
