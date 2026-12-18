# KedushaVault — Phase 4 Specification: World-Class Differentiators (Modules T–Z)

> **Execution Note:** Build Phase 4 strictly after Phases 1–3 compile cleanly with `npm run build`. Keep every external microservice/API optional with graceful offline demo simulation and honest disclaimers.

---

## Module T — STaM Manuscript AI/CV Pre-Check (`ManuscriptCheckModal.tsx` + `src/services/manuscriptCheckService.ts`)
Goes beyond Certificate OCR (`Module F`) by optically inspecting the **actual handwritten parchment (*klaf*) image**:
- **Production Microservice Seam:** Built to plug directly into an external Python/FastAPI OpenCV + Gemini Vision service via `VITE_MANUSCRIPT_CHECK_URL` (e.g., a dedicated `mezuzah_checker` backend performing line segmentation, character touch/break detection, and anomaly coordinate mapping).
- **Offline Demo Mode Simulation:** Upload a parchment photo via `MediaUploadManager` (private vault) OR pick a sample preset (`Demo Mezuzah Scan — Clean` / `Demo Scan — Possible Touch Flag`). Renders:
  - Interactive image/SVG canvas with toggleable **Line Segmentation Overlay**
  - Visual **Anomaly Pin Markers** categorized as: `Possible Letter Touch (Dveikus)`, `Hairline Break / Spacing Check`, `Faded Ink Zone`, `Crown (Tagin) Check`
  - Illustrative Readability / Pre-Check Confidence Score (`tabular-nums`, explicitly labeled simulated)
  - Structured JSON result export + SHA-256 `reportDigest` attachable straight into the item's **Registry Provenance Timeline** and **Dispute Evidence Dossier**
- **Mandatory Halachic Disclaimer Banner:** Explicitly states this tool performs **assistive preliminary optical pre-checking only** and **NEVER** replaces final physical examination and sign-off by a certified human *Magiah*.

---

## Module U — Home & Synagogue Kedusha Lifecycle, QR/NFC Tags & Gemach (`KedushaLifecycleView.tsx` + `src/services/lifecycleService.ts`)
Keeps buyers connected to KedushaVault for years after purchase:
1. **Door & Artifact Map:**
   - Log every **Mezuzah doorway** (`Front Entrance`, `Kitchen`, `Living Room`, `Bedroom`, `Office`, custom room) with placement/height/tilt guide notes, linked Registry ID (`KV-101` etc.) or manual entry, plus **Tefillin sets** and **Megillot**.
   - Generate printable **QR / NFC Deep-Link Tag Card** (`https://kedushavault.app/registry/{id}` — rendered cleanly via lightweight inline SVG QR/tag pattern or clear URI + printable sticker layout, labeled clearly if simulated QR pattern vs. standard QR encoder package `qrcode.react` optional).
2. **Halachic Inspection Reminders:**
   - Track `lastCheckedDate` and calculate `nextRecommendedCheckDate` with status badges (`Up to Date`, `Due Soon`, `Overdue`).
   - Grounded reference note: citing *Shulchan Aruch* Yoreh De'ah `291:1` and *Rambam*, *Mishneh Torah, Hilchot Tefillin, Mezuzah v'Sefer Torah* `5:9` for private Mezuzot (checked twice every 7 years), and *Shulchan Aruch* Orach Chaim `39:10` for infrequently worn Tefillin (twice every 7 years; periodic checks are commonly advised for daily Tefillin, e.g., during *Elul* or after a drop/exposure to moisture).
3. **Gemach (Temporary Replacement Loan) Booking:**
   - Request and track a temporary kosher loaner Mezuzah or Tefillin set while the owner's scroll is away with a Sofer for inspection: loaner item type, pickup/shipping city, refundable deposit indicator (demo), start date, expected return date, and return confirmation log.

---

## Module V — Full Sefer Torah Commissioning Contract (*Shtar Hazmana*) & Live Writing Journal (`TorahCommissionView.tsx` + `src/services/torahCommissionService.ts`)
Dedicated private-order workflow when a family, donor, or synagogue commissions an **entire Sefer Torah** (distinct from crowdfunding `Module K`):
1. **Full Technical & Halachic Spec Sheet (`Shtar Hazmana`):**
   - Script tradition (`Beit Yosef`, `Ari`, `Sefaradi`, `Vellish`/other custom)
   - Parchment height & weight guidance (noting e.g. a standard Sephardic `56 cm` scroll weighs ~`9 kg` with a hard *Tik* adding ~`8–9 kg`; lighter `50 cm` options available)
   - Material (`Klaf` vs `Gevil`; hand-processed / machine / `Shlil`)
   - Ink & quill type (`Reed / Kaneh`, `Ceramic`, `Stainless Steel`, `Feather / Kulmus`)
   - Sofer *mikveh* practice note, agreed milestones, total contract price, and delivery deadline
   - Printable contract summary preview (`window.print()`, explicitly labeled **Template / Demo Contract — have a competent Rabbi & legal counsel review before signing**).
