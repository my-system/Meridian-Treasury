// lib/i18n/dictionaries.ts — Authentic EN & ID Institutional Treasury Copywriting

export type Locale = 'en' | 'id';

export function isValidLocale(val: string): val is Locale {
  return val === 'en' || val === 'id';
}

export interface SiteDictionary {
  brandName: string;
  nav: {
    products: string;
    treasury: string;
    fxPayments: string;
    pricing: string;
    security: string;
    customers: string;
    liveSandbox: string;
    openAccount: string;
  };
  megaMenu: {
    coreProducts: string;
    byUseCase: string;
    liveRatesTitle: string;
    liveRatesBadge: string;
    openFullComparator: string;
    useCases: ReadonlyArray<{ title: string; subtitle: string; href: string }>;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    custodyStrip: string;
    custodyStripLink: string;
    telemetry: ReadonlyArray<{ value: string; label: string; href: string }>;
    consoleKicker: string;
    consoleTitle: string;
    consoleSubtitle: string;
    consoleCta: string;
    suiteTitle: string;
    suiteSubtitle: string;
    fxProofTitle: string;
    fxProofSubtitle: string;
    custodyTitle: string;
    custodySubtitle: string;
    custodyCta: string;
    casesTitle: string;
    casesSubtitle: string;
    casesAllLink: string;
    bottomTitle: string;
    bottomSubtitle: string;
    bottomCtaPrimary: string;
    bottomCtaSecondary: string;
    bottomFoot: string;
  };
  disclosures: {
    compact: string;
    nonDepositYield: string;
    usFdic: string;
    sgMas: string;
    idBiOjk: string;
    privacySummary: string;
  };
  footer: {
    platform: string;
    treasuryCorridors: string;
    trustGovernance: string;
    companyOffices: string;
    regulatoryLedgerTitle: string;
  };
}

