// lib/data/customers.ts — Six Illustrative B2B CFO ROI Case Study Fixtures

import { Locale } from '../i18n/dictionaries';
import { CurrencyCode } from '../finance/fx-engine';

export type CaseCategory = 'all' | 'saas' | 'trade' | 'agency' | 'multi-entity';

export interface CaseStudyAuditRow {
  metric: string;
  before: string;
  after: string;
  productSlug: string;
}

export interface CaseStudyData {
  slug: string;
  category: Exclude<CaseCategory, 'all'>;
  companyName: string;
  entities: string;
  corridors: string;
  erpStack: string;
  cutoverWindow: string;
  executiveName: string;
  executiveRole: Record<Locale, string>;
  portraitSrc: string;
  contextImageSrc: string;
  contextImageAlt: string;
  headline: Record<Locale, string>;
  summary: Record<Locale, string>;
  quote: Record<Locale, string>;
  kpis: ReadonlyArray<{ value: string; label: Record<Locale, string> }>;
  auditRows: Record<Locale, CaseStudyAuditRow[]>;
  narrative: Record<
    Locale,
    {
      bottleneck: string;
      custodyDiligence: string;
      cutover: string;
      outcome: string;
    }
  >;
  replicateParams: {
    mode: 'fx' | 'treasury';
    sendCcy?: CurrencyCode;
    recvCcy?: CurrencyCode;
    monthlyVolume?: number;
    idleCashUsd?: number;
    monthlyBurnUsd?: number;
  };
}

