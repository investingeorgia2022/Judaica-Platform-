# KedushaVault — Phase 2 Specification: Intelligence, Insured Logistics, AR/VR, Halachic Dispute & Seasonal Calendar (Modules F, G, H, I, M)

---

## Module F — Automated Certificate OCR & AI Authenticity Verification (`CertificateOcrModal.tsx` + `src/services/ocrService.ts`)
- Integrates `MediaUploadManager` (single private vault capture mode: drag-and-drop / mobile camera file picker for `image/png`, `image/jpeg`, `webp`, or PDF metadata) PLUS one-click sample test presets (`"Test Authentic KV-101 Certificate"`, `"Test Suspicious/Mismatch Certificate"`) so users can test immediately without uploading a file.
- Multi-stage scanning progress state: `Document Capture` → `Private Vault Save` → `Field OCR Extraction` → `Registry Hash Cross-Check` → `Anomaly Analysis`.
- **Dual Execution Mode (`ocrService.ts`):**
  - **Default (`Simulated Local OCR/AI Check`):** Runs offline using deterministic parsing / demo test profiles, produces structured extracted fields (`Certificate ID`, `Sofer / Certifier Name`, `Script Style`, `Inspection Date`, `Embedded Hash`), cross-checks against live `Registry` records, flags anomalies (hash mismatch, expired inspection date, illegible seal warning), and generates a real SHA-256 `verificationDigest`.
  - **Optional Live Vision AI Adapter:** Clean pluggable adapter (`VITE_OCR_API_URL` / server-side Gemini Vision route) documenting how to replace local simulation with real OCR & anomaly detection in production without changing the UI.
- Actions from result card:
  - **Attach Verification Event to Registry** (appends provenance event to matched item & persists to `localStorage`)
  - **Pre-fill New Store Listing** (when launched from Store Dashboard)
  - **Save Report to Evidence Dossier** (citable inside a Halachic Dispute case).

---

## Module G — Real-Time Value-Based Shipping Insurance (`InsuranceCalculator.tsx` + `src/services/insuranceService.ts`)
- Dynamically calculates transit coverage estimates using:
  - Declared Item Value (live from item price in USD OR combined Judaica Cart total, displayed in active currency)
  - Shipping Corridor: `Domestic Israel` (`domestic_il`), `Israel ↔ Georgia` (`israel_georgia`), `Israel ↔ US / EU` (`israel_us_eu`), `International Express` (`international`)
  - Coverage Tier:
    - `Standard Insured` (`standard`): base loss/damage protection
    - `Enhanced Fine-Artifact` (`enhanced`): higher protection + temperature/humidity packaging advisory
    - `Vault Door-to-Door` (`vault_door_to_door`): full declared value, signature-required armored/courier handling advisory, lowest deductible
- Itemized transparent breakdown: Declared Value, Estimated Premium, Deductible, Max Coverage Limit, Estimated Transit Window, and generated Demo Policy Reference (`INS-KV-XXXX`).
- Clearly labels calculations as **Illustrative Demo Estimates** (never presenting fake live insurer quotes), with a clean integration seam (`fetchLiveInsuranceQuote()`) ready for licensed specialty cargo/parcel insurance APIs.
- Integrates into **Item Detail Modal**, **Judaica Cart Drawer / Escrow Checkout**, and **Store Dashboard → Mark Shipped**.

---

