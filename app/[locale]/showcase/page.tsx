import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isValidLocale, Locale } from '@/lib/i18n/dictionaries';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { MotionGraphicStage } from '@/components/showcase/MotionGraphicStage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isId = locale === 'id';
  return {
    title: isId
      ? 'Motion Graphic Showcase — Meridian Treasury'
      : 'Motion Graphic Product Showcase — Meridian Treasury',
    description: isId
      ? 'Presentasi motion graphic interaktif 7 adegan dari platform Meridian Treasury: FX antarbank, kurva yield treasuri, kartu titanium 3D, konsol stres kurs multi-entitas, dan kesiapan KYB.'
      : 'Interactive 7-scene motion graphic showcase of the Meridian Treasury platform: interbank FX engine, Fritsch-Carlson treasury yield curve, 3D titanium cards, multi-entity FX stress console, and KYB readiness.',
  };
}

export default async function ShowcasePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const isId = locale === 'id';

  return (
    <div className="bg-[#F7F8FA]">
      <BreadcrumbsBar
        items={[
          { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
          { name: isId ? 'Motion Graphic Showcase' : 'Motion Graphic Showcase', path: `/${locale}/showcase` },
        ]}
      />

      <section className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-3xl">
            <p className="font-ledger text-[11px] font-semibold text-[#047857]">
              {isId
                ? 'PRESENTASI MOTION GRAPHIC · 7 ADEGAN REAL-TIME · 16:9 & 9:16'
                : 'INTERACTIVE MOTION GRAPHIC SHOWREEL · 7 LIVE SCENES · 16:9 & 9:16'}
            </p>
            <h1 className="mt-1 font-display text-[24px] font-bold tracking-[-0.025em] text-[#0B0F17] sm:text-[30px]">
              {isId
                ? 'Showcase Animasi Platform Meridian Treasury'
                : 'Meridian Treasury — Interactive Platform Showreel'}
            </h1>
            <p className="mt-1 text-[14px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Seluruh angka, kurva SVG monoton, simulasi kartu 3D, dan konsolidasi kurs dihitung langsung dari mesin finansial website. Gunakan mode 16:9 untuk presentasi atau 9:16 untuk Reels.'
                : 'Every figure, monotone SVG trajectory, 3D titanium card swipe, and multi-entity FX stress test is computed live by the platform financial engines. Switch between 16:9 widescreen and 9:16 vertical reels.'}
            </p>
          </div>
        </div>

        <MotionGraphicStage locale={locale as Locale} />
      </section>
    </div>
  );
}
