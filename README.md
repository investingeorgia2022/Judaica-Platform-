# KedushaVault — Phase 1 (Core Foundation, Commerce, Store Dashboard, Judaica Boutique & Media Storage)

**KedushaVault** is a private-vault marketplace, luxury Judaica boutique, cryptographic authenticity registry, escrow protection platform, and merchant storefront suite for STaM sacred scrolls and ceremonial goods.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 + `lucide-react`
- Web Crypto API (`SHA-256`) for deterministic provenance and certificate digests
- Browser `IndexedDB` + `localStorage` offline demo persistence with pluggable Supabase & Firebase Storage adapters
- Full Tri-Lingual Localization: **Georgian (`KA`, default)**, **English (`EN`)**, and **Hebrew (`HE`, strict RTL via logical CSS properties)**
- Multi-Currency Display: **USD (`$`)**, **ILS (`₪`, fallback `3.65`)**, **GEL (`₾`, fallback `2.75`)**

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Type Check
```bash
npm run lint
npm run build
```

## GitHub & Vercel Deployment
1. Push the repository to GitHub (`git init && git add . && git commit -m "Phase 1 KedushaVault" && git push`).
2. Import the repository in **Vercel** (framework preset: `Vite`, build command: `npm run build`, output directory: `dist`).
3. `vercel.json` handles SPA client-side fallback routing automatically.
4. Set optional `VITE_*` variables in Vercel Project Settings (leave unset to run in offline Demo Mode).

## Switching Media Storage (`local` → `supabase` or `firebase`)
1. **Default (`VITE_STORAGE_PROVIDER=local`)**: Compressed WebP/JPEG images and PDFs are stored directly in the user's browser `IndexedDB` (`kedushavault_media_v1`). No external keys or accounts required.
2. **Supabase Storage (`VITE_STORAGE_PROVIDER=supabase`)**:
   - Run `docs/storage/supabase-storage.sql` inside your Supabase SQL Editor to provision `kedushavault-public` and `kedushavault-private` buckets + RLS policies.
   - Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (never expose `service_role` in client env vars).
   - Wire authenticated Supabase session JWT into `src/services/mediaService.ts`.
3. **Firebase Storage (`VITE_STORAGE_PROVIDER=firebase`)**:
   - Apply `docs/storage/firebase-storage.rules` in Firebase Console → Storage → Rules.
   - Configure `VITE_FIREBASE_*` keys and Firebase Auth session inside `src/services/mediaService.ts`.

## Production Integration Roadmap (Module by Module)
- **Authentication & Database (`storageService.ts`, `storeService.ts`)**: Replace `localStorage` persistence with Supabase Postgres / Firebase Firestore + Role-Based Auth.
- **Escrow & Split Payments (`escrowService.ts`)**: Connect Stripe Connect / licensed escrow agent + multi-currency settlement webhooks.
- **Cryptographic Registry (`registryService.ts`)**: Anchor SHA-256 provenance digests to Polygon / Ethereum L2 verifiable smart contract.
- **AI Marketing & Telegram (`marketingService.ts`)**: Route Gemini API calls via server-side `/api/marketing` proxy (`GEMINI_API_KEY`) and connect `VITE_TELEGRAM_WEBHOOK_URL`.
- **Phase 2–4 Connectors**: Vision OCR route (`/api/ocr`), external OpenCV + Gemini manuscript checker (`mezuzah_checker`), specialty parcel insurance carrier API, city-level zmanim/Hebcal service, human Beis Din arbitration portal, and Section 46 / 501(c)(3) tax receipt APIs.
