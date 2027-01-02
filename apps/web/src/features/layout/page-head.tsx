import Image from 'next/image';
import Link from 'next/link';
import { classNames } from '@/components/class-names';
import { CropMarks } from '@/components/marks';
import { INK_FILLS } from '@/components/tone';
import { XLink } from '@/components/x-link';
import { CheckButton } from '@/features/scan/check-button';
import { HeaderSearch } from '@/features/scan/header-search';
import { WalletButton } from '@/features/wallet/wallet-button';
import { MenuButton } from './menu-button';
import { NavigationLinks } from './navigation-links';
import { SITE_PAGES, type SitePage } from './pages';

interface PageHeadProps {
  page: SitePage;
  /** Shows the small name and page number that every inner page has. */
  hasFolio: boolean;
}

export function PageHead({ page, hasFolio }: PageHeadProps) {
  return (
    <div className="relative z-1 px-4 pt-3 md:px-8 lg:px-12">
      <CropMarks />
      <ColorBar />
      <div className="flex items-start justify-between gap-3 pb-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="SUS Check home"
            className="inline-flex shrink-0 items-center"
          >
            <Image
              src="/logo.png"
              alt="SUS Check"
              width={28}
              height={28}
              unoptimized
              className="size-7 rounded-sm"
            />
          </Link>
          <div className="hidden lg:block">
            <NavigationLinks activePage={page} />
          </div>
          <div className="lg:hidden">
            <MenuButton />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <XLink />
          <WalletButton />
        </div>
      </div>
      {hasFolio && (
        <div className="agate flex items-center justify-between gap-4 border-b border-rule pt-1 pb-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-masthead text-3xl font-bold tracking-[-0.03em]"
          >
            <Image
              src="/logo.png"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="size-6 rounded-sm"
            />
            SUS Check
          </Link>
          <span className="hidden sm:block">
            {page.tag} · {page.title}
          </span>
          <HeaderSearch className="hidden w-80 md:flex lg:w-96" />
          <div className="md:hidden">
            <CheckButton />
          </div>
        </div>
      )}
    </div>
  );
}

/** The printer's color bar. Wide screens show these colors in the menu instead. */
function ColorBar() {
  return (
    <div aria-hidden className="mb-3 flex gap-0.5 lg:hidden">
      {SITE_PAGES.map((page) => (
        <span key={page.href} className={classNames('h-2 grow', INK_FILLS[page.color])} />
      ))}
    </div>
  );
}