export const CASE_STUDIES: readonly CaseStudyData[] = [
  {
    slug: 'apac-cloud-saas-series-b',
    category: 'saas',
    companyName: 'Kuroda Cloud Systems (Illustrative Fixture)',
    entities: 'SG Pte. Ltd. · US Delaware Inc. · JP KK',
    corridors: 'USD / SGD / JPY',
    erpStack: 'Oracle NetSuite',
    cutoverWindow: '5 Business Days',
    executiveName: 'Kenji Takahashi',
    executiveRole: { en: 'VP Finance, APAC Cloud SaaS', id: 'VP Finance, SaaS Cloud APAC' },
    portraitSrc: '/assets/aistudio/Executive_posing_for_corporate_p__0100ab26_64217cb3.jpg',
    contextImageSrc: '/assets/aistudio/Singapore_waterfront_skyscrapers__2ca07bd6_e9efd849.jpg',
    contextImageAlt: 'Singapore waterfront corporate district',
    headline: {
      en: '+$189K 24-Month Incremental Yield & 33 Extra Runway Days Across 3 Entities',
      id: '+$189K Imbal Hasil Tambahan 24 Bulan & Perpanjangan Runway 33 Hari di 3 Entitas',
    },
    summary: {
      en: 'Consolidated $5.0M in Series B reserves across Singapore, US, and Tokyo subsidiaries while eliminating 300 bps non-USD SaaS card FX drag.',
      id: 'Mengkonsolidasikan cadangan Seri B sebesar $5,0M di Singapura, AS, dan Tokyo sekaligus menghapus biaya FX kartu SaaS 300 bps.',
    },
    quote: {
      en: 'Our board audit committee required crystal-clear legal separation between insured operating deposits and sovereign money market securities. Meridian passed due diligence in one review cycle.',
      id: 'Komite audit kami mensyaratkan pemisahan hukum yang tegas antara dana operasional bank dan instrumen pasar uang negara. Meridian lolos uji tuntas dalam satu siklus peninjauan.',
    },
    kpis: [
      { value: '+$189.4K', label: { en: '24m Incremental Yield', id: 'Tambahan Yield 24 Bln' } },
      { value: '+33 Days', label: { en: 'Runway Extension', id: 'Perpanjangan Runway' } },
      { value: '0 bps', label: { en: 'Native AWS/SaaS Card FX', id: 'Biaya FX Kartu Saldo Asli' } },
    ],
    auditRows: {
      en: [
        { metric: 'Idle USD/SGD Reserve Yield', before: '0.05% commercial checking', after: '3.20% blended net MMF', productSlug: 'treasury-yield' },
        { metric: 'Multi-Entity Cash Visibility', before: '3 bank portals + weekly Excel', after: '1 unified ledger + live FX shock', productSlug: 'multi-currency-accounts' },
        { metric: 'Non-USD Cloud Card Spend', before: '300 bps legacy card markup', after: '0 bps native EUR/JPY wallets', productSlug: 'corporate-cards' },
        { metric: 'NetSuite Month-End Close', before: '9 business days', after: '4.5 business days', productSlug: 'accounting-erp-api' },
      ],
      id: [
        { metric: 'Imbal Hasil Cadangan Kas', before: '0,05% giro komersial', after: '3,20% bersih rata-rata MMF', productSlug: 'treasury-yield' },
        { metric: 'Visibilitas Kas Multi-Entitas', before: '3 portal bank + Excel mingguan', after: '1 dasbor terpadu + uji stres FX', productSlug: 'multi-currency-accounts' },
        { metric: 'Belanja Kartu Cloud Non-USD', before: '300 bps biaya FX kartu lama', after: '0 bps dari dompet EUR/JPY asli', productSlug: 'corporate-cards' },
        { metric: 'Tutup Buku NetSuite', before: '9 hari kerja', after: '4,5 hari kerja', productSlug: 'accounting-erp-api' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Following a Series B financing, $5M sat across three commercial bank checking accounts earning 0.05% APY while engineering cloud bills in EUR and JPY incurred 300 bps foreign transaction fees.',
        custodyDiligence: 'External counsel inspected Meridian’s US Member FDIC sweep documentation, MAS PSA s.23 trust safeguarding attestation, and customer-titled broker-dealer custody statements before funding.',
        cutover: 'The finance team executed a 5-day parallel run—maintaining payroll on legacy checking until automated operating-floor sweeps and NetSuite subsidiary mappings reconciled to the cent.',
        outcome: 'Modeled treasury yield generated $189,368 in incremental 24-month liquidity, extending cash runway by 33 days while cutting engineering card FX spend to zero.',
      },
      id: {
        bottleneck: 'Pasca pendanaan Seri B, dana $5M tersebar di tiga rekening giro komersial dengan bunga 0,05% sementara tagihan cloud EUR dan JPY dikenai biaya FX kartu 300 bps.',
        custodyDiligence: 'Penasihat hukum meninjau dokumentasi sweep Member FDIC AS, perlindungan trust MAS PSA s.23 Singapura, dan rekening kustodian efek terpisah sebelum pemindahan dana.',
        cutover: 'Tim keuangan menjalankan simulasi paralel 5 hari hingga aturan batas minimum kas operasional dan pemetaan anak perusahaan NetSuite terekonsiliasi presisi.',
        outcome: 'Strategi treasuri menghasilkan tambahan likuiditas $189.368 dalam 24 bulan, memperpanjang runway 33 hari sekaligus menekan biaya FX kartu operasional menjadi 0 bps.',
      },
    },
    replicateParams: { mode: 'treasury', idleCashUsd: 5_000_000, monthlyBurnUsd: 180_000 },
  },
  {
    slug: 'pt-nusantara-apparel-export',
    category: 'trade',
    companyName: 'PT Nusantara Global Trade (Illustrative Fixture)',
    entities: 'PT Indonesia PMA · SG Holding Pte. Ltd.',
    corridors: 'USD / EUR / IDR',
    erpStack: 'Accurate Online + DJP Coretax',
    cutoverWindow: '6 Business Days',
    executiveName: 'Hendra Wijaya',
    executiveRole: { en: 'Finance Director, Indonesia–EU Exporter', id: 'Direktur Keuangan, Eksportir Indonesia–UE' },
    portraitSrc: '/assets/aistudio/Finance_director_posing_for_port__10eb151d_834e12cb.jpg',
    contextImageSrc: '/assets/aistudio/Corporate_tower_and_plaza_facade_515a5bc1_357186af.jpg',
    contextImageAlt: 'Jakarta corporate financial tower plaza',
    headline: {
      en: '$68,400/Year Reclaimed on USD & EUR to IDR Trade Settlements',
      id: 'Penghematan $68.400/Tahun pada Penyelesaian Dagang USD & EUR ke IDR',
    },
    summary: {
      en: 'Replaced 320 bps bank Telegraphic Transfer spreads and $60 SWIFT lifting fees with transparent 45 bps IDR local-rail clearing and Accurate Online sync.',
      id: 'Menggantikan spread TT bank 320 bps dan potongan SWIFT $60 dengan kliring lokal IDR 45 bps serta sinkronisasi Accurate Online.',
    },
    quote: {
      en: 'Seeing the exact interbank rate and Rp payout before releasing funds—plus downloading instant MT-103 proof for European mills—changed how our procurement desk operates.',
      id: 'Melihat kurs interbank dan nominal Rupiah bersih sebelum transaksi—ditambah bukti MT-103 instan bagi pemasok Eropa—mengubah efisiensi meja pengadaan kami.',
    },
    kpis: [
      { value: '$68.4K/yr', label: { en: 'Annualized FX Saved', id: 'Penghematan FX Tahunan' } },
      { value: '45 bps', label: { en: 'Transparent IDR Spread', id: 'Spread IDR Transparan' } },
      { value: 'T+0', label: { en: 'BI-FAST Local Settlement', id: 'Penyelesaian Lokal BI-FAST' } },
    ],
    auditRows: {
      en: [
        { metric: 'USD/EUR -> IDR FX Markup', before: '320 bps hidden bank TT rate', after: '45 bps published mid-market', productSlug: 'global-fx-transfers' },
        { metric: 'Wire & Lifting Deductions', before: '$35 wire + $25 correspondent', after: '$0 local clearing rail', productSlug: 'global-fx-transfers' },
        { metric: 'Supplier Cargo Release Proof', before: '24–48h manual bank branch wait', after: 'Instant MT-103 / local receipt', productSlug: 'global-fx-transfers' },
        { metric: 'Indonesian Tax & Ledger Sync', before: 'Manual CSV re-keying', after: 'Accurate Online + Coretax pack', productSlug: 'accounting-erp-api' },
      ],
      id: [
        { metric: 'Spread Kurs USD/EUR -> IDR', before: '320 bps kurs TT tersembunyi', after: '45 bps kurs tengah terbuka', productSlug: 'global-fx-transfers' },
        { metric: 'Biaya Kawat & Koresponden', before: '$35 kawat + $25 koresponden', after: '$0 jalur kliring lokal', productSlug: 'global-fx-transfers' },
        { metric: 'Bukti Pelepasan Kargo Pemasok', before: 'Tunggu 24–48 jam dari cabang', after: 'PDF MT-103 / lokal instan', productSlug: 'global-fx-transfers' },
        { metric: 'Sinkronisasi Pajak & Buku ID', before: 'Input ulang CSV manual', after: 'Accurate Online + paket Coretax', productSlug: 'accounting-erp-api' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Executing $200K/month in cross-border USD/EUR inflows and IDR factory disbursements through commercial banks cost over 3.2% in hidden spread plus frequent cargo delays awaiting MT-103 slips.',
        custodyDiligence: 'Verified Bank Indonesia PJP partner clearing structure and Perpres 13/2018 UBO documentation workflow during a 2-day KYB review.',
        cutover: 'Migrated European buyer collections onto local EUR IBAN accounts, converting only the exact IDR payroll and supplier budget needed each week.',
        outcome: 'Reclaimed $68,400/year in FX spread and wire fees while delivering structured realized FX gain/loss exports straight into Accurate Online and DJP Coretax.',
      },
      id: {
        bottleneck: 'Transaksi lintas negara $200K/bulan melalui bank komersial membebani margin lebih dari 3,2% akibat spread TT tersembunyi dan keterlambatan slip MT-103.',
        custodyDiligence: 'Memverifikasi jalur kliring mitra PJP berizin Bank Indonesia serta kepatuhan dokumen Pemilik Manfaat sesuai Perpres 13/2018 dalam tinjauan KYB 2 hari.',
        cutover: 'Memindahkan penagihan pembeli Eropa ke rekening IBAN EUR lokal, dan hanya mengonversi IDR sesuai kebutuhan pabrik mingguan.',
        outcome: 'Menghemat $68.400/tahun dari selisih kurs dan biaya kawat sekaligus menyediakan ekspor selisih kurs terealisasi langsung ke Accurate Online dan DJP Coretax.',
      },
    },
    replicateParams: { mode: 'fx', sendCcy: 'USD', recvCcy: 'IDR', monthlyVolume: 50_000 },
  },
  {
    slug: 'distributed-digital-agency-sg-us',
    category: 'agency',
    companyName: 'Vanguard Digital Collective (Illustrative Fixture)',
    entities: 'SG Pte. Ltd. · US LLC',
    corridors: 'USD / SGD / GBP / IDR',
    erpStack: 'Xero + Mekari Jurnal',
    cutoverWindow: '3 Business Days',
    executiveName: 'Marcus Tan',
    executiveRole: { en: 'Managing Partner, Remote Agency', id: 'Managing Partner, Agensi Regional' },
    portraitSrc: '/assets/aistudio/Man_posing_for_portrait_photograph_50406509_0f355b96.jpg',
    contextImageSrc: '/assets/aistudio/Modern_corporate_office_desk_setup_97fac289_f1cd8408.jpg',
    contextImageAlt: 'Minimalist executive desk workspace',
    headline: {
      en: '4.5 Days Faster Month-End Close & $26.7K Saved on SGD–USD Payroll',
      id: 'Tutup Buku 4,5 Hari Lebih Cepat & Hemat $26,7K pada Payroll SGD–USD',
    },
    summary: {
      en: 'Unified client billing in USD/GBP with batch contractor payouts across Singapore and Indonesia and automated two-way Xero/Mekari Jurnal coding.',
      id: 'Menyatukan penagihan klien USD/GBP dengan pembayaran kontraktor massal di Singapura dan Indonesia serta pemetaan Xero/Mekari Jurnal otomatis.',
    },
    quote: {
      en: 'Instead of paying 250 bps every time we moved retainers from New York to Singapore and Jakarta, we settle locally at 35 bps and close Xero before the fifth business day.',
      id: 'Alih-alih menanggung spread 250 bps setiap memindahkan dana dari New York ke Singapura dan Jakarta, kami kliring lokal di 35 bps dan tutup buku Xero sebelum hari kelima.',
    },
    kpis: [
      { value: '4.5 Days', label: { en: 'Faster Month-End Close', id: 'Tutup Buku Lebih Cepat' } },
      { value: 'S$26.7K', label: { en: 'Annual SGD/USD FX Saved', id: 'Hemat FX Tahunan' } },
      { value: '180+', label: { en: 'Monthly Batch Payouts', id: 'Pembayaran Massal/Bln' } },
    ],
    auditRows: {
      en: [
        { metric: 'SGD <-> USD Retainer FX', before: '250 bps bank conversion', after: '35 bps transparent tier', productSlug: 'global-fx-transfers' },
        { metric: 'Contractor Payout Workflow', before: 'Manual bank CSV uploads', after: '1-click multi-currency batch', productSlug: 'global-fx-transfers' },
        { metric: 'Project Media Spend Cards', before: 'Shared founder credit card', after: 'Per-client MCC-locked virtual cards', productSlug: 'corporate-cards' },
        { metric: 'Bookkeeping Reconciliation', before: '36 hours/month manual coding', after: 'Automated Xero + Jurnal sync', productSlug: 'accounting-erp-api' },
      ],
      id: [
        { metric: 'Konversi Retainer SGD <-> USD', before: '250 bps konversi bank', after: '35 bps tarif transparan', productSlug: 'global-fx-transfers' },
        { metric: 'Pembayaran Tim Kontraktor', before: 'Unggah CSV manual di 2 bank', after: 'Batch multi-mata uang 1 klik', productSlug: 'global-fx-transfers' },
        { metric: 'Kartu Belanja Media Klien', before: 'Kartu kredit pribadi bersama', after: 'Kartu virtual MCC per proyek', productSlug: 'corporate-cards' },
        { metric: 'Rekonsiliasi Pembukuan', before: '36 jam/bulan pemetaan manual', after: 'Sinkronisasi Xero + Jurnal otomatis', productSlug: 'accounting-erp-api' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Retainers arrived in US checking while 65 engineers and designers billed in SGD and IDR, forcing expensive wire conversions and 36 hours of monthly receipt chasing.',
        custodyDiligence: 'Verified ACRA BizFile onboarding for Singapore HQ and FinCEN CDD compliance for the US LLC in 48 hours.',
        cutover: 'Issued project-specific virtual cards locked to ad-platform MCCs and connected Xero & Mekari Jurnal webhooks.',
        outcome: 'Reclaimed S$26,711/year in FX spread and cut monthly finance close from 9 days down to 4.5 days.',
      },
      id: {
        bottleneck: 'Pendapatan klien masuk di rekening AS sementara 65 talenta dibayar dalam SGD dan IDR, menimbulkan biaya kawat mahal dan 36 jam rekonsiliasi manual.',
        custodyDiligence: 'Menyelesaikan verifikasi ACRA BizFile Singapura dan kepatuhan FinCEN CDD AS dalam 48 jam.',
        cutover: 'Menerbitkan kartu virtual khusus proyek terkunci pada MCC iklan digital serta menghubungkan Xero & Mekari Jurnal.',
        outcome: 'Menghemat S$26.711/tahun dari spread FX dan mempercepat tutup buku bulanan dari 9 hari menjadi 4,5 hari.',
      },
    },
    replicateParams: { mode: 'fx', sendCcy: 'SGD', recvCcy: 'USD', monthlyVolume: 100_000 },
  },
  {
    slug: 'asean-precision-logistics',
    category: 'multi-entity',
    companyName: 'Merlion Freight Holdings (Illustrative Fixture)',
    entities: 'SG HQ · PT Indonesia Logistics · AU Pty Ltd',
    corridors: 'SGD / IDR / AUD / USD',
    erpStack: 'Oracle NetSuite',
    cutoverWindow: '8 Business Days',
    executiveName: 'Evelyn Lim',
    executiveRole: { en: 'Group CFO, ASEAN Logistics', id: 'Group CFO, Logistik ASEAN' },
    portraitSrc: '/assets/aistudio/Woman_posing_for_corporate_portrait_c2f1b1af_1e04fe70.jpg',
    contextImageSrc: '/assets/aistudio/Modern_office_interior_with_conf__e05e9f83_46ff0c73.jpg',
    contextImageAlt: 'Executive treasury conference room overlooking skyline',
    headline: {
      en: 'Zero Unapproved Port Disbursements With 3-Tier Maker-Checker Controls',
      id: 'Nol Pencairan Tanpa Otorisasi Melalui Kontrol Maker-Checker 3 Tingkat',
    },
    summary: {
      en: 'Standardized regional treasury governance across three ASEAN & Australian entities with FIDO2 hardware-key wire sign-offs and live FX shock visibility.',
      id: 'Menstandardisasi tata kelola treasuri di tiga entitas ASEAN & Australia dengan otorisasi kunci FIDO2 dan visibilitas guncangan FX.',
    },
    quote: {
      en: 'Managing port customs disbursements in Jakarta, Singapore, and Sydney used to require three incompatible bank tokens. Now every transfer above $25K routes to my FIDO2 key.',
      id: 'Mengelola pembayaran kepabeanan di Jakarta, Singapura, dan Sydney dulu membutuhkan tiga token bank terpisah. Kini setiap transfer di atas $25K otomatis masuk ke kunci FIDO2 saya.',
    },
    kpis: [
      { value: '3 Entities', label: { en: 'Consolidated Ledger', id: 'Entitas Terkonsolidasi' } },
      { value: '100%', label: { en: 'Dual-Control Coverage', id: 'Cakupan Dual-Control' } },
      { value: '25 bps', label: { en: 'Enterprise Major FX', id: 'FX Enterprise Utama' } },
    ],
    auditRows: {
      en: [
        { metric: 'Cross-Border Payment Approvals', before: 'Email PDFs + physical tokens', after: '3-tier RBAC + FIDO2 sign-off', productSlug: 'spend-controls-approvals' },
        { metric: 'FX Exposure Monitoring', before: 'Monthly spreadsheet consolidation', after: 'Live +/-10% USD/IDR stress view', productSlug: 'treasury-yield' },
        { metric: 'Enterprise FX Spread', before: '185 bps negotiated bank rate', after: '25 bps major / 35 bps IDR', productSlug: 'global-fx-transfers' },
        { metric: 'External Audit Prep', before: '3 weeks manual log gathering', after: 'Instant 7-year immutable export', productSlug: 'spend-controls-approvals' },
      ],
      id: [
        { metric: 'Persetujuan Pembayaran Regional', before: 'Email PDF + token fisik terpisah', after: 'RBAC 3 tingkat + otorisasi FIDO2', productSlug: 'spend-controls-approvals' },
        { metric: 'Pemantauan Eksposur Kurs', before: 'Konsolidasi Excel bulanan', after: 'Uji stres USD/IDR +/-10% real-time', productSlug: 'treasury-yield' },
        { metric: 'Spread FX Korporat', before: '185 bps kurs negosiasi bank', after: '25 bps utama / 35 bps IDR', productSlug: 'global-fx-transfers' },
        { metric: 'Persiapan Audit Eksternal', before: '3 minggu pengumpulan log manual', after: 'Ekspor jejak audit permanen instan', productSlug: 'spend-controls-approvals' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Port fees and freight settlements across Singapore, Indonesia, and Australia operated in siloed bank accounts, exposing the group to untracked Rupiah swings and slow physical token sign-offs.',
        custodyDiligence: 'Group treasury audited ISO/IEC 27001:2022 controls, PCI 4.0.1 MFA requirements, and safeguarding trust structures across all three jurisdictions.',
        cutover: 'Rolled out Enterprise Treasury over 8 business days with NetSuite OneWorld entity tagging and FIDO2 hardware keys for executive approvers.',
        outcome: 'Achieved 100% maker-checker audit coverage, cut enterprise FX spread to 25 bps on major pairs, and gave the board live FX stress-testing.',
      },
      id: {
        bottleneck: 'Biaya kepelabuhanan dan kargo di Singapura, Indonesia, dan Australia berjalan di rekening bank terpisah sehingga eksposur Rupiah sulit dipantau secara harian.',
        custodyDiligence: 'Tim treasuri grup meninjau kontrol ISO/IEC 27001:2022, persyaratan MFA PCI 4.0.1, dan struktur kustodian di ketiga yurisdiksi.',
        cutover: 'Implementasi paket Enterprise Treasury selama 8 hari kerja dengan pemetaan NetSuite OneWorld dan kunci FIDO2 untuk direksi.',
        outcome: 'Mencapai 100% kepatuhan dual-control audit, menekan spread FX menjadi 25 bps, dan menghadirkan simulasi stres kurs langsung bagi dewan direksi.',
      },
    },
    replicateParams: { mode: 'treasury', idleCashUsd: 8_000_000, monthlyBurnUsd: 240_000 },
  },
  {
    slug: 'nordic-apac-medtech-group',
    category: 'multi-entity',
    companyName: 'Helios BioDiagnostics (Illustrative Fixture)',
    entities: 'EU B.V. · SG APAC Hub · US Inc.',
    corridors: 'EUR / USD / SGD / JPY',
    erpStack: 'SAP Business One',
    cutoverWindow: '7 Business Days',
    executiveName: 'Clara Lindholm',
    executiveRole: { en: 'Head of Treasury, MedTech Group', id: 'Head of Treasury, Grup MedTech' },
    portraitSrc: '/assets/aistudio/Woman_wearing_dark_blazer_334a022a_a027f8b9.jpg',
    contextImageSrc: '/assets/aistudio/Minimalist_design_and_engineerin__7d9f90cd_9b44f37a.jpg',
    contextImageAlt: 'Clean minimalist engineering and design studio workspace',
    headline: {
      en: '2.40% Net EUR & 3.95% Net USD Yield With Zero Weekend FX Penalties',
      id: 'Imbal Hasil 2,40% EUR & 3,95% USD Tanpa Penalti FX Akhir Pekan',
    },
    summary: {
      en: 'Eliminated 100 bps weekend FX surcharges on Tokyo–Amsterdam reagent shipments while putting $12M in multi-currency reserves into sovereign MMFs.',
      id: 'Menghapus biaya tambahan FX akhir pekan 100 bps pada pengadaan Tokyo–Amsterdam sekaligus mengoptimalkan cadangan $12M pada MMF obligasi negara.',
    },
    quote: {
      en: 'Other neo-banks surprised us with 1% weekend FX penalties whenever our APAC procurement team settled urgent Japanese supplier invoices on Friday evenings CET.',
      id: 'Neobank lain mengejutkan kami dengan biaya akhir pekan 1% setiap tim pengadaan APAC melunasi faktur pemasok Jepang di luar jam pasar Eropa.',
    },
    kpis: [
      { value: '15 bps', label: { en: 'Enterprise Advisory Tier', id: 'Biaya Manajemen Enterprise' } },
      { value: '0 bps', label: { en: 'Weekend FX Surcharge', id: 'Biaya Akhir Pekan' } },
      { value: '$12M', label: { en: 'Multi-Currency AUM', id: 'Cadangan Dikelola' } },
    ],
    auditRows: {
      en: [
        { metric: 'EUR -> JPY Weekend Execution', before: '60 bps + 100 bps weekend fee', after: '25 bps flat, 0 bps weekend', productSlug: 'global-fx-transfers' },
        { metric: 'Multi-Currency Treasury Fee', before: '45 bps private bank wrapper', after: '15 bps Enterprise tier (>=$10M)', productSlug: 'treasury-yield' },
        { metric: 'Redemption Liquidity', before: '30-day term deposit lockup', after: 'Same-day T+0 USD / T+1 EUR', productSlug: 'treasury-yield' },
        { metric: 'ISO 20022 Bank Feed', before: 'Manual SFTP reconciliation', after: 'Automated CAMT.053 -> SAP B1', productSlug: 'accounting-erp-api' },
      ],
      id: [
        { metric: 'Eksekusi EUR -> JPY Akhir Pekan', before: '60 bps + 100 bps biaya akhir pekan', after: '25 bps flat, 0 bps akhir pekan', productSlug: 'global-fx-transfers' },
        { metric: 'Biaya Manajemen Treasuri', before: '45 bps produk private banking', after: '15 bps paket Enterprise (>=$10M)', productSlug: 'treasury-yield' },
        { metric: 'Likuiditas Penarikan Dana', before: 'Deposito berjangka 30 hari', after: 'T+0 USD / T+1 EUR tanpa penalti', productSlug: 'treasury-yield' },
        { metric: 'Bank Feed ISO 20022', before: 'Rekonsiliasi SFTP manual', after: 'CAMT.053 otomatis -> SAP B1', productSlug: 'accounting-erp-api' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Cross-timezone procurement between Amsterdam, Singapore, and Tokyo repeatedly triggered weekend FX surcharges on subscription fintech apps while EUR/USD reserves sat trapped in 30-day term deposits.',
        custodyDiligence: 'Validated GDPR cross-border safeguards, US broker-dealer segregation, and 99.5%+ sovereign instrument mandates.',
        cutover: 'Connected automated ISO 20022 CAMT.053 feeds into SAP Business One and migrated $12M across USD and EUR sovereign liquidity funds.',
        outcome: 'Locked in the 15 bps Enterprise advisory tier with zero weekend FX penalties and same-day operating liquidity.',
      },
      id: {
        bottleneck: 'Pengadaan lintas zona waktu antara Amsterdam, Singapura, dan Tokyo sering terkena biaya FX akhir pekan sementara kas EUR/USD terkunci pada deposito 30 hari.',
        custodyDiligence: 'Memvalidasi kepatuhan perlindungan data GDPR, kustodian efek AS, dan mandat 99,5%+ surat utang negara.',
        cutover: 'Menghubungkan aliran ISO 20022 CAMT.053 otomatis ke SAP Business One serta mengalihkan $12M ke instrumen likuiditas USD dan EUR.',
        outcome: 'Memperoleh tarif manajemen Enterprise 15 bps tanpa biaya akhir pekan dengan likuiditas operasional hari sama.',
      },
    },
    replicateParams: { mode: 'treasury', idleCashUsd: 12_000_000, monthlyBurnUsd: 310_000 },
  },
  {
    slug: 'pt-kreasi-tekstil-ekspor',
    category: 'trade',
    companyName: 'PT Kreasi Tekstil Ekspor (Illustrative Fixture)',
    entities: 'PT Indonesia (Bandung & Jakarta)',
    corridors: 'USD / EUR / IDR',
    erpStack: 'Accurate Online + DJP Coretax',
    cutoverWindow: '4 Business Days',
    executiveName: 'Siti Rahmawati',
    executiveRole: { en: 'CFO, Indonesian Textile Exporter', id: 'CFO, Eksportir Tekstil Indonesia' },
    portraitSrc: '/assets/aistudio/Woman_wearing_hijab_posing_84c03d02_f425896f.jpg',
    contextImageSrc: '/assets/aistudio/Textile_studio_interior_with_fab__16831bb0_4e0e8b31.jpg',
    contextImageAlt: 'Modern Indonesian textile manufacturing and export warehouse',
    headline: {
      en: 'Rp 342M/Year Saved on Cross-Border Raw Material Imports & Buyer Collections',
      id: 'Hemat Rp 342 Juta/Tahun untuk Impor Bahan Baku & Penerimaan Ekspor',
    },
    summary: {
      en: 'Matched USD/EUR export receivables directly against overseas machinery and yarn invoices without forced double-conversion through Rupiah.',
      id: 'Mencocokkan piutang ekspor USD/EUR langsung dengan faktur bahan baku luar negeri tanpa konversi ganda melalui Rupiah.',
    },
    quote: {
      en: 'Previously, our local bank forced every USD buyer payment into IDR and charged us a second 3% spread when paying overseas yarn suppliers. Holding native USD cut our FX leakage by 86%.',
      id: 'Sebelumnya, bank lokal mengonversi penerimaan USD kami ke IDR lalu mengenakan spread 3% lagi saat membayar pemasok benang luar negeri. Menyimpan USD asli memangkas kebocoran FX 86%.',
    },
    kpis: [
      { value: 'Rp 342M/yr', label: { en: 'Annual FX Leakage Saved', id: 'Kebocoran FX Dihemat/Thn' } },
      { value: '-86.4%', label: { en: 'FX Cost Reduction', id: 'Penurunan Biaya FX' } },
      { value: 'Coretax', label: { en: 'Export-Ready Tax Pack', id: 'Paket Siap DJP Coretax' } },
    ],
    auditRows: {
      en: [
        { metric: 'Export Receivable Handling', before: 'Forced USD -> IDR -> USD', after: 'Native USD & EUR holding accounts', productSlug: 'multi-currency-accounts' },
        { metric: 'IDR -> USD Supplier FX', before: '320 bps commercial bank spread', after: '45 bps interbank cross-rate', productSlug: 'global-fx-transfers' },
        { metric: 'KYB Compliance Readiness', before: '3 weeks physical branch paperwork', after: 'Digital OSS NIB/AHU + UBO check', productSlug: 'spend-controls-approvals' },
        { metric: 'Tax & FX Gain/Loss Prep', before: 'Manual Excelkurs KMK matching', after: 'Accurate Online + Coretax pack', productSlug: 'accounting-erp-api' },
      ],
      id: [
        { metric: 'Penanganan Piutang Ekspor', before: 'Konversi paksa USD -> IDR -> USD', after: 'Simpan saldo USD & EUR asli', productSlug: 'multi-currency-accounts' },
        { metric: 'Pembayaran Impor IDR -> USD', before: '320 bps spread bank komersial', after: '45 bps kurs tengah interbank', productSlug: 'global-fx-transfers' },
        { metric: 'Kesiapan Kepatuhan KYB', before: '3 minggu berkas cabang fisik', after: 'Verifikasi digital NIB/AHU + UBO', productSlug: 'spend-controls-approvals' },
        { metric: 'Persiapan Pajak & Kurs', before: 'Rekonsiliasi manual Excel', after: 'Paket Accurate Online + Coretax', productSlug: 'accounting-erp-api' },
      ],
    },
    narrative: {
      en: {
        bottleneck: 'Double currency conversion on Rp 1B/month of import-export flows eroded manufacturing margins by over Rp 342M annually.',
        custodyDiligence: 'Completed digital verification of NIB (OSS RBA), Akta, SK Kemenkumham, 16-digit NPWP, and Perpres 13/2018 UBO declarations.',
        cutover: 'Opened local USD and EUR receiving details for international apparel brands while maintaining BI-FAST disbursements for Bandung factory payroll.',
        outcome: 'Cut total FX costs by 86.4% and automated Accurate Online and DJP Coretax voucher documentation.',
      },
      id: {
        bottleneck: 'Konversi ganda pada arus ekspor-impor Rp 1 miliar/bulan menggerus margin manufaktur lebih dari Rp 342 juta setiap tahun.',
        custodyDiligence: 'Menyelesaikan verifikasi digital NIB (OSS RBA), Akta, SK Kemenkumham, NPWP 16-digit, dan deklarasi Pemilik Manfaat Perpres 13/2018.',
        cutover: 'Membuka detail rekening penerima USD dan EUR lokal untuk pembeli internasional sambil mempertahankan pencairan BI-FAST untuk pabrik di Bandung.',
        outcome: 'Menekan total biaya FX sebesar 86,4% dan mengotomatiskan dokumentasi Accurate Online serta paket DJP Coretax.',
      },
    },
    replicateParams: { mode: 'fx', sendCcy: 'IDR', recvCcy: 'USD', monthlyVolume: 1_000_000_000 },
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyData | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