2. **245-Column Weekly Photo Journal:**
   - Private progress gallery (`MediaUploadManager`) where the Sofer uploads newly completed columns with column number (`1–245`), book/parasha reference, timestamp, and short note visible to the commissioning family/committee.
3. **Book-by-Book Escrow & 30-Day Inspection Rule Tracker:**
   - Splits total contract value into staged escrow tranches across the 5 Books (`Bereshit` → `Devarim` + Final Inspection/Ceremony).
   - Flags any unchecked completed sheet approaching the **30-day Halachic unchecked-scroll guideline** (`warning` badge at day 23, `action required` at day 30).
   - Requires logged **Computer Check + Human *Magiah* Sign-Off** before unlocking the next tranche.
4. **Hand-Carry Logistics & 1-Year Follow-Up Reminder:**
   - Marks Torah shipping as **`Hand-Carry Courier Recommended`** (never checked airline cargo), includes a customs packet checklist, and auto-schedules a **1-year post-delivery re-inspection reminder** synced into `Module U (Kedusha Lifecycle)`.

---

## Module W — Trust Infrastructure: Sofer Passport, Conflict-of-Interest Lock, Stolen Registry & Protected Live Inspection (`TrustCenterView.tsx` + `src/services/trustService.ts`)
1. **Sofer & Magiah Credential Passport (`Kabalah`):**
   - Structured profile card showing issuing Rabbi / *Vaad* name, certificate issue & expiration dates (`Active` / `Expiring Soon` / `Expired`), specialties, verification note (demo), and **side-by-side handwriting specimen gallery** allowing buyers to inspect the scribe's real letter formation.
2. **Conflict-of-Interest Lock (Programmatic Rule):**
   - Enforced in code: `canAssignInspector(sellerId, inspectorId)` strictly **blocks** assigning the same user/store ID as both seller/Sofer and independent Escrow *Magiah* inspector, displaying a clear rose security alert explaining why.
3. **Stolen / Missing / Duplicate Scroll Registry:**
   - Community alert board displaying reported missing/stolen scrolls or high-value Judaica with SHA-256 + image fingerprint comparison hooks, city/date reported, and masked reporter contact.
   - Pre-escrow check scans newly listed items' hashes against reported alerts and flags duplicates before funds move.
4. **Protected In-App Chat & Scheduled Live Video Inspection:**
   - Automatically masks raw phone numbers, WhatsApp links, and email addresses inside chat previews until escrow is funded (anti-off-platform-fraud safeguard).
   - Live video-inspection scheduler allowing buyers to request a timed slot where the Sofer shows the exact scroll live on camera prior to fund release (stores slot metadata, link placeholder, and inspection confirmation note).

---

