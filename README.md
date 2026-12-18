# KedushaVault — Full Platform (Phases 1–4 · Modules A–Z)

**KedushaVault** is a multi-department STaM & luxury Judaica marketplace, escrow protection vault, cryptographic SHA-256 provenance registry, Sefer Torah commissioning & crowdfunding platform, synagogue Gabbai portal, and installable offline-ready PWA.

## Implemented Modules (A–Z)
- **Phase 1 (Modules A–E, J, L, N):** STaM Marketplace, Escrow Protection Vault, SHA-256 Authenticity Registry, Buyer Hub, AI Marketing & Telegram Bot, Dual-Department Store Dashboard, Luxury Judaica Boutique + Live Personalization Studio + Bag Drawer, and IndexedDB Media Upload Adapter with Supabase/Firebase storage schemas.
- **Phase 2 (Modules F–I, M):** Certificate OCR + Private Vault (`CertificateOcrModal`), Value-Based Shipping Insurance Calculator, AR/VR Optical Loupe & 3D Box Inspection Viewer, 5-Stage Halachic Dispute Protocol (`DisputeProtocolModal`), and Verified 5787–5788 Jewish Holiday Calendar + Israel/Diaspora toggle + Holiday Banner Manager.
- **Phase 3 (Modules K, O, P, Q, R, S):** Sefer Torah Crowdfunding & Dedication (`304,805` letters / `54` parshiyot / `245` columns), Role-Based Personal Business ERP (`Sofer` / `Store` / `Reseller`), No-Code Custom Fields & Product Type Builder, Maaser Kesafim `10% / 20%` Ledger & Transfers, Privacy-Masked Community Tzedakah Appeals Hub, and Hachnasat Sefer Torah Ceremony Services Marketplace.
- **Phase 4 (Modules T–Z):**
  - **Module T:** STaM Manuscript AI/CV Pre-Check (`ManuscriptCheckModal` + `VITE_MANUSCRIPT_CHECK_URL` FastAPI seam + mandatory non-*Magiah* Halachic disclaimer).
  - **Module U:** Home/Synagogue Kedusha Lifecycle, printable QR/NFC Vault Cards, Halachic Check Reminders (*Shulchan Aruch* YD `291:1`, *Rambam* STaM `5:9`, OC `39:10`), and Gemach Replacement Loan Desk.
  - **Module V:** Full Sefer Torah Commissioning Contract (*Shtar Hazmana*), 245-Column Photo Journal, 5-Book Tranche Escrow + 30-Day Unchecked Rule Warning/Action + Hand-Carry Courier Guidance + 1-Year Lifecycle Sync.
  - **Module W:** Sofer/Magiah Credential Passports + Handwriting Specimen Comparison, programmatic `canAssignInspector` Conflict-of-Interest Lock, Stolen/Duplicate Hash Registry, Masked Pre-Escrow Chat, and Scheduled Live Video Inspections.
  - **Module X:** Israel 2026 *Terumot Yisrael* Section 46 (`35%` credit estimator & `מספר רישום` placeholder) & US `501(c)(3)` Draft Receipt Adapter (`Demo Preview — NOT an Official Tax Receipt`), plus 5-route Cross-Border Customs/VAT Checklist & Printable Commercial Invoice Preview.
  - **Module Y:** VIP Open/Sealed-Bid Auctions & Make-an-Offer negotiation auto-creating locked `ESC-XXXX` Escrow deals, `Illustrative Demo Comps` SVG chart, and Multi-Party Split Payouts & Consignment Simulator with Auto-Maaser `10%` sync into Module Q.
  - **Module Z:** Synagogue Gabbai Portal (`2/2` distinct Gabbai + Treasurer Multi-Sig approval lock for communal deals `≥ $1,000`), Independent Specialists Directory, Digital Heirloom Vault (`SHA-256` generational handover linked to Registry provenance), Tri-Lingual KA/EN/HE Transliterated + Voice Search, Installable Offline PWA (`public/manifest.webmanifest` + Workbox Service Worker), and Live `NotificationCenterDrawer`.

## Tech Stack
- React 19 + TypeScript + Vite 8 + `vite-plugin-pwa`
- Tailwind CSS v4 + `lucide-react`
- Web Crypto API (`SHA-256`) for deterministic provenance, audit, and heirloom handover digests
- Browser `IndexedDB` + `localStorage` offline demo persistence
- Tri-Lingual Localization: **Georgian (`KA`, default)**, **English (`EN`)**, and **Hebrew (`HE`, strict RTL via logical CSS utilities)**
- Multi-Currency Display: **USD (`$`)**, **ILS (`₪`, fallback `3.65`)**, **GEL (`₾`, fallback `2.75`)**

## Local Development & Verification
```bash
npm install
npm run dev
npm run lint
npm run build
```

## Production Integration Roadmap (Module by Module)
- **Database & Auth (`storageService.ts`, `storeService.ts`):** Connect Supabase Postgres / Firebase Firestore with RBAC & WebAuthn/OAuth Synagogue Multi-Sig verification (Module Z).
- **STaM Computer Vision (`manuscriptCheckService.ts`):** Point `VITE_MANUSCRIPT_CHECK_URL` to the `mezuzah_checker` FastAPI microservice (YOLO/OpenCV line segmentation + letter-touch classification); all automated results remain non-binding pre-checks requiring a certified human *Magiah*.
- **Payments, Escrow & Split Payouts (`escrowService.ts`, `auctionService.ts`):** Connect Stripe Connect multi-party split payouts / licensed escrow agent webhooks and scheduled consignment settlements.
- **Tax & Customs Compliance (`complianceService.ts`):** Connect Amuta CRM to Israel Tax Authority *Terumot Yisrael* (`מספר רישום`) allocation API (effective 2026), IRS 501(c)(3) substantiation workflows, and licensed customs broker tariff/VAT clearance APIs.
- **Cryptographic Registry (`registryService.ts`):** Anchor SHA-256 provenance, stolen-scroll revocation alerts, and generational heirloom handover digests to an L2 smart contract (Polygon / Ethereum).
- **Storage & AI Bot (`mediaService.ts`, `marketingService.ts`):** Switch `VITE_STORAGE_PROVIDER` to `supabase` (`docs/storage/supabase-storage.sql`) or `firebase` (`docs/storage/firebase-storage.rules`), and set `VITE_MARKETING_API_URL` + `GEMINI_API_KEY` server-side.