## Module H — AR / VR & High-Precision Optical Inspection Viewer (`InspectionViewerModal.tsx`)
- Luxury dark-obsidian full-screen inspection studio modal supporting **real uploaded merchant item photos** (when `mediaAssetIds` exist on the item) OR bespoke procedural SVG specimen artwork for both STaM scrolls and Judaica items (e.g., Torah parchment lines, velvet *Me'il* mantle, filigree Megillah case, Kiddush cup, Mezuzah case):
  1. **Optical 2D Loupe:** Interactive zoom (`1x`–`4x`), drag/pan, toggleable **inspection magnifier loupe**, visual clarity filters (`Daylight`, `High Contrast Ink`, `Parchment Backlight` for stroke/spacing inspection).
  2. **3D Vault Tilt:** Smooth CSS 3D perspective stage rotating via pointer/touch drag (`rotateX` / `rotateY`) with metallic specular edge reflection.
  3. **AR Camera Preview:** Checks `navigator.mediaDevices.getUserMedia` / WebXR availability; displays scaled physical placement overlay guide (e.g., `15cm` Mezuzah) when permitted on supported devices, and gracefully falls back to a simulated studio AR room preview when camera/WebXR permission is unavailable or denied.
  4. **VR Stereo Check:** Side-by-side stereoscopic inspection frame preview with WebXR capability indicator (`isSessionSupported('immersive-vr')`), honestly noting headset/device requirements when unavailable.
- Explicit caption noting specimen artwork is representational demo artwork unless seller-uploaded media is attached.

---

## Module I — Halachic-Standard Digital Dispute Resolution Protocol (`DisputeProtocolModal.tsx` + `src/services/disputeService.ts`)
- Respectful, auditable dispute-resolution workflow launched from any active or disputed Escrow deal:
  - **Explicit Disclaimer Banner:** Digital workflow & mediation-documentation tool modeled on Halachic principles (*peshara* / compromise mediation and orderly evidence submission) — does **NOT** issue automated binding Halachic rulings or replace an authorized human *Beis Din* / competent *posek*.
- **5-Stage Stepper:**
  1. `Filing`: select category (`Authenticity`, `Condition / Damage`, `Delayed Transit`, `Description Mismatch`, **`Custom Embroidery / Engraving Spec Mismatch`**); enter claim summary; choose preferred track (*Peshara Mediation* or *Beis Din Review Panel*).
  2. `Evidence Review`: auto-attaches Escrow audit log, Registry hash, shipping tracking & insurance policy snapshot, saved personalization spec & proof status (for custom Judaica), OCR verification reports, AND allows **Photo Evidence Upload** via `MediaUploadManager` (private bucket mode, computing SHA-256 digests per photo!).
  3. `Peshara Mediation`: structured compromise offer input & mutual acceptance log.
  4. `Beis Din / Panel Review`: assignable external panel reference label, review notes, evidentiary checklist (clean API seam for external human arbitrator portal).
  5. `Resolved`: demo arbitrator controls (`Release to Seller`, `Refund to Buyer`, or `Partial Split` with written rationale); computes real SHA-256 `resolutionHash`, updates parent `EscrowDeal` status and audit log, persists to `localStorage`.
- **Printable Dossier Export:** Clean summary view (`window.print()`) packaging timestamps, hashes, OCR results, insurance policy info, evidence photos, and statements into one organized packet ready to share with a real *Beis Din* or mediator.

---

## Module M — Jewish Seasonal Holiday Calendar & Smart Banners (`HolidayCalendarView.tsx` + `SeasonalBanner.tsx` + `src/services/holidayService.ts`)

### Verified 5787–5788 Holiday Seed Schedule (all holidays begin at sunset the evening prior; local candle-lighting/fast times require a city-specific zmanim service)
- `tu_bishvat` — **Tu BiShvat (15 Shevat 5787):** starts sunset Fri `2027-01-22`, ends nightfall Sat `2027-01-23`. Linked: `WallArtGift`, `KiddushCup`, `TorahMantle`.
- `purim` — **Purim (14 Adar II 5787):** starts sunset Mon `2027-03-22`, ends nightfall Tue `2027-03-23`; **Ta'anit Esther:** `2027-03-22`; **Shushan Purim (Jerusalem):** Wed `2027-03-24`. *(5787 is a Hebrew leap year containing Adar I & Adar II.)* Linked: `Megillah`, `MegillahCase`, coupon `JUDAICA15`.
- `pesach` — **Pesach / Passover (15–22 Nisan 5787):** starts sunset Wed `2027-04-21`, ends nightfall Thu `2027-04-29` (Diaspora); Israel 7th day Wed `2027-04-28`. Linked: `SederPlate`, `KiddushCup`, `ChallahSet`, coupon `VAULT10`.
- `shavuot` — **Shavuot (6 Sivan 5787):** starts sunset Thu `2027-06-10`, ends nightfall Sat `2027-06-12` (Diaspora); Israel Fri `2027-06-11`. Linked: `SeferTorah`, `Inspection`, `TorahMantle`, campaign `TORAH-2026-01`.
- `rosh_hashanah` — **Rosh Hashanah (1–2 Tishrei 5788):** starts sunset Fri `2027-10-01`, ends nightfall Sun `2027-10-03`. Linked: `Shofar`, `Mezuzah`, `Tefillin`, `MezuzahCase`, `TallitTefillinBag`.
- `yom_kippur` — **Yom Kippur (10 Tishrei 5788):** starts sunset Sun `2027-10-10`, ends nightfall Mon `2027-10-11`. Linked: `TallitTzitzit`, `SiddurCover`, `TzedakahBox`, `Parochet`.
- `sukkot` — **Sukkot (15–21 Tishrei 5788):** starts sunset Fri `2027-10-15`, ends nightfall Fri `2027-10-22` (*Hoshanah Rabbah*). Linked: `EtrogBox`, `WallArtGift`, `MezuzahCase`.
- `shemini_atzeret_simchat_torah` — **Shemini Atzeret & Simchat Torah (22–23 Tishrei 5788):** starts sunset Fri `2027-10-22`, ends nightfall Sun `2027-10-24` (Diaspora; combined on `22 Tishrei` in Israel). Linked: `SeferTorah`, `TorahMantle`, `TorahHardCase`, `TorahCrown`, `TorahYad`, campaign `TORAH-2026-01`.
- `hanukkah` — **Hanukkah (25 Kislev 5788):** starts sunset Fri `2027-12-24`, ends nightfall Sat `2028-01-01`. *(Code comment note: 5787 Hanukkah ran Dec 4–12, 2026 — starting sunset Fri `2026-12-04` and ending nightfall Sat `2026-12-12`.)* Linked: `Hanukkiah`, `KiddushCup`, `TzedakahBox`, `SiddurCover`.
- Default enabled Store Seasonal Banners: `purim`, `pesach`, `rosh_hashanah`, `hanukkah`, `shemini_atzeret_simchat_torah`.

### Component & Engine Requirements
- **Upcoming Holiday Engine (`holidayService.ts`):** Compares system clock against the 5787–5788 schedule, displays live days-until countdown (`tabular-nums`), and rolls over gracefully after December 2027 (never displaying negative broken countdowns).
- **Israel vs. Diaspora Observance Toggle:** Clarifies Jerusalem *Shushan Purim* (`15 Adar II`) and Diaspora extra Yom Tov days for *Pesach*, *Shavuot*, *Sukkot*, and *Shemini Atzeret / Simchat Torah*.
- **Smart Storefront Banners (`SeasonalBanner.tsx`):** Compact, dismissible/collapsible VIP seasonal hero banner *(typo fixed from earlier draft)* appearing inside `MarketplaceView` and `JudaicaBoutiqueView` when a holiday is within `leadDaysBefore` (default example: `45 days` prior, configurable per banner, or manually previewed in Store Dashboard). Features holiday accent theme, custom uploaded banner photo (if set), one-click copy coupon pill, and deep-link CTA straight to matching categories.
- **Holiday Planning Cards (`HolidayCalendarView.tsx`):** Hebrew date, Gregorian date range, cultural/ritual focus, **Suggested Order-By Lead Time** reminder (especially helpful for made-to-order embroidery/engraving & international Israel↔Georgia/US/EU shipping), live matching in-app products grid, and **`Generate Promo in AI Bot`** button pre-loading `holiday_promo` into `MarketingBotView`.
- **Store Dashboard Addition:** Activate sub-tab **`Seasonal Banners & Holiday Manager`** (enable/disable banners, edit Headline/Subtitle/CTA, attach custom uploaded banner photo, link promo coupon, configure `leadDaysBefore`, live preview, jump to AI Bot).
