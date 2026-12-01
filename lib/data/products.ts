// lib/data/products.ts — 6 Core Product Pillars & Dynamic Slug Content

import { Locale } from '../i18n/dictionaries';

export type ProductSlug =
  | 'multi-currency-accounts'
  | 'global-fx-transfers'
  | 'corporate-cards'
  | 'treasury-yield'
  | 'spend-controls-approvals'
  | 'accounting-erp-api';

export type PersonaFilter = 'all' | 'founders' | 'cfos' | 'trade' | 'auditors';

export interface ProductSpecRow {
  domain: string;
  value: string;
}

export interface ProductData {
  slug: ProductSlug;
  indexLabel: string;
  personas: PersonaFilter[];
  slaBadge: string;
  title: Record<Locale, string>;
  shortDesc: Record<Locale, string>;
  heroHeadline: Record<Locale, string>;
  heroSubheadline: Record<Locale, string>;
  slas: Record<Locale, string[]>;
  bullets: Record<Locale, string[]>;
  specs: Record<Locale, ProductSpecRow[]>;
  workflow: Record<Locale, ReadonlyArray<{ step: string; title: string; detail: string }>>;
  riskDisclosure: Record<Locale, string>;
  relatedCaseSlug: string;
  adjacentSlugs: [ProductSlug, ProductSlug];
  imageSrc: string;
  imageAlt: string;
}

