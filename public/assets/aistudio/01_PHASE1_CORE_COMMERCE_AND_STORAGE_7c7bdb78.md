# KedushaVault — Phase 1 Specification: Core Foundation, Commerce, Store Dashboard, Judaica Boutique & Media Storage (Modules A, B, C, D, E, J, L, N)

> **Integrity Note:** All 14 Judaica Boutique items (`JD-201`–`JD-214`) below have their complete original USD prices and customization fees restored accurately (fixing the earlier `$`-stripping damage).

---

## 1. Phase 1 Seed Demo Data (`src/data/seedData.ts`)

### 1.1 Default Demo Store Profile
- `store-1` (`slug`: `sofer-yerushalayim`) — *Sofer Yerushalayim Gallery* (`Jerusalem & Bnei Brak`), verified badge, platform fee demo setting `4%`, WhatsApp/Telegram contact placeholders.

### 1.2 STaM Seed Items (`department: 'stam'`, `certificateKind: 'stam_kashrut'`)
1. **`KV-101`** — *Mehudar Mezuzah Scroll (15cm)*
   - Seller: `Sofer Yerushalayim` | Category: `Mezuzah` | Price: `$180` USD | Stock: `4`
   - Hash: `0x9f8a...4b2e` (plus full 64-char hex digest via `crypto.ts`) | Certified: `true`
   - Script/Details: Beit Yosef script on klaf, inspected manually and digitally.
2. **`KV-102`** — *Tefillin Gassot — Arizal Script*
   - Seller: `Beit HaSofer Bnei Brak` | Category: `Tefillin` | Price: `$1,450` USD | Stock: `2`
   - Hash: `0x3c1d...8e7a` | Certified: `true`
3. **`KV-103`** — *Megillat Esther — 21 Lines HaMelech*
   - Seller: `Keter STaM Studio` | Category: `Megillah` | Price: `$2,300` USD | Stock: `1`
   - Hash: `0x7a4f...1c9d` | Certified: `true`
4. **`KV-104`** — *Sefer Torah Inspection & Registry Mint*
   - Seller: `Mishmeret STaM Lab` | Category: `Inspection` | Price: `$320` USD | Stock: `10`
   - Hash: computed deterministically via `crypto.ts` | Certified: `true`

### 1.3 Judaica Boutique Seed Catalog (`department: 'judaica'`, `certificateKind: 'judaica_artisan_hallmark'`)
Initialize `mediaAssetIds: []` so cards gracefully render crisp inline SVG artwork until merchants upload real photos. Compute deterministic SHA-256 hashes via `crypto.ts`. Label all prices, hallmarks, customization fees, and lead times as illustrative demo data.