## Module X — International Tax Receipts (Israel 2026 Section 46 / US 501(c)(3)) & Customs Compliance (`ComplianceCenterView.tsx` + `src/services/complianceService.ts`)
1. **Tax-Deductible Donation Receipt Adapter:**
   - **Israel Section 46 (*Se'if 46* / סעיף 46 — 2026 Digital Reform):** Structured preview reflecting the **Israel Tax Authority (*Terumot Yisrael* / תרומות ישראל)** mandatory digital reporting framework effective **January 1, 2026** — captures donor Israeli ID (`Teudat Zehut`) or company number, receipt number, donation date, amount, payment method (plus post-dated check details if applicable), and placeholder for the Tax Authority **registration/allocation number (`מספר רישום`)**. Displays illustrative **35% individual tax credit** calculation (`tabular-nums`, noting official statutory minimums/caps apply via official ITA rules).
   - **US `501(c)(3)` Adapter Fields:** Nonprofit EIN placeholder, donor legal name, cash/non-cash statement, *"No goods or services provided in exchange"* toggle.
   - **Strict Legal Disclaimer:** Always clearly labeled **`Demo Preview — NOT an Official Tax Receipt`** until wired to an approved nonprofit's certified billing/ITA-connected API.
2. **Cross-Border Customs & VAT Checklist:**
   - Route selector (`Israel → Georgia`, `Israel → EU`, `Israel → US`, `Georgia → Israel`, `US/EU → Israel`).
   - Generates printable **Commercial Invoice Preview** + checklist (HS-code review reminder for religious manuscripts/silverware, Certificate of Origin note, carrier hand-carry vs. insured air freight, destination VAT/duty advisory noting exact tariffs require licensed customs broker verification).

---

## Module Y — Auctions, Offers, Split Payouts, Consignment & Sold Comps Index (`AuctionsView.tsx` + `src/services/auctionService.ts`)
1. **Make an Offer & Sealed-Bid VIP Auctions:**
   - On high-value/rare antique Judaica and bespoke scrolls, support structured `Make an Offer` → `Counter-Offer` → `Accept/Reject` negotiation threads AND timed auction cards (`Open` / `Sealed-Bid` demo mode) with bid increment validation and countdown timers (`tabular-nums`). Accepted bids auto-create a locked `ESC-XXXX` deal.
2. **Anonymous Sold Comps Price Index:**
   - De-identified historical price range chart (inline SVG min/median/max bars) filterable by category, script style, or material — clearly labeled **`Illustrative Demo Comps`** until backed by real completed platform volume.
3. **Multi-Party Split Payouts & Consignment Simulator:**
   - Interactive breakdown splitting one completed checkout transparently across:
     - Sofer / Maker Base Payout
     - Independent *Magiah* Inspection Fee (when applicable)
     - Reseller / Consignment Commission %
     - Platform Fee % (synced with Store Settings)
     - Optional **Auto-Maaser `10%`** routed straight into `Module Q (MaaserView)`!
   - Integration seam ready for Stripe Connect Destination/Separate Charges & Transfers or licensed escrow partner payout splits.

---

## Module Z — Gabbai / Synagogue Portal, Independent Specialist Directory, Family Heirloom Vault, Transliterated Search & Offline PWA (`GabbaiPortalView.tsx`, `SpecialistsView.tsx`, `HeirloomVaultView.tsx`, `src/utils/searchUtils.ts`, `NotificationCenterDrawer.tsx`, `public/manifest.webmanifest`)
1. **Gabbai / Synagogue Portal (`GabbaiPortalView.tsx`):**
   - Full *Aron HaKodesh* communal inventory (all synagogue Sifrei Torah, *Parochet*, *Rimonim*, *Keter*, *Bimah* covers, linked to `Module U` inspection reminders).
   - **Multi-Signature Approval Simulation:** High-value synagogue escrow releases (configurable threshold, e.g. `≥ $1,000` USD) require **two distinct officer approvals** (`Gabbai` + `Treasurer`) before transitioning to `completed`.
   - *Yahrzeit* / *Aliyah* dedication plaque list with printable honor board summary.
2. **Independent Specialists Directory (`SpecialistsView.tsx`):**
   - Distinct from ceremony event vendors (`Module S`): browse, filter by city/specialty, and request bookings for independent **`Magiah` (Checker)**, **Sefer Torah Restorer**, **Silversmith / Judaica Artisan**, **Tzitzit Inspector**, and **Estate / Antique Appraiser**.
   - Shows credential links to `Module W` Sofer/Magiah Passport (conflict-of-interest safe!).
3. **Digital Heirloom & Family Transfer Vault (`HeirloomVaultView.tsx`):**
   - Preserve family history, heirloom photos (`MediaUploadManager`), and audio/video dedication notes linked to treasured Tefillin, Megillot, or sterling silver items.
   - Structured **Next-Generation Ownership Transfer Record**: enters heir name, relationship, transfer blessing/note, computes a new SHA-256 provenance handover event attached to the item's Registry history, and renders a printable Heirloom Transfer Certificate.
4. **Tri-Lingual Transliterated Search & Voice Input (`src/utils/searchUtils.ts`):**
   - Normalized phonetic token map across Georgian, English, and Hebrew — e.g., searching `"მეგილა"`, `"Megillah"`, `"Megila"`, or `"מגילה"` returns the same matching results; likewise for `mezuzah` / `მეზუზა` / `מזוזה`, `tefillin` / `თეფილინი` / `תפילין`, `torah` / `თორა` / `תורה`, `hanukkiah` / `ხანუქია` / `חנוכייה`, `kiddush` / `კიდუში` / `קידוש`, `shofar` / `შოფარი` / `שופר`.
   - Optional browser `SpeechRecognition` / `webkitSpeechRecognition` microphone trigger in search bars with graceful hidden/disabled fallback when unsupported.
5. **Installable Offline PWA & Notification Center (`public/manifest.webmanifest` + `NotificationCenterDrawer.tsx`):**
   - Valid `public/manifest.webmanifest` (`name: KedushaVault`, `display: standalone`, theme `#0f172a` / `#4f46e5`, icons placeholder instructions) + clean Service Worker registration seam (`vite-plugin-pwa` ready) so users can install KedushaVault to their Android/iOS home screen and display cached Registry certificates offline in a synagogue.
   - Header Bell Icon opening `NotificationCenterDrawer.tsx` showing live computed alerts: pending escrow actions, custom proof approvals, upcoming Halachic inspection due dates (`Module U`), 30-day commission warnings (`Module V`), holiday order-by deadlines (`Module M`), and new Maaser balance updates (`Module Q`).