export const DICTIONARIES: Record<Locale, SiteDictionary> = {
  en: {
    brandName: 'Meridian Treasury',
    nav: {
      products: 'Products',
      treasury: 'Treasury',
      fxPayments: 'FX & Payments',
      pricing: 'Pricing',
      security: 'Security',
      customers: 'Customers',
      liveSandbox: 'Live Sandbox',
      openAccount: 'Open Account',
    },
    megaMenu: {
      coreProducts: 'Core Platform Capabilities',
      byUseCase: 'By Business Use Case',
      liveRatesTitle: 'Mid-Market FX Snapshot (Nov 2026)',
      liveRatesBadge: 'From 25 bps · 0% weekend markup',
      openFullComparator: 'Open Full FX Comparator',
      useCases: [
        {
          title: 'Startups & Remote Agencies',
          subtitle: 'Multi-currency receiving, instant cards & Xero/QBO sync',
          href: '/products/multi-currency-accounts',
        },
        {
          title: 'Multi-Entity CFOs & Controllers',
          subtitle: 'Consolidated liquidity, MMF yield & NetSuite/Accurate close',
          href: '/treasury',
        },
        {
          title: 'Cross-Border Importers & Exporters',
          subtitle: 'Local clearing in 120+ markets & instant MT-103 receipts',
          href: '/fx-payments',
        },
        {
          title: 'Security & Audit Teams',
          subtitle: 'Segregated custody, FIDO2 MFA & PCI DSS v4.0.1 posture',
          href: '/security',
        },
      ],
    },
    home: {
      heroTitle: 'Multi-Currency Treasury and Cross-Border FX—Engineered for Zero Hidden Spreads.',
      heroSubtitle:
        'Hold local receiving accounts in 7 core currencies, execute interbank FX from 25 bps, and deploy idle reserves into institutional money market funds—under one multi-entity ledger.',
      ctaPrimary: 'Open Business Account',
      ctaSecondary: 'Launch Live Sandbox',
      custodyStrip:
        'Financial technology platform, not a bank. US operating deposits eligible for up to $5M pass-through FDIC sweep via Member FDIC partners; SG client funds safeguarded under MAS PSA s.23; ID rails via BI-licensed PJP partners.',
      custodyStripLink: 'Inspect custody architecture',
      telemetry: [
        { value: '25–45 bps', label: 'Transparent Major FX Spread', href: '/fx-payments' },
        { value: 'Up to 3.95%', label: 'Indicative Net USD MMF Yield (Nov 2026)', href: '/treasury' },
        { value: '120+ Markets', label: 'Local-Rail Payouts (T+0 / Same-Day)', href: '/fx-payments' },
        { value: 'PCI 4.0.1', label: '& ISO/IEC 27001:2022 Target Controls', href: '/security' },
      ],
      consoleKicker: 'Multi-Entity Liquidity Workbench',
      consoleTitle: 'Consolidate SG, Indonesia, and US Cash—and Stress-Test FX Exposure in Real Time.',
      consoleSubtitle:
        'Filter operating balances across legal entities, switch group reporting currency, and model +/-10% USD/IDR or USD/EUR currency shocks without manual spreadsheet aggregation.',
      consoleCta: 'Simulate Full Treasury & Runway',
      suiteTitle: 'Six Institutional Modules. One Segregated Multi-Entity Ledger.',
      suiteSubtitle:
        'Replace fragmented local bank portals, opaque FX brokers, and disconnected expense apps with a unified operating and treasury suite.',
      fxProofTitle: 'Audit Every Basis Point Before You Wire.',
      fxProofSubtitle:
        'Commercial banks conceal 150–400 bps inside unpublished Telegraphic Transfer rates alongside $35 wire fees and $25 correspondent lifting deductions. Meridian publishes live interbank mid-market rates and exact basis-point tiers upfront.',
      custodyTitle: 'Legal Asset Segregation Engineered for Post-2024 CFO Due Diligence.',
      custodySubtitle:
        'Platform software never commingles corporate cash. Operating deposits and money market securities sit in legally ring-fenced institutional custodians across the US, Singapore, and Indonesia.',
      custodyCta: 'Inspect Security & Compliance Dossier',
      casesTitle: 'Quantified ROI Across APAC & Global Finance Teams.',
      casesSubtitle:
        'Illustrative blueprint case fixtures modeled across Series B SaaS groups, Indonesian exporters, and multi-entity agencies.',
      casesAllLink: 'View all case studies',
      bottomTitle: 'Consolidate Multi-Currency Cash Without Legacy Bank Spreads.',
      bottomSubtitle:
        'Run a 2-minute KYB eligibility check to view your exact pricing tier, basis-point spread, and jurisdiction document checklist upfront.',
      bottomCtaPrimary: 'Check KYB Eligibility (2 Min)',
      bottomCtaSecondary: 'Launch Interactive Sandbox',
      bottomFoot: 'No minimum deposit on Growth · Published basis-point pricing · Dedicated APAC & Global Treasury Desk',
    },
    disclosures: {
      compact:
        'Meridian Treasury Technologies is a financial technology company, not an FDIC-insured or SDIC-insured bank. Operating deposit services and safeguarding are provided through licensed partner banks and regulated payment institutions in each jurisdiction.',
      nonDepositYield:
        'Indicative 3.95% net USD yield (4.20% gross less 25 bps advisory fee) as of November 30, 2026. Variable, not guaranteed, and subject to market conditions. Money market funds are securities—not FDIC/SDIC/LPS-insured bank deposits—and may lose value.',
      usFdic:
        'United States (12 CFR Part 328): Meridian Treasury Technologies is a financial technology company, not an FDIC-insured bank. Banking services are provided by Member FDIC partner banks. FDIC deposit insurance covers the failure of an insured bank. Up to $5M pass-through FDIC sweep eligibility requires satisfaction of specific pass-through conditions.',
      sgMas:
        'Singapore (MAS Payment Services Act 2019 s.23): Relevant money received for Singapore accounts is safeguarded no later than the next business day in segregated trust accounts held at Tier-1 safeguarding banks. Safeguarded client funds are not insured under the Singapore Deposit Insurance Corporation (SDIC).',
      idBiOjk:
        'Indonesia (BI PBI No. 10/2025 & OJK UUPM): Domestic IDR clearing and cross-border remittance rails operate via Bank Indonesia-licensed Penyedia Jasa Pembayaran (PJP) and commercial bank partners. Indonesian money market fund assets are legally segregated at OJK-licensed Bank Kustodian institutions and are not guaranteed by LPS.',
      privacySummary:
        'Cross-Border Data Governance: Corporate KYC/KYB records are processed as Specific Financial Data under UU PDP No. 27/2022 (Indonesia), PDPA (Singapore), and GDPR (EU). Data Protection Officer: dpo@meridiantreasury.example.',
    },
    footer: {
      platform: 'Platform',
      treasuryCorridors: 'Treasury & Corridors',
      trustGovernance: 'Trust & Governance',
      companyOffices: 'Company & Offices',
      regulatoryLedgerTitle: 'Statutory Custody & Multi-Jurisdictional Regulatory Disclosures',
    },
  },
  id: {
    brandName: 'Meridian Treasury',
    nav: {
      products: 'Produk',
      treasury: 'Treasuri',
      fxPayments: 'FX & Pembayaran',
      pricing: 'Harga',
      security: 'Keamanan',
      customers: 'Studi Kasus',
      liveSandbox: 'Sandbox Live',
      openAccount: 'Buka Akun',
    },
    megaMenu: {
      coreProducts: 'Kapabilitas Inti Platform',
      byUseCase: 'Berdasarkan Kebutuhan Bisnis',
      liveRatesTitle: 'Kurs Tengah Pasar (Nov 2026)',
      liveRatesBadge: 'Mulai 25 bps · Tanpa biaya akhir pekan',
      openFullComparator: 'Buka Kalkulator FX Lengkap',
      useCases: [
        {
          title: 'Startup & Agensi Global',
          subtitle: 'Rekening lokal 7 mata uang, kartu virtual & sinkronisasi Xero/Accurate',
          href: '/products/multi-currency-accounts',
        },
        {
          title: 'CFO & Controller Multi-Entitas',
          subtitle: 'Konsolidasi kas, imbal hasil pasar uang & tutup buku NetSuite/Jurnal',
          href: '/treasury',
        },
        {
          title: 'Eksportir & Importir Lintas Negara',
          subtitle: 'Kliring lokal 120+ negara & bukti transfer MT-103 instan',
          href: '/fx-payments',
        },
        {
          title: 'Tim Audit & Kepatuhan',
          subtitle: 'Pemisahan dana kustodian, MFA FIDO2 & kontrol PCI DSS v4.0.1',
          href: '/security',
        },
      ],
    },
    home: {
      heroTitle: 'Treasuri Multi-Mata Uang & FX Lintas Negara—Tanpa Selisih Kurs Tersembunyi.',
      heroSubtitle:
        'Kelola rekening lokal di 7 mata uang utama, eksekusi konversi FX transparan mulai 25 bps, dan optimalkan kas menganggur pada instrumen pasar uang institusional dalam satu dasbor multi-entitas.',
      ctaPrimary: 'Buka Akun Korporat',
      ctaSecondary: 'Coba Sandbox Interaktif',
      custodyStrip:
        'Platform teknologi finansial, bukan bank. Dana operasional disimpan terpisah melalui mitra bank berizin (FDIC sweep hingga $5M di AS, rekening trust MAS s.23 di Singapura, serta mitra PJP berizin Bank Indonesia).',
      custodyStripLink: 'Tinjau arsitektur kustodi',
      telemetry: [
        { value: '25–45 bps', label: 'Spread FX Transparan Mata Uang Utama', href: '/fx-payments' },
        { value: 'Hingga 3,95%', label: 'Imbal Hasil Indikatif MMF USD Bersih (Nov 2026)', href: '/treasury' },
        { value: '120+ Negara', label: 'Kliring Jalur Lokal (T+0 / Hari Sama)', href: '/fx-payments' },
        { value: 'PCI 4.0.1', label: '& Target Kontrol ISO/IEC 27001:2022', href: '/security' },
      ],
      consoleKicker: 'Dasbor Likuiditas Multi-Entitas',
      consoleTitle: 'Konsolidasikan Kas Singapura, Indonesia & AS—Uji Stres Kurs Secara Real-Time.',
      consoleSubtitle:
        'Filter saldo operasional lintas entitas hukum, ubah mata uang pelaporan grup, dan simulasikan guncangan kurs USD/IDR atau USD/EUR +/-10% tanpa kompilasi spreadsheet manual.',
      consoleCta: 'Simulasikan Treasuri & Runway Lengkap',
      suiteTitle: 'Enam Modul Institusional. Satu Buku Besar Multi-Entitas Terpisah.',
      suiteSubtitle:
        'Gantikan portal bank konvensional yang terpisah, broker FX tertutup, dan aplikasi biaya terfragmentasi dengan satu sistem operasi treasuri.',
      fxProofTitle: 'Audit Setiap Basis Poin Sebelum Mengirim Dana.',
      fxProofSubtitle:
        'Bank komersial umumnya menyembunyikan spread 150–400 bps pada kurs Telegraphic Transfer di luar biaya kawat $35 dan potongan bank koresponden $25. Meridian menampilkan kurs tengah interbank dan biaya bps secara terbuka.',
      custodyTitle: 'Pemisahan Aset Hukum Dirancang untuk Uji Tuntas Direksi & Auditor.',
      custodySubtitle:
        'Perangkat lunak platform tidak pernah mencampur dana nasabah. Kas operasional dan unit reksa dana pasar uang dipisahkan secara hukum pada bank mitra dan Bank Kustodian berizin di AS, Singapura, dan Indonesia.',
      custodyCta: 'Buka Dokumen Keamanan & Kepatuhan',
      casesTitle: 'ROI Terukur di Seluruh Tim Keuangan APAC & Indonesia.',
      casesSubtitle:
        'Model studi kasus ilustratif yang disusun berdasarkan parameter operasional SaaS Seri B, eksportir manufaktur Indonesia, dan grup agensi regional.',
      casesAllLink: 'Lihat semua studi kasus',
      bottomTitle: 'Konsolidasikan Kas Multi-Mata Uang Tanpa Spread Bank Konvensional.',
      bottomSubtitle:
        'Lakukan cek kelayakan KYB 2 menit untuk melihat paket yang direkomendasikan, indikasi spread bps, dan daftar dokumen resmi sebelum mengunggah berkas.',
      bottomCtaPrimary: 'Cek Kelayakan KYB (2 Menit)',
      bottomCtaSecondary: 'Coba Sandbox Interaktif',
      bottomFoot: 'Tanpa saldo minimum di paket Growth · Biaya bps transparan · Tim Treasuri APAC & Jakarta',
    },
    disclosures: {
      compact:
        'Meridian Treasury Technologies adalah perusahaan teknologi finansial, bukan bank yang dijamin FDIC, SDIC, maupun LPS. Layanan penyimpanan dana dan kliring dijalankan melalui mitra bank dan lembaga pembayaran berizin di masing-masing yurisdiksi.',
      nonDepositYield:
        'Imbal hasil indikatif USD 3,95% bersih (4,20% bruto dikurangi biaya manajemen 25 bps) per 30 November 2026. Bersifat variabel, tidak dijamin, bukan simpanan bank/LPS/FDIC, dan mengandung risiko pasar.',
      usFdic:
        'Amerika Serikat (12 CFR Part 328): Meridian Treasury Technologies adalah perusahaan teknologi finansial, bukan bank berizin FDIC. Layanan perbankan disediakan oleh bank mitra Member FDIC. Perlindungan pass-through FDIC hingga $5M berlaku sepanjang persyaratan hukum terpenuhi.',
      sgMas:
        'Singapura (MAS Payment Services Act 2019 s.23): Dana klien untuk akun Singapura dilindungi paling lambat hari kerja berikutnya pada rekening trust terpisah di bank kustodian Tier-1, dan tidak termasuk cakupan asuransi simpanan SDIC.',
      idBiOjk:
        'Indonesia (PBI No. 10/2025 Bank Indonesia & UUPM OJK): Kliring IDR domestik dan remitansi lintas negara beroperasi melalui mitra Penyedia Jasa Pembayaran (PJP) dan bank umum berizin Bank Indonesia. Aset pasar uang Indonesia dipisahkan secara hukum pada Bank Kustodian berizin OJK dan tidak dijamin LPS.',
      privacySummary:
        'Tata Kelola Data Lintas Negara: Data keuangan dan KYB diproses sebagai Data Pribadi Spesifik sesuai UU PDP No. 27/2022 (Pasal 4(2)(f)), PDPA Singapura, dan GDPR. Pejabat Pelindung Data (DPO): dpo@meridiantreasury.example.',
    },
    footer: {
      platform: 'Platform',
      treasuryCorridors: 'Treasuri & Koridor',
      trustGovernance: 'Keamanan & Kepatuhan',
      companyOffices: 'Perusahaan & Kantor',
      regulatoryLedgerTitle: 'Pengungkapan Kustodi Hukum & Kepatuhan Multi-Yurisdiksi',
    },
  },
};