1. **`JD-201`** — *Royal Velvet Sefer Torah Mantle (Me'il)* — Group: `torah_synagogue` — Category: `TorahMantle` — Material: `velvet_silk` — Tradition: `ashkenazi` — Price: **`$1,650` USD** — Custom: `embroidery` (**`+$140` USD** demo fee) — `madeToOrder: true`, lead time `14–21 days` — Dimensions: `82 × 42 cm` (customizable) — Store: `store-1`
2. **`JD-202`** — *Sephardic Carved Wood & Silver Sefer Torah Case (Tik)* — Group: `torah_synagogue` — Category: `TorahHardCase` — Material: `olive_wood` — Tradition: `sephardi_mizrahi` — Price: **`$4,800` USD** — Custom: `engraving` (**`+$180` USD** demo fee) — `madeToOrder: true` — Store: `store-1`
3. **`JD-203`** — *Filigree 925 Sterling Silver Megillah Case* — Group: `cases_covers` — Category: `MegillahCase` — Material: `sterling_925` — Hallmark: `925 Sterling (Demo)` — Price: **`$640` USD** — Custom: `engraving` (**`+$45` USD** demo fee) — Stock: `3` — Seasonal: `purim` — Compatible scroll: `21–32 cm` — Store: `store-1`
4. **`JD-204`** — *Hand-Carved Olive Wood & Brass Megillah Case* — Group: `cases_covers` — Category: `MegillahCase` — Material: `olive_wood` — Price: **`$195` USD** — Custom: `engraving` (**`+$25` USD** demo fee) — Stock: `6` — Seasonal: `purim` — Store: `store-1`
5. **`JD-205`** — *Jerusalem Stone & Anodized Mezuzah Case (15cm)* — Group: `cases_covers` — Category: `MezuzahCase` — Material: `jerusalem_stone` — Tradition: `modern_universal` — Price: **`$95` USD** — Custom: `none` — Stock: `14` — Compatible scroll: `15 cm` (pairs with `KV-101`!) — Store: `store-1`
6. **`JD-206`** — *Embroidered Velvet Tallit & Tefillin Bag Set* — Group: `cases_covers` — Category: `TallitTefillinBag` — Material: `velvet_silk` — Tradition: `modern_universal` — Price: **`$210` USD** — Custom: `embroidery` (**`+$38` USD** demo fee) — Stock: `8` — Store: `store-1`
7. **`JD-207`** — *925 Sterling Silver Torah Crown, Rimonim & Yad Set* — Group: `torah_synagogue` — Category: `TorahCrown` — Material: `sterling_925` — Hallmark: `925 Sterling (Demo)` — Price: **`$5,400` USD** — Custom: `engraving` (**`+$95` USD** demo fee) — Stock: `1` — Store: `store-1`
8. **`JD-208`** — *Custom Aron HaKodesh Ark Curtain (Parochet)* — Group: `torah_synagogue` — Category: `Parochet` — Material: `velvet_silk` — Price: **`$2,950` USD** — Custom: `embroidery` (**`+$220` USD** demo fee) — `madeToOrder: true`, lead time `21–30 days` — Store: `store-1`
9. **`JD-209`** — *Hammered Silver Kiddush Cup & Shabbat Candlesticks Set* — Group: `shabbat_havdalah` — Category: `KiddushCup` — Material: `silver_plated` — Price: **`$340` USD** — Custom: `engraving` (**`+$30` USD** demo fee) — Stock: `5` — Seasonal: `shabbat` — Store: `store-1`
10. **`JD-210`** — *Artisan Brass & Crystal Havdalah Set (4-Piece)* — Group: `shabbat_havdalah` — Category: `HavdalahSet` — Material: `brass_pewter` — Price: **`$260` USD** — Custom: `none` — Stock: `7` — Seasonal: `shabbat` — Store: `store-1`
11. **`JD-211`** — *Heirloom Silver-Tone Hanukkiah (Menorah)* — Group: `holidays` — Category: `Hanukkiah` — Material: `sterling_925` — Hallmark: `925 Sterling (Demo)` — Price: **`$890` USD** — Custom: `engraving` (**`+$40` USD** demo fee) — Stock: `3` — Seasonal: `hanukkah` — Store: `store-1`
12. **`JD-212`** — *Hand-Painted Pesach Seder Plate & Silk Matzah Cover* — Group: `holidays` — Category: `SederPlate` — Material: `ceramic` — Price: **`$245` USD** — Custom: `embroidery` (**`+$35` USD** demo fee) — Stock: `4` — Seasonal: `pesach` — Store: `store-1`
13. **`JD-213`** — *Olive Wood & Leather Travel Etrog Box* — Group: `holidays` — Category: `EtrogBox` — Material: `olive_wood` — Price: **`$135` USD** — Custom: `engraving` (**`+$25` USD** demo fee) — Stock: `9` — Seasonal: `sukkot` — Store: `store-1`
14. **`JD-214`** — *Fine Leather Siddur & Chumash Gift Cover Set* — Group: `everyday_gifts` — Category: `SiddurCover` — Material: `genuine_leather` — Price: **`$115` USD** — Custom: `engraving` (**`+$20` USD** demo fee) — Stock: `11` — Seasonal: `wedding` — Store: `store-1`

### 1.4 Seed Store Coupons
- `VAULT10` — `10%` off, min order `$150` USD, active
- `SHALOM25` — `$25` USD fixed off, min order `$100` USD, active
- `JUDAICA15` — `15%` off, min order `$250` USD, active

### 1.5 Initial Escrow Deal (Parity with Original `KedushaVault.jsx`)
- `ESC-8841` — *Mehudar Mezuzah Scroll (15cm)* — `$180` USD — Status: `inEscrow` — Hash: `0x9f8a...4b2e` — attached demo insurance quote preview slot (`standard`, `domestic_il`, clearly marked simulated when Phase 2 activates).

### 1.6 Baseline Demo Dashboard Figures (Parity with Original `KedushaVault.jsx`)
- Historical completed seller volume baseline: **`$18,450` USD** (demo baseline, split visually across STaM & Judaica + newly completed deals)
- Historical buyer spend baseline: **`$1,630` USD** (demo baseline + newly completed deals)
- Trust Score: **`99.4%`** (demo metric)

---

## 2. Detailed Module Specifications

### Module A — STaM Marketplace (`MarketplaceView.tsx` + `PublicStorefrontModal.tsx`)
- Mobile top switcher pill: **`STaM Sacred Scrolls`** | **`Judaica Boutique`** (adds `Holiday Calendar` in Phase 2).
- Dynamic `SeasonalBanner` mount point (wired live in Phase 2).
- Premium obsidian-gradient VIP vault intro banner showcasing verified catalog count, active escrow protection badge, **Judaica Boutique CTA (`Browse Torah Mantles, Cases & Judaica`)**, Sefer Torah campaign teaser CTA (activates live in Phase 3), and quick action buttons (`Open Registry`, plus `Verify Certificate via OCR` in Phase 2).
- Search bar filtering across item title, seller name, ID, category, and hash.
- Horizontal scrollable STaM category filter chips (`All`, `Mezuzah`, `Tefillin`, `Megillah`, `SeferTorah`, `Inspection`).
- Responsive card grid (`1` col mobile, `2` cols tablet, `3` cols desktop) displaying:
  - **Uploaded primary cover photo** (when present) or crisp SVG artwork fallback
  - Subtle antique-gold VIP ring for items ≥ `$1,000` USD
  - Category badge + Certified/Verified shield badge + Stock badge (`In Stock` / `Low Stock` / `Reserved`)
  - Title, **clickable Store/Seller link** opening `PublicStorefrontModal`, concise script/spec metadata
  - Monospace hash snippet (click to jump straight to Registry verification for that item)
  - Price converted live to active currency + optional insurance estimate slot
  - **Smart cross-sell hint**: on `KV-101` Mezuzah Scroll → `"Pair with a matching Mezuzah Case"` jumping directly into Judaica Boutique filtered to `MezuzahCase`; on `KV-103` Megillah → `"Pair with a Megillah Case"` filtered to `MegillahCase`
  - Action buttons: `Details` and `Buy via Escrow` (+ `Inspect AR/VR` hook ready for Phase 2)
- **Item Detail Modal:** Interactive **photo gallery carousel** (real uploaded images + thumbnail strip, fallback SVG), full specs, inspection/certification summary, **Promo Coupon Code** input (validating `VAULT10`, `SHALOM25`, `JUDAICA15`, or custom merchant coupons live), provenance count, Watchlist toggle (heart/bookmark), `Verify in Registry`, and `Buy via Escrow`.
- **`PublicStorefrontModal.tsx`:** Buyer-facing public view of a vendor's branded shop with **uploaded store logo & hero banner**, verified credentials, accent theme, WhatsApp/Telegram contact links, and tabs for `STaM` / `Judaica` (+ `Sefer Torah Campaigns` in Phase 3).
- Clicking `Buy via Escrow` creates a new `ESC-XXXX` deal with `inEscrow` status, persists to `localStorage`, appends an initial audit log entry, shows a localized toast notification with deal ID, and offers quick navigation to Escrow.

### Module B — Escrow System (`EscrowView.tsx`)
- Intro banner explaining how funds stay locked until buyer inspection and confirmation (`Simulated Local Escrow` badge).
- Status filter pills (`All`, `Active`, `Completed`, `Disputed`) + Department filter (`All`, `STaM`, `Judaica`).
- Deal card for each escrow transaction with visual **Lifecycle Progress Stepper**:
  1. `inEscrow` (Funds Locked)
  2. *(Optional for customized Judaica)* **Custom Proof Badge** (`Pending Design Proof` → `Proof Approved` → `In Production` → `Ready to Ship`)
  3. `shipped` (In Transit + tracking number + insurance policy badge slot)
  4. `inspection` (Delivered / Buyer Inspection Window)
  5. `completed` (Funds Released to Seller)
  - Side branch: `disputed` (Escrow Frozen — Review Open) / `refunded`
- Supports **both** single STaM scroll deals AND multi-item Judaica cart bundle deals (displaying expandable `bundleItems[]` + attached embroidery/engraving spec sheet!).
- Interactive state transitions:
  - **Approve Custom Proof** (buyer/demo button when `pending_proof`)
  - **Mark Shipped** (tracking code input + Phase 2 insurance tier selector seam)
  - **Confirm Delivery (Start Inspection)**
  - **Release Funds** (inline confirmation prompt before transitioning to `completed`; credits net payout after configurable platform fee into Store Dashboard ledger)
  - **Open Dispute** (inline reason input in Phase 1; upgrades cleanly to `DisputeProtocolModal` in Phase 2)
  - **Resolve Dispute** (demo arbitrator buttons: `Release to Seller` or `Refund Buyer`)
- Expandable **Audit Log Timeline** displaying every timestamped state transition, coupon applied, proof confirmation, tracking event, insurance snapshot, and ruling hash.

### Module C — Blockchain Authenticity Registry (`RegistryView.tsx`)
- Verification search input supporting Item ID (`KV-101`, `JD-203`), short hash (`0x9f8a`), full SHA-256 hash (+ `TORAH-KV-...` in Phase 3).
- Filter pills (`All Records`, `STaM Kashrut`, `Judaica Artisan/Hallmark`, [+ `Torah Dedications` in Phase 3]).
- Prominent `Scan Certificate (OCR + AI Check)` seam button (activates live in Phase 2).
- Live verification status card (`Verified Record Found` in emerald vs `Record Not Found` in slate/rose).
- **Strict Separation Rule:** Clearly display whether a verified record is a **Halachic STaM Scribe Certificate** OR a **Judaica Material/Artisan Provenance Record** (never mislabeling a silver Kiddush cup or velvet mantle as scribe-written STaM!).
- **Provenance Timeline:** Chronological custody/certification/media-upload events with actor, date, notes, and event hash.
- **Digital Certificate Modal:** Luxury obsidian-and-gold framed printable card view showing item title, ID, seller, authority/artisan, material hallmark or OCR status, full SHA-256 hash, Copy Hash button, custom SVG authenticity seal, and `Print Certificate` button (`window.print()` styled cleanly).
- Explicitly state in UI that demo hashes are computed locally via SHA-256 (`Simulated Ledger`) and ready to anchor to a real blockchain smart contract or verifiable log in production.

### Module D — Buyer Hub (`DashboardView.tsx`)
- On mobile, hosts the clean switcher: **`Buyer Hub` | `Store Dashboard` | `AI Bot`** (desktop also has direct top navigation tabs).
- Compact KPI cards dynamically derived from live state (plus labeled demo baseline totals): Total Spend (`$1,630` USD demo baseline + newly completed deals), Active Escrow Deals, Completed Deals, Trust Score (`99.4%` demo metric).
- **Buyer View sections:**
  - Active & completed STaM + Judaica orders (click to inspect in Escrow)
  - Saved / Watchlist items
  - **Saved Custom Personalizations** summary
  - **My Certificates Vault** (STaM Authenticity + Judaica Artisan/Hallmark certificates, clickable to reopen printable modals; adds Torah Dedication certificates in Phase 3)
  - OCR verification check history slot (Phase 2)

### Module E — AI Marketing Bot (`MarketingBotView.tsx`)
- Clean interactive campaign generator supporting source modes:
  1. **STaM Listing** (auto-populates title, price in active currency, hash, Kashrut verified badge, insured escrow line, active coupon if toggled)
  2. **Judaica Product** (material/hallmark, custom embroidery/engraving CTA, gift-wrapping note, seasonal holiday tags: `Shabbat`, `Purim / Megillah Cases`, `Pesach / Seder`, `Hanukkah / Menorahs`, `Wedding & Synagogue Gifts`)
  3. **Custom Message** input
  4. *(Extended cleanly in Phase 2/3 for Holiday Calendar Campaigns, Sefer Torah Campaigns, Tzedakah Appeals, and Ceremony Services)*
- Controls: Target Channel (`Telegram`, `WhatsApp`, `Instagram`, `Facebook`), Output Language (`KA`, `EN`, `HE` independent of UI language), Tone (`Trust & Certification`, `Concise Alert`, `Detailed Listing`).
- **Dual Execution Mode (`src/services/marketingService.ts`):**
  - Default deterministic multi-language copy generator using structured templates and live item fields (price, hash, escrow guarantee line, localized hashtags, `https://kedushavault.app/item/{id}` deep link).
  - Optional live Gemini API adapter (`VITE_GEMINI_API_KEY` or server proxy endpoint `VITE_MARKETING_API_URL`) clearly warning users not to expose private production keys in client builds and seamlessly falling back to local template generation on error or when unconfigured.
- Output Panel: Channel-styled preview bubble (e.g., Telegram), one-click **Copy Text** with toast, toggleable **Telegram Bot API JSON Payload** preview (`chat_id`, `text`, `parse_mode`, `reply_markup` inline button), and persisted **Campaign History** (re-copy or delete).

### Module J — Dedicated Store / Shop Management Dashboard (`StoreDashboardView.tsx` + `src/services/storeService.ts`)
A full, authoritative merchant control center with clean internal sub-tabs:
1. **Overview & Analytics:**
   - KPI cards (`tabular-nums`): Gross Sales with **Department Breakdown (`STaM` / `Judaica` [+ `Torah Fund` in P3])**, Funds Held in Escrow, Available Net Payout (after configurable platform fee `%`), Active Listings, Pending Custom Proofs, Total Uploaded Media Storage used.
   - Crisp inline **SVG Revenue Stacked Bar Chart** (7-period demo trend + newly completed orders reflected live).
   - Quick Actions row (`+ New STaM Item`, `+ New Judaica Product`, `+ Create Coupon`, `Preview Public Storefront`, plus Phase 2/3 shortcuts).
2. **Store Profile & Branding:**
   - Edit Store Name, URL slug (`kedushavault.app/store/{slug}`), Tagline, Bio, Location, Credentials, WhatsApp/Telegram contacts, Accent Theme (`Indigo & Gold`, `Emerald & Gold`, `Obsidian & Silver`), Operating Hours.
   - **Real Store Logo & Hero Banner Uploaders** (`MediaUploadManager` wired to `store_logo` & `store_banner`).
   - Live **`Preview Public Storefront`** button launching `PublicStorefrontModal`.
3. **Dual-Department Catalog & Inventory Manager (CRUD):**
   - Filter by Department (`All`, `STaM`, `Judaica`), Category, Stock Status, Search.
   - **Create / Edit Listing Modal** with Department toggle (`STaM Scroll` | `Judaica Ceremonial Item`) AND embedded **Multi-Image Product Gallery Uploader (`MediaUploadManager`)** allowing up to `6` real photos per product with primary cover selector, reorder, alt caption, and instant compression:
     - For `STaM`: Script style, Kashrut certifier (+ optional `Pre-fill via Certificate OCR` hook for Phase 2).
     - For `Judaica`: Group, Subcategory, Material, Hallmark/Grade, Tradition, Made-to-Order toggle, Lead time, Allowed Customization (`none` / `embroidery` / `engraving` / `both`) + customization & gift wrap fees, seasonal tag.
   - Quick actions: Edit, Duplicate, Stock/Status toggle (`available`, `lowStock`, `reserved`, `sold`, `draft`), Inspect in Registry, **Promote via AI Marketing Bot**.
   - Submitting a brand-new listing automatically computes a **real SHA-256 hash**, publishes to Marketplace/Judaica, and appends a genesis provenance event to the Registry.
4. **Orders & Fulfillment Queue:**
   - Unified STaM + Judaica bundle orders showing buyer, coupon discount, insurance tier, **Custom Embroidery/Engraving Spec preview & Proof Workflow actions** (`Send Proof` → `Mark Proof Approved` → `Start Production` → `Ready to Ship`), Tracking Number input, **Mark Shipped**, **Open Dispute**, and clean printable **Packing Slip** (including exact Hebrew/Georgian/English custom text & dimensions for workshop staff).
5. **Financial Ledger & Payouts:**
   - Itemized table reconciling every order: `Department` badge (`STaM` / `Judaica`), Gross Amount, Coupon Discount, Configurable Platform Fee (`%`), Net Amount, Status (`Held in Escrow` / `Released` / `Refunded`), and **Export CSV** button (`src/utils/csvExport.ts`) downloading a clean UTF-8 CSV ledger file.
   - Payout Settings summary (`Simulated Payout Ledger — ready for Stripe Connect / bank settlement API`).
6. **Coupons & Promotions:**
   - Create, toggle active/inactive, and delete discount codes (`percent` or `fixed_usd`, min order USD, max uses, expiry date) — live across STaM checkout & Judaica Cart Drawer.
7. **Store Settings & Storage Config:**
   - Configurable Platform Fee `%` (demo simulator slider/input updating ledger math immediately), Default Shipping Region, Buyer Inspection Window (days), Auto-include Insurance Preview toggle, **Media Storage Backend Card** (displays active mode: `Local IndexedDB (Demo)` vs `Supabase Storage` vs `Firebase Storage`, used local storage quota, copy-ready SQL/Rules quick-view modal referencing `docs/storage/`), and **Reset Demo Data** button.
*(Phase 2 adds tab: Seasonal Banners & Holiday Manager; Phase 3 adds tab: Torah Campaigns Manager.)*

### Module L — Judaica Boutique & Ceremonial Goods Department (`JudaicaBoutiqueView.tsx` + `PersonalizationStudio.tsx` + `JudaicaCartDrawer.tsx` + `src/services/judaicaService.ts`)
1. **Department Hero & Quick Category Tiles:** Obsidian/champagne-gold boutique header featuring quick-jump tiles (*Torah Dressing & Synagogue Klei Kodesh*, *Megillah & Mezuzah Cases*, *Shabbat Table*, *Holiday Essentials*) and direct shortcut to the **Shopping Bag**.
2. **Full 5-Group Judaica Taxonomy (26 subcategories):**
   - **`torah_synagogue` (*Klei Kodesh*):** Sefer Torah Mantles (*Me'il*), Sephardic Hard Torah Cases (*Tik*), Crowns (*Keter*), Finials (*Rimonim*), Breastplates (*Tas*), Pointers (*Yad*), Binders (*Gartel/Wimpel*), Ark Curtains (*Parochet*), *Bimah* & *Amud* Covers.
   - **`cases_covers`:** Megillah Cases (Silver, Olive Wood, Leather, Filigree), Mezuzah Cases (Stone, Aluminum, Classic, Weatherproof), Tallit & Tefillin Bag Sets.
   - **`shabbat_havdalah`:** Kiddush Cups, Shabbat Candlesticks, Havdalah Sets, Challah Boards/Covers/Knives, *Netilat Yadayim* Cups.
   - **`holidays` (*Chagim*):** Hanukkiot/Menorahs, Pesach Seder Plates & *Matzah* Covers, *Etrog* Boxes, *Shofarot*, Purim essentials.
   - **`everyday_gifts`:** *Tallitot*, *Tzitzit*, *Kippot*, Leather *Siddur/Chumash* Covers, *Tzedakah* Boxes, Wedding/*Chuppah* Gifts, Wall Plaques & Judaica Art.
3. **Smart Judaica Filters & Sorting:** Search across title, SKU, material, vendor, and compatible scroll size. Facet filters (collapsible clean bottom-sheet on mobile, sidebar/bar on desktop): **Material**, **Tradition / Style**, **Availability** (`In Stock` / `Made-to-Order`), **Customizable Only** (`Embroidery` / `Engraving`), **Holiday Season Tag** (`Purim`, `Pesach`, `Hanukkah`, `Rosh Hashanah`, `Sukkot`, `Shabbat`, `Wedding`), and **Sort** (`Featured`, `Price: Low → High`, `Price: High → Low`).
4. **Rich Product Cards:** Display **real uploaded cover photo** (or bespoke inline SVG craft illustration tailored to `artworkVariant` — velvet mantle with crown motif, filigree Megillah case, angled Mezuzah case, Kiddush goblet, 9-branch Hanukkiah, *Parochet* curtain; zero broken external URLs!), Store link (`PublicStorefrontModal`), Material/Hallmark badge (`925 Sterling (Demo)`), `Made-to-Order` / `In Stock` pill, `Embroidery Available` / `Engraving Available` badge, converted price (`tabular-nums`), and quick actions: `Customize / Details`, `Add to Bag` (+ `AR/VR Inspect` in Phase 2).
5. **Interactive Personalization Studio (`PersonalizationStudio.tsx`):**
   - **Embroidery Mode** (mantles, *Parochet*, *Bimah* covers, Tallit/Tefillin bags, *Matzah* covers): Fabric Color swatches (`Midnight Navy`, `Royal Burgundy`, `Ivory Cream`, `Deep Emerald`, `Obsidian Black`), Thread Color (`Antique Gold`, `Sterling Silver`, `Pure White`, `Royal Blue`), Dedication Text (Hebrew/Georgian/English), Font Style (`classic_hebrew`, `traditional_script`, `modern_sans`), Custom Dimensions (`Height × Diameter/Width` cm) — updating a **live dynamic SVG preview plaque** instantly!
   - **Engraving Mode** (Megillah cases, hard Torah cases, Kiddush cups, *Yad*, *Etrog* boxes, Hanukkiot, *Siddur* covers): Engraving Text, Font Style, live metallic plaque preview.
   - **Gift Wrap & Dedication Card** checkbox with optional message.
   - Transparent **Base Price + Customization Fee + Gift Wrap Fee = Line Total** + updated estimated lead time (demo estimates).
   - Actions: `Add Customized Item to Bag` OR `Buy Now via Escrow`.
6. **Multi-Item Judaica Cart Drawer (`JudaicaCartDrawer.tsx`):**
   - Slide-over drawer anchored safely to logical `end-0` for RTL.
   - Quantity `+/-` steppers, remove button, thumbnail, expandable summary of custom embroidery/engraving spec & gift card note.
   - **Store Coupon Input** (validates `VAULT10`, `SHALOM25`, `JUDAICA15`, or merchant coupons live).
   - Shipping corridor / insurance estimate seam (Phase 2 upgrades to full `InsuranceCalculator`).
   - **Buyer Name** input + **`Checkout via Escrow (Demo)`** button: creates one bundled `ESC-XXXX` deal containing `bundleItems[]` and `customProofStatus: 'pending_proof'` (if any item is customized), logs audit entry, persists to `localStorage`, decrements stock, routes into Escrow AND Store Dashboard fulfillment queue.

### Module N — Real Store Media Upload Block + Supabase / Firebase Storage Schemas (`MediaUploadManager.tsx` + `src/services/mediaService.ts` + `src/utils/imageProcessor.ts` + `src/utils/indexedDbMedia.ts` + `docs/storage/`)
1. **Interactive `MediaUploadManager.tsx` Component:**
   - Drag-and-drop on desktop AND native mobile photo picker / camera capture (`accept="image/jpeg,image/png,image/webp"`, plus `application/pdf` strictly when `purpose === 'certificate_scan'`).
   - Strict client-side validation: Allowed MIME types only, max raw input size **`10 MB`** (configurable), max gallery items per product **`6`**. Localized error messages.
   - **Automatic Image Optimization (`src/utils/imageProcessor.ts`):** Offscreen `<canvas>` resize (max edge **`1600px`** for product/banner images, **`1920px`** for certificates, **`512px`** for store logos), converts to crisp `WebP` (fallback `JPEG` at ~`0.82` quality), strips EXIF metadata via re-encoding, computes real **SHA-256 digest** of processed blob, shows before/after byte savings (e.g., `4.2 MB → 210 KB`).
   - Gallery Management Controls: Progress indicator per file, **Set as Primary Cover**, move **Earlier / Later** (RTL-safe), optional caption/alt text input, lightbox full preview, Delete (cleans active provider + IndexedDB).
   - Visibility Badge: **`Public Catalog Bucket`** (product photos, logos, banners) vs. **`Private Protected Vault`** (certificate scans & dispute evidence).
2. **Pluggable `mediaService.ts` Adapter (`VITE_STORAGE_PROVIDER`):**
   - `local` (Default Demo Mode): Persists compressed blobs inside browser **IndexedDB** (`src/utils/indexedDbMedia.ts`) with proper `URL.revokeObjectURL` cleanup — works offline with zero accounts/keys, survives reloads on the same device, labeled `Stored locally in this browser (Demo Mode)`.
   - `supabase`: Clean `uploadToSupabase()`, `getSignedUrlFromSupabase()`, `deleteFromSupabase()` functions matching bucket paths:
     - Public `kedushavault-public`: `{authUid}/stores/{storeId}/logo/{assetId}.webp`, `{authUid}/stores/{storeId}/banner/{assetId}.webp`, `{authUid}/stores/{storeId}/items/{itemId}/{assetId}.webp`, `{authUid}/stores/{storeId}/campaigns/{campaignId}/{assetId}.webp`
     - Private `kedushavault-private`: `{authUid}/certificates/{ocrId}/{assetId}.webp`, `{authUid}/disputes/{dealId}/{assetId}.webp`
     - Never expose Supabase `service_role` / secret keys in client Vite env vars — use only `VITE_SUPABASE_URL` + publishable/anon key + authenticated session RLS.
   - `firebase`: Clean `uploadToFirebase()` and `deleteFromFirebase()` targeting `/stores/{ownerUid}/{storeId}/public/...`, `/private/{ownerUid}/certificates/...`, `/private/{ownerUid}/disputes/...`.
3. **Storage Deliverables (included verbatim in this package under `docs/storage/`):**
   - `docs/storage/supabase-storage.sql`
   - `docs/storage/firebase-storage.rules`