export const PRODUCTS: readonly ProductData[] = [
  {
    slug: 'multi-currency-accounts',
    indexLabel: '01',
    personas: ['founders', 'cfos', 'trade'],
    slaBadge: 'T+0 Local Clearing',
    title: {
      en: 'Multi-Currency Accounts',
      id: 'Rekening Multi-Mata Uang',
    },
    shortDesc: {
      en: 'Local receiving details in 7 core currencies (ABA, IBAN, FPS, FAST, BI-FAST) with zero incoming local wire fees.',
      id: 'Detail rekening lokal di 7 mata uang utama (ABA, IBAN, FPS, FAST, BI-FAST) tanpa biaya penerimaan lokal.',
    },
    heroHeadline: {
      en: 'Collect Like a Local Subsidiary in 7 Core Currencies—Without Opening Foreign Branches.',
      id: 'Terima Pembayaran Seperti Entitas Lokal di 7 Mata Uang Utama Tanpa Membuka Cabang Fisik.',
    },
    heroSubheadline: {
      en: 'Issue named corporate receiving accounts across USD, EUR, GBP, SGD, IDR, AUD, and JPY with direct local clearing rails and segregated partner-bank custody.',
      id: 'Terbitkan rekening penerima atas nama perusahaan Anda di USD, EUR, GBP, SGD, IDR, AUD, dan JPY dengan kliring lokal langsung dan kustodi bank mitra terpisah.',
    },
    slas: {
      en: ['7 Local Clearing Rails', '$0 Inbound Local Receipt', 'Direct Bank-of-Record Statements'],
      id: ['7 Jalur Kliring Lokal', '$0 Biaya Penerimaan Lokal', 'Rekening Koran Bank Langsung'],
    },
    bullets: {
      en: [
        'US ACH/Fedwire, EU SEPA Instant, UK Faster Payments, SG FAST/PayNow, ID BI-FAST/VA, AU NPP, and JP Zengin',
        'Hold native balances indefinitely to match supplier invoices and eliminate forced double-FX conversion',
        'Download audit-ready monthly PDF, CSV, MT940, and CAMT.053 statements per legal entity',
      ],
      id: [
        'US ACH/Fedwire, EU SEPA Instant, UK Faster Payments, SG FAST/PayNow, ID BI-FAST/VA, AU NPP, dan JP Zengin',
        'Simpan saldo mata uang asli tanpa konversi paksa untuk mencocokkan faktur pemasok lintas negara',
        'Unduh laporan bulanan siap audit dalam format PDF, CSV, MT940, dan CAMT.053 per entitas hukum',
      ],
    },
    specs: {
      en: [
        { domain: 'Supported Core Currencies', value: 'USD, EUR, GBP, SGD, IDR, AUD, JPY' },
        { domain: 'Inbound Local Clearing Fee', value: '$0.00 across ACH, SEPA, FPS, FAST, BI-FAST, NPP' },
        { domain: 'US Custody & Sweep', value: 'Member FDIC partner banks; up to $5M pass-through FDIC sweep eligibility' },
        { domain: 'Singapore Safeguarding', value: 'Next-business-day MAS PSA s.23 segregated Tier-1 trust account (non-SDIC)' },
        { domain: 'Indonesia Clearing Partner', value: 'Bank Indonesia-licensed PJP & commercial bank virtual/settlement rails' },
        { domain: 'Statement Formats', value: 'PDF Bank Letter, CSV, MT940, ISO 20022 CAMT.053' },
      ],
      id: [
        { domain: 'Mata Uang Inti Didukung', value: 'USD, EUR, GBP, SGD, IDR, AUD, JPY' },
        { domain: 'Biaya Penerimaan Lokal', value: '$0,00 untuk ACH, SEPA, FPS, FAST, BI-FAST, NPP' },
        { domain: 'Kustodi & Sweep AS', value: 'Bank mitra Member FDIC; kelayakan sweep pass-through hingga $5M' },
        { domain: 'Perlindungan Dana Singapura', value: 'Rekening trust terpisah MAS PSA s.23 hari kerja berikutnya (non-SDIC)' },
        { domain: 'Mitra Kliring Indonesia', value: 'Mitra PJP berizin Bank Indonesia & jalur penyelesaian bank umum lokal' },
        { domain: 'Format Laporan Audit', value: 'Surat Konfirmasi Bank PDF, CSV, MT940, ISO 20022 CAMT.053' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Provision Local Account Details', detail: 'Generate named ABA, IBAN, FAST, or Indonesian VA credentials in seconds after KYB.' },
        { step: '02', title: 'Receive Customer Wires Like-for-Like', detail: 'Invoice enterprise clients in their domestic currency without SWIFT intermediary deductions.' },
        { step: '03', title: 'Hold, Sweep, or Pay Suppliers', detail: 'Retain native currency for AP bills, sweep excess USD/SGD/EUR into Treasury, or auto-sync to ERP.' },
      ],
      id: [
        { step: '01', title: 'Aktifkan Detail Rekening Lokal', detail: 'Terbitkan kredensial ABA, IBAN, FAST, atau VA Indonesia atas nama perusahaan setelah KYB.' },
        { step: '02', title: 'Terima Dana Klien Tanpa Potongan', detail: 'Kirim faktur dalam mata uang domestik klien tanpa potongan bank koresponden SWIFT.' },
        { step: '03', title: 'Simpan, Sweep, atau Bayar Pemasok', detail: 'Pertahankan mata uang asli untuk tagihan pemasok atau alihkan kas berlebih ke Treasuri.' },
      ],
    },
    riskDisclosure: {
      en: 'Meridian Treasury Technologies is a financial technology platform, not a bank. Operating accounts are held at licensed partner banks and regulated safeguarding institutions specific to each entity jurisdiction.',
      id: 'Meridian Treasury Technologies adalah platform teknologi finansial, bukan bank. Rekening operasional ditempatkan pada bank mitra dan lembaga kustodian berizin sesuai yurisdiksi entitas.',
    },
    relatedCaseSlug: 'distributed-digital-agency-sg-us',
    adjacentSlugs: ['global-fx-transfers', 'treasury-yield'],
    imageSrc: '/assets/aistudio/Singapore_waterfront_skyscrapers__2ca07bd6_e9efd849.jpg',
    imageAlt: 'Singapore waterfront financial district skyscrapers',
  },
  {
    slug: 'global-fx-transfers',
    indexLabel: '02',
    personas: ['trade', 'cfos', 'founders'],
    slaBadge: '25–45 bps Major FX',
    title: {
      en: 'Global FX Transfers',
      id: 'Transfer FX Global',
    },
    shortDesc: {
      en: 'Interbank mid-market execution from 25 bps with free local clearing to 120+ markets and instant MT-103 proof.',
      id: 'Eksekusi kurs tengah interbank mulai 25 bps dengan kliring lokal gratis ke 120+ negara dan bukti MT-103 instan.',
    },
    heroHeadline: {
      en: 'Execute Cross-Border FX at Interbank Mid-Market—With Every Basis Point Published Upfront.',
      id: 'Eksekusi FX Lintas Negara pada Kurs Tengah Interbank—Setiap Basis Poin Terbuka di Awal.',
    },
    heroSubheadline: {
      en: 'Eliminate 150–400 bps bank Telegraphic Transfer spreads, weekend markups, and unpredictable correspondent lifting deductions across APAC, US, and EU trade corridors.',
      id: 'Hapus spread Telegraphic Transfer bank 150–400 bps, biaya akhir pekan, dan potongan bank koresponden yang tak terduga di koridor dagang APAC, AS, dan Eropa.',
    },
    slas: {
      en: ['25–45 bps Major / 35–55 bps IDR', '0% Weekend Surcharge', 'Instant MT-103 & Local Rail Receipt'],
      id: ['25–45 bps Utama / 35–55 bps IDR', '0% Biaya Akhir Pekan', 'Bukti MT-103 & Kliring Lokal Instan'],
    },
    bullets: {
      en: [
        'True mid-market cross rate computed with 10^12 fixed-point precision and volume-tiered bps pricing',
        'Local clearing rails ($0 fee) across 120+ markets; optional SWIFT OUR ($15 flat) guarantees full invoice delivery',
        'CSV batch payouts up to 1,000 beneficiaries and single-call API FX + disbursement',
      ],
      id: [
        'Kurs tengah interbank dihitung dengan presisi fixed-point 10^12 dan tarif bps bertingkat berdasarkan volume',
        'Jalur kliring lokal ($0) ke 120+ negara; opsi SWIFT OUR ($15 flat) menjamin dana diterima utuh oleh pemasok',
        'Pembayaran massal CSV hingga 1.000 penerima serta integrasi API FX + pencairan tunggal',
      ],
    },
    specs: {
      en: [
        { domain: 'Major Corridor Markup', value: '45 bps (<$50K) · 35 bps ($50K–$250K) · 25 bps (>=$250K)' },
        { domain: 'IDR Corridor Markup', value: '55 bps (<$50K) · 45 bps ($50K–$250K) · 35 bps (>=$250K)' },
        { domain: 'Weekend / Out-of-Hours Fee', value: '0 bps (zero weekend surcharge across all plans)' },
        { domain: 'Local Clearing Fee', value: '$0.00 across 120+ supported local payout markets' },
        { domain: 'SWIFT Wire Fees', value: '$10 SHA / $15 OUR (guaranteed full-amount delivery + MT-103 PDF)' },
        { domain: 'Batch Payout Capacity', value: 'Up to 1,000 multi-currency beneficiaries per CSV or API call' },
      ],
      id: [
        { domain: 'Spread Mata Uang Utama', value: '45 bps (<$50K) · 35 bps ($50K–$250K) · 25 bps (>=$250K)' },
        { domain: 'Spread Koridor IDR', value: '55 bps (<$50K) · 45 bps ($50K–$250K) · 35 bps (>=$250K)' },
        { domain: 'Biaya Akhir Pekan / Luar Jam', value: '0 bps (tanpa tambahan biaya akhir pekan di semua paket)' },
        { domain: 'Biaya Kliring Lokal', value: '$0,00 di 120+ negara tujuan jalur lokal' },
        { domain: 'Biaya Kawat SWIFT', value: '$10 SHA / $15 OUR (jaminan dana utuh + PDF MT-103 instan)' },
        { domain: 'Kapasitas Pembayaran Massal', value: 'Hingga 1.000 penerima multi-mata uang per unggahan CSV/API' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Lock Interbank Quote', detail: 'Preview exact mid-market rate, bps markup, and beneficiary payout before authorizing.' },
        { step: '02', title: 'Approve via Maker-Checker', detail: 'Route high-value supplier payments through CFO or Finance Director approval rules.' },
        { step: '03', title: 'Download Instant MT-103', detail: 'Share verifiable bank-rail confirmation with overseas suppliers immediately for cargo release.' },
      ],
      id: [
        { step: '01', title: 'Kunci Kutipan Interbank', detail: 'Tinjau kurs tengah, spread bps, dan jumlah bersih diterima pemasok sebelum otorisasi.' },
        { step: '02', title: 'Persetujuan Maker-Checker', detail: 'Arahkan pembayaran pemasok bernilai besar melalui aturan persetujuan CFO atau Direksi.' },
        { step: '03', title: 'Unduh Bukti MT-103 Instan', detail: 'Kirim bukti transfer terverifikasi ke pemasok luar negeri segera untuk pelepasan dokumen kargo.' },
      ],
    },
    riskDisclosure: {
      en: 'Indicative FX comparisons benchmark mid-market rates as of November 30, 2026 against typical commercial bank Telegraphic Transfer spreads (150–400 bps) and standard wire/correspondent fees.',
      id: 'Perbandingan FX indikatif menggunakan acuan kurs tengah per 30 November 2026 dibandingkan rata-rata spread Telegraphic Transfer bank komersial (150–400 bps) serta biaya kawat/koresponden standar.',
    },
    relatedCaseSlug: 'pt-nusantara-apparel-export',
    adjacentSlugs: ['multi-currency-accounts', 'accounting-erp-api'],
    imageSrc: '/assets/aistudio/Transit_bridge_linking_corporate__9eaf03f6_2e7d8828.jpg',
    imageAlt: 'Architectural glass transit bridge connecting two corporate financial towers',
  },
  {
    slug: 'corporate-cards',
    indexLabel: '03',
    personas: ['founders', 'cfos', 'auditors'],
    slaBadge: '0 bps Native Wallet FX',
    title: {
      en: 'Corporate Cards',
      id: 'Kartu Korporat',
    },
    shortDesc: {
      en: 'Instant virtual & titanium physical cards with MCC whitelists, currency locks, and 0 bps native-wallet spend.',
      id: 'Kartu virtual instan & kartu fisik titanium dengan daftar putih MCC, kunci mata uang, dan biaya FX 0 bps dari saldo asli.',
    },
    heroHeadline: {
      en: 'Programmable Multi-Currency Cards That Enforce Spend Policy Before Swipe.',
      id: 'Kartu Korporat Multi-Mata Uang Terprogram yang Menegakkan Kebijakan Sebelum Transaksi.',
    },
    heroSubheadline: {
      en: 'Issue dedicated vendor cards for AWS, Google Cloud, and regional travel in seconds—settling like-for-like at 0 bps FX from native wallets with real-time MCC and limit enforcement.',
      id: 'Terbitkan kartu khusus vendor untuk AWS, Google Cloud, dan perjalanan dinas dalam hitungan detik—dengan debit langsung 0 bps dari dompet mata uang asli serta batas MCC real-time.',
    },
    slas: {
      en: ['0 bps Native Wallet Spend', 'Instant Virtual Issuance', 'PCI DSS v4.0.1 Tokenized'],
      id: ['0 bps Belanja Saldo Asli', 'Penerbitan Virtual Instan', 'Tokenisasi PCI DSS v4.0.1'],
    },
    bullets: {
      en: [
        'Smart FX routing debits matching USD, EUR, SGD, GBP, or IDR wallets at 0 bps (35 bps Auto-FX fallback)',
        'Granular MCC whitelists, single-transaction caps, monthly limits, and one-click Auto-Freeze',
        'Automatic receipt reminders and GL expense coding pushed to Xero, QuickBooks, NetSuite, and Accurate',
      ],
      id: [
        'Routing Smart FX mendebit dompet USD, EUR, SGD, GBP, atau IDR yang sesuai dengan 0 bps (fallback Auto-FX 35 bps)',
        'Daftar putih MCC, batas per transaksi, limit bulanan, dan fitur Auto-Freeze satu klik',
        'Pengingat bukti transaksi otomatis dan pemetaan akun GL ke Xero, QuickBooks, NetSuite, dan Accurate',
      ],
    },
    specs: {
      en: [
        { domain: 'Native Currency Wallet Spend', value: '0 bps FX fee when matching currency balance is available' },
        { domain: 'Auto-FX Fallback Markup', value: '35 bps transparent interbank conversion (vs. 300 bps typical card FX)' },
        { domain: 'Virtual Card Allocation', value: '10 active cards (Growth) · Unlimited (Scale & Enterprise)' },
        { domain: 'Physical Card Hardware', value: 'Brushed titanium contactless corporate card (Scale & Enterprise)' },
        { domain: 'Authorization Pipeline', value: '5-rule deterministic check (Freeze -> Currency -> MCC -> Single Cap -> Monthly)' },
        { domain: 'Card Security Standard', value: 'PCI DSS v4.0.1 Level 1 target controls & 3DS 2.2 cryptographic auth' },
      ],
      id: [
        { domain: 'Belanja dari Dompet Mata Uang Asli', value: 'Biaya FX 0 bps saat saldo mata uang yang sama tersedia' },
        { domain: 'Konversi Otomatis (Auto-FX)', value: '35 bps transparan di atas interbank (vs. 300 bps kartu bank umumnya)' },
        { domain: 'Kuota Kartu Virtual', value: '10 kartu aktif (Growth) · Tanpa batas (Scale & Enterprise)' },
        { domain: 'Kartu Fisik Eksekutif', value: 'Kartu korporat logam titanium nirkontak (Scale & Enterprise)' },
        { domain: 'Alur Otorisasi Real-Time', value: 'Evaluasi 5 aturan deterministik (Beku -> Mata Uang -> MCC -> Per Tx -> Bulanan)' },
        { domain: 'Standar Keamanan Kartu', value: 'Target kontrol PCI DSS v4.0.1 Level 1 & autentikasi kriptografi 3DS 2.2' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Configure Card Policy', detail: 'Assign MCC whitelist, single-transaction cap, currency lock, and department budget owner.' },
        { step: '02', title: 'Authorize Under 50ms', detail: 'Every swipe evaluates deterministic rules and routes like-for-like from native currency wallets.' },
        { step: '03', title: 'Reconcile Automatically', detail: 'Receipts match via Slack/email and sync directly into your accounting ledger with tax codes.' },
      ],
      id: [
        { step: '01', title: 'Tetapkan Kebijakan Kartu', detail: 'Atur daftar putih MCC, batas transaksi tunggal, kunci mata uang, dan penanggung jawab divisi.' },
        { step: '02', title: 'Otorisasi di Bawah 50ms', detail: 'Setiap transaksi dievaluasi secara deterministik dan didebit langsung dari dompet mata uang asli.' },
        { step: '03', title: 'Rekonsiliasi Otomatis', detail: 'Kuitansi dicocokkan via Slack/email dan disinkronkan otomatis ke pembukuan beserta kode pajak.' },
      ],
    },
    riskDisclosure: {
      en: 'Corporate cards are issued by licensed regional card-issuing bank partners pursuant to network licences. Spend controls enforce merchant category codes (ISO 18245) submitted by acquiring networks.',
      id: 'Kartu korporat diterbitkan oleh mitra bank penerbit berizin sesuai lisensi jaringan pembayaran internasional. Kontrol belanja menerapkan kode kategori merchant (ISO 18245) dari jaringan akuisisi.',
    },
    relatedCaseSlug: 'apac-cloud-saas-series-b',
    adjacentSlugs: ['spend-controls-approvals', 'accounting-erp-api'],
    imageSrc: '/assets/aistudio/Blank_titanium_payment_card_leaning_ada418a9_cd299579.jpg',
    imageAlt: 'Brushed dark titanium corporate payment card resting on architectural stone',
  },
  {
    slug: 'treasury-yield',
    indexLabel: '04',
    personas: ['cfos', 'founders'],
    slaBadge: 'Up to 3.95% Net USD',
    title: {
      en: 'Treasury Yield',
      id: 'Imbal Hasil Treasuri',
    },
    shortDesc: {
      en: 'Deploy idle USD, SGD, and EUR cash into sovereign-backed money market funds with same-day liquidity.',
      id: 'Optimalkan kas menganggur USD, SGD, dan EUR pada reksa dana pasar uang berbasiskan obligasi negara dengan likuiditas hari sama.',
    },
    heroHeadline: {
      en: 'Earn Institutional Money Market Yield on Idle Reserves—Without Surrendering Liquidity.',
      id: 'Raih Imbal Hasil Pasar Uang Institusional atas Kas Menganggur Tanpa Mengorbankan Likuiditas.',
    },
    heroSubheadline: {
      en: 'Put idle USD, SGD, and EUR operating reserves into ring-fenced sovereign money market funds held at independent securities custodians with automated operating-floor sweeps.',
      id: 'Tempatkan cadangan kas USD, SGD, dan EUR pada reksa dana pasar uang terpisah di kustodian sekuritas independen dengan aturan sweep saldo operasional otomatis.',
    },
    slas: {
      en: ['3.95% Indicative Net USD APY', 'T+0 Same-Day Liquidity (3pm ET)', 'Ring-Fenced Securities Custody'],
      id: ['3,95% Indikatif Bersih USD APY', 'Likuiditas Hari Sama T+0', 'Kustodi Sekuritas Terpisah Hukum'],
    },
    bullets: {
      en: [
        'USD U.S. Treasury MMF (4.20% gross / 3.95% net @ 25 bps), SGD Institutional Liquidity (2.15% gross), EUR Sovereign MMF (2.65% gross)',
        'Set automated operating-account floors so payroll and AP vendor bills never encounter insufficient funds',
        'Customer-titled securities custody via FINRA/SIPC broker-dealers (US) and MAS CMS / OJK Bank Kustodian partners',
      ],
      id: [
        'MMF U.S. Treasury USD (4,20% bruto / 3,95% bersih @ 25 bps), Likuiditas Institusional SGD (2,15% bruto), MMF Sovereign EUR (2,65% bruto)',
        'Atur batas minimum kas operasional otomatis agar pembayaran gaji dan pemasok tidak pernah terganggu',
        'Kustodi efek atas nama nasabah di pialang FINRA/SIPC (AS) serta mitra MAS CMS / Bank Kustodian berizin OJK',
      ],
    },
    specs: {
      en: [
        { domain: 'Indicative Gross Benchmarks (Nov 2026)', value: 'USD 4.20% · EUR 2.65% · SGD 2.15% (variable)' },
        { domain: 'Tiered Management Fee', value: '35 bps (<$1M) · 25 bps ($1M–$10M) · 15 bps (>=$10M)' },
        { domain: 'USD Redemption Cutoff', value: 'Same-day liquidity (T+0) for instructions before 3:00 PM ET' },
        { domain: 'SGD / EUR Liquidity', value: 'T+0 / T+1 business day settlement ($0 redemption fee on Scale+)' },
        { domain: 'Underlying Composition', value: '99.5%+ sovereign T-Bills, government securities & overnight repos' },
        { domain: 'Legal Segregation', value: 'Customer-titled securities accounts (non-deposit, ring-fenced from software entity)' },
      ],
      id: [
        { domain: 'Acuan Bruto Indikatif (Nov 2026)', value: 'USD 4,20% · EUR 2,65% · SGD 2,15% (variabel)' },
        { domain: 'Biaya Manajemen Bertingkat', value: '35 bps (<$1M) · 25 bps ($1M–$10M) · 15 bps (>=$10M)' },
        { domain: 'Batas Penarikan USD', value: 'Likuiditas hari sama (T+0) untuk instruksi sebelum 15:00 ET' },
        { domain: 'Likuiditas SGD / EUR', value: 'Penyelesaian T+0 / T+1 hari kerja (biaya penarikan $0 di paket Scale+)' },
        { domain: 'Komposisi Instrumen Dasar', value: '99,5%+ surat utang negara jangka pendek (T-Bills) & repo pemerintah' },
        { domain: 'Pemisahan Hukum Kustodi', value: 'Rekening efek terpisah atas nama nasabah (bukan simpanan bank/LPS/FDIC)' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Set Operating Cash Floor', detail: 'Define minimum liquidity retained in checking for payroll and vendor AP.' },
        { step: '02', title: 'Auto-Allocate by Currency', detail: 'Sweep idle USD, SGD, and EUR into sovereign money market funds held at independent custodians.' },
        { step: '03', title: 'Redeem Same-Day & Auto-Book Yield', detail: 'Pull funds back before cutoff and post monthly dividend journal entries directly to ERP.' },
      ],
      id: [
        { step: '01', title: 'Tentukan Batas Kas Operasional', detail: 'Tetapkan saldo minimum di rekening operasional untuk kebutuhan gaji dan tagihan rutin.' },
        { step: '02', title: 'Alokasi Otomatis per Mata Uang', detail: 'Pindahkan kas menganggur USD, SGD, dan EUR ke instrumen pasar uang pada kustodian independen.' },
        { step: '03', title: 'Tarik Hari Sama & Catat Jurnal', detail: 'Cairkan dana sebelum batas waktu dan bukukan imbal hasil bulanan otomatis ke ERP.' },
      ],
    },
    riskDisclosure: {
      en: 'Indicative yields as of November 30, 2026 are variable and not guaranteed. Money market funds are investment securities—not FDIC, SDIC, or LPS insured bank deposits—and may lose value.',
      id: 'Imbal hasil indikatif per 30 November 2026 bersifat variabel dan tidak dijamin. Reksa dana pasar uang merupakan produk investasi sekuritas—bukan simpanan bank yang dijamin FDIC, SDIC, atau LPS—serta mengandung risiko penurunan nilai.',
    },
    relatedCaseSlug: 'apac-cloud-saas-series-b',
    adjacentSlugs: ['multi-currency-accounts', 'spend-controls-approvals'],
    imageSrc: '/assets/aistudio/Modern_office_interior_with_conf__e05e9f83_46ff0c73.jpg',
    imageAlt: 'Executive glass-walled corporate treasury conference room overlooking financial skyline',
  },
  {
    slug: 'spend-controls-approvals',
    indexLabel: '05',
    personas: ['cfos', 'auditors'],
    slaBadge: 'Multi-Tier RBAC',
    title: {
      en: 'Spend Controls & Approvals',
      id: 'Kontrol Belanja & Persetujuan',
    },
    shortDesc: {
      en: 'Multi-tier maker-checker approval matrices, FIDO2 sign-off for high-value wires, and immutable audit trails.',
      id: 'Matriks persetujuan maker-checker bertingkat, otorisasi FIDO2 untuk transfer besar, dan jejak audit permanen.',
    },
    heroHeadline: {
      en: 'Enforce Dual-Control Governance Across Every Subsidiary, Wire, and Vendor Bill.',
      id: 'Terapkan Tata Kelola Dual-Control di Setiap Anak Perusahaan, Transfer, dan Tagihan Vendor.',
    },
    heroSubheadline: {
      en: 'Design deterministic approval thresholds across Singapore, Indonesia, and US entities with role-based access control, Slack/email notifications, and hardware-key sign-off.',
      id: 'Rancang ambang batas persetujuan deterministik lintas entitas Singapura, Indonesia, dan AS dengan kontrol akses berbasis peran serta otorisasi kunci keamanan perangkat keras.',
    },
    slas: {
      en: ['Maker-Checker Thresholds', 'FIDO2 Hardware Key Sign-Off', 'Immutable Timestamped Audit Log'],
      id: ['Ambang Batas Maker-Checker', 'Otorisasi Kunci FIDO2', 'Log Audit Permanen Berstempel Waktu'],
    },
    bullets: {
      en: [
        'Configure amount, currency, entity, and department routing (e.g., >$10K Controller, >$50K CFO + Hardware Key)',
        'Separate payment initiators from final approvers to satisfy external Big-4 internal control audits',
        'Export cryptographic approval certificates alongside every MT-103 and journal batch',
      ],
      id: [
        'Atur jalur persetujuan berdasarkan nominal, mata uang, dan entitas (mis. >$10K Controller, >$50K CFO + FIDO2)',
        'Pisahkan pembuat instruksi pembayaran dari penyetuju akhir guna memenuhi audit pengendalian internal',
        'Ekspor sertifikat persetujuan kriptografis mendampingi setiap bukti MT-103 dan batch jurnal',
      ],
    },
    specs: {
      en: [
        { domain: 'Approval Hierarchy Depth', value: 'Up to 5 sequential or parallel approval layers per legal entity' },
        { domain: 'Identity & MFA Enforcement', value: 'FIDO2 / WebAuthn hardware keys, SAML 2.0 SSO & SCIM provisioning' },
        { domain: 'Segregation of Duties', value: 'Strict maker-checker lock (initiators cannot self-approve above $0)' },
        { domain: 'Audit Log Retention', value: '7-year immutable ledger with IP, device fingerprint, and policy snapshot' },
        { domain: 'Access Reviews', value: 'Automated 6-month recertification reports aligned with PCI DSS Req 7.2.4' },
        { domain: 'Notification Channels', value: 'Native Slack, Microsoft Teams, email, and mobile biometric sign-off' },
      ],
      id: [
        { domain: 'Kedalaman Hirarki Persetujuan', value: 'Hingga 5 lapisan persetujuan berurutan atau paralel per entitas' },
        { domain: 'Identitas & MFA Wajib', value: 'Kunci perangkat keras FIDO2 / WebAuthn, SAML 2.0 SSO & SCIM' },
        { domain: 'Pemisahan Tugas (SoD)', value: 'Kunci maker-checker ketat (pembuat transaksi tidak dapat menyetujui sendiri)' },
        { domain: 'Retensi Log Audit', value: 'Buku besar permanen 7 tahun mencakup IP, perangkat, dan cuplikan kebijakan' },
        { domain: 'Tinjauan Akses Berkala', value: 'Laporan sertifikasi ulang 6 bulanan selaras dengan PCI DSS Req 7.2.4' },
        { domain: 'Kanal Notifikasi', value: 'Integrasi Slack, Microsoft Teams, email, dan otorisasi biometrik' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Define Entity Policy Matrix', detail: 'Map roles (AP Clerk, Finance Controller, CFO, External Auditor read-only) per subsidiary.' },
        { step: '02', title: 'Enforce Threshold Routing', detail: 'Transactions automatically escalate to designated approvers with invoice and budget context.' },
        { step: '03', title: 'Export Audit Evidence', detail: 'Deliver complete maker-checker approval trails to auditors without manual screenshot gathering.' },
      ],
      id: [
        { step: '01', title: 'Susun Matriks Kebijakan Entitas', detail: 'Petakan peran (Staf AP, Controller, CFO, Auditor baca-saja) di setiap anak perusahaan.' },
        { step: '02', title: 'Jalankan Eskalasi Otomatis', detail: 'Transaksi di atas ambang batas otomatis dialihkan ke penyetuju beserta lampiran faktur.' },
        { step: '03', title: 'Ekspor Bukti Audit Instan', detail: 'Sajikan jejak persetujuan maker-checker lengkap bagi auditor tanpa pengumpulan manual.' },
      ],
    },
    riskDisclosure: {
      en: 'Role-based access controls and dual-control payment policies are configurable per corporate entity by authorized administrators designated in board resolutions.',
      id: 'Kontrol akses berbasis peran dan kebijakan pembayaran dual-control dapat dikonfigurasi oleh administrator resmi yang ditunjuk dalam keputusan direksi perusahaan.',
    },
    relatedCaseSlug: 'asean-precision-logistics',
    adjacentSlugs: ['corporate-cards', 'accounting-erp-api'],
    imageSrc: '/assets/aistudio/USB-C_hardware_security_key_on_c9681d0d_841d9e5d.jpg',
    imageAlt: 'Matte black USB-C FIDO2 hardware security key beside aluminum laptop',
  },
  {
    slug: 'accounting-erp-api',
    indexLabel: '06',
    personas: ['cfos', 'auditors', 'founders'],
    slaBadge: 'Two-Way ERP Sync',
    title: {
      en: 'Accounting, ERP & Treasury API',
      id: 'Integrasi ERP, Pajak & API',
    },
    shortDesc: {
      en: 'Two-way sync for Xero, QuickBooks, NetSuite, Accurate Online, Mekari Jurnal & DJP Coretax export packs.',
      id: 'Sinkronisasi dua arah untuk Xero, QuickBooks, NetSuite, Accurate Online, Mekari Jurnal & paket ekspor DJP Coretax.',
    },
    heroHeadline: {
      en: 'Close Multi-Currency Books Days Faster Across Global ERPs and Indonesian Coretax.',
      id: 'Tutup Buku Multi-Mata Uang Lebih Cepat di ERP Global Maupun Ekosistem Accurate & Coretax.',
    },
    heroSubheadline: {
      en: 'Automate chart-of-accounts mapping, realized FX gain/loss journals, receipt attachments, and real-time webhook orchestration across every legal entity.',
      id: 'Otomatiskan pemetaan bagan akun (COA), jurnal selisih kurs terealisasi, lampiran kuitansi, dan orkestrasi webhook real-time untuk setiap entitas hukum.',
    },
    slas: {
      en: ['Xero · QBO · NetSuite · Accurate · Jurnal', 'Auto Realized FX Gain/Loss', 'REST API & Signed Webhooks'],
      id: ['Xero · QBO · NetSuite · Accurate · Jurnal', 'Jurnal Selisih Kurs Otomatis', 'REST API & Webhook Terverifikasi'],
    },
    bullets: {
      en: [
        'Native two-way connectors for Xero, QuickBooks Online, Oracle NetSuite, Odoo, Accurate Online, and Mekari Jurnal',
        'Structured Indonesian DJP Coretax-ready PPN/PPh payment voucher & FX tax reconciliation exports',
        'Idempotent REST API and HMAC-SHA256 webhooks for single-call FX conversion + local payout',
      ],
      id: [
        'Konektor dua arah asli untuk Xero, QuickBooks Online, Oracle NetSuite, Odoo, Accurate Online, dan Mekari Jurnal',
        'Ekspor terstruktur siap rekonsiliasi pajak PPN/PPh dan kurs transaksi untuk DJP Coretax Indonesia',
        'REST API idempoten dan webhook bertanda tangan HMAC-SHA256 untuk konversi FX + pencairan tunggal',
      ],
    },
    specs: {
      en: [
        { domain: 'Global ERP Connectors', value: 'Oracle NetSuite, Xero, QuickBooks Online, SAP Business One, Odoo' },
        { domain: 'Indonesia Accounting & Tax', value: 'Accurate Online, Mekari Jurnal, DJP Coretax FX/Voucher Export Pack' },
        { domain: 'GL & FX Accounting', value: 'Automated multi-currency clearing, realized FX gain/loss & department tags' },
        { domain: 'Bank Feed Protocol', value: 'Direct real-time API push + SFTP MT940 / ISO 20022 CAMT.053' },
        { domain: 'Developer API Security', value: 'OAuth 2.0 / mTLS, IP allowlisting, HMAC-SHA256 signed webhooks' },
        { domain: 'Idempotency Guarantee', value: '24-hour idempotency keys preventing duplicate cross-border payouts' },
      ],
      id: [
        { domain: 'Konektor ERP Global', value: 'Oracle NetSuite, Xero, QuickBooks Online, SAP Business One, Odoo' },
        { domain: 'Akuntansi & Pajak Indonesia', value: 'Accurate Online, Mekari Jurnal, Paket Ekspor Kurs & Bukti DJP Coretax' },
        { domain: 'Pembukuan GL & Selisih Kurs', value: 'Pemetaan akun otomatis, jurnal laba/rugi kurs terealisasi & tag divisi' },
        { domain: 'Protokol Bank Feed', value: 'Push API real-time langsung + SFTP MT940 / ISO 20022 CAMT.053' },
        { domain: 'Keamanan API Developer', value: 'OAuth 2.0 / mTLS, daftar putih IP, webhook bertanda tangan HMAC-SHA256' },
        { domain: 'Jaminan Idempotensi', value: 'Kunci idempotensi 24 jam mencegah pengiriman ganda lintas negara' },
      ],
    },
    workflow: {
      en: [
        { step: '01', title: 'Connect Entity ERP', detail: 'Authorize Xero, NetSuite, Accurate Online, or Mekari Jurnal with read/write COA sync.' },
        { step: '02', title: 'Auto-Code Transactions & FX', detail: 'Apply vendor, MCC, tax code, and realized FX gain/loss rules automatically on settlement.' },
        { step: '03', title: 'Publish Audit-Ready Close', detail: 'Push reconciled journals with attached receipts and MT-103 PDFs straight into month-end close.' },
      ],
      id: [
        { step: '01', title: 'Hubungkan ERP Entitas', detail: 'Otorisasi Xero, NetSuite, Accurate Online, atau Mekari Jurnal dengan sinkronisasi bagan akun.' },
        { step: '02', title: 'Pemetaan Transaksi & Kurs', detail: 'Terapkan aturan vendor, MCC, kode pajak, dan selisih kurs terealisasi saat dana diselesaikan.' },
        { step: '03', title: 'Tutup Buku Siap Audit', detail: 'Kirim jurnal terekonsiliasi lengkap dengan lampiran kuitansi dan PDF MT-103 setiap akhir bulan.' },
      ],
    },
    riskDisclosure: {
      en: 'ERP connectors sync accounting metadata over TLS 1.3 with scoped OAuth permissions. Tax filings remain the responsibility of your appointed corporate tax advisor.',
      id: 'Konektor ERP menyinkronkan metadata pembukuan melalui TLS 1.3 dengan izin OAuth terbatas. Pelaporan pajak tetap menjadi tanggung jawab konsultan pajak resmi perusahaan Anda.',
    },
    relatedCaseSlug: 'distributed-digital-agency-sg-us',
    adjacentSlugs: ['global-fx-transfers', 'spend-controls-approvals'],
    imageSrc: '/assets/aistudio/Modern_corporate_office_desk_setup_97fac289_f1cd8408.jpg',
    imageAlt: 'Minimalist corporate finance executive workspace desk with laptop',
  },
];

export function getProductBySlug(slug: string): ProductData | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
