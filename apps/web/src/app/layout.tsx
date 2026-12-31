import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import { Loading } from '@/components/loading';
import { getSiteUrl } from '@/data/site';
import { ContentsProvider } from '@/features/layout/contents-provider';
import { SiteFooter } from '@/features/layout/site-footer';
import { SiteHeader } from '@/features/layout/site-header';
import { SlugBar } from '@/features/layout/slug-bar';
import { PageMotion } from '@/features/motion/page-motion';
import { PagePrinting } from '@/features/motion/page-printing';
import { editionSetting, motionSetting } from '@/features/motion/settings';
import { PressProvider } from '@/features/press/press-provider';
import { PRESS_SCRIPT } from '@/features/press/press-script';
import { TransactionProvider } from '@/features/transaction/transaction-provider';
import { WalletProvider } from '@/features/wallet/wallet-provider';
import './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl('/')),
  title: { default: 'SUS Check', template: '%s | SUS Check' },
  description:
    'Contract audits for tokens on Robinhood Chain, with evidence you can check.',
};

export const viewport: Viewport = {
  themeColor: '#eeeae3',
};

/** Applies the reader's settings before the first paint. */
const START_SCRIPT = [editionSetting.script, motionSetting.script, PRESS_SCRIPT].join('');

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-edition="day" data-motion="on" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: START_SCRIPT }} />
      </head>
      <body>
        <a href="#content" className="sr-only focus:not-sr-only focus:p-4">
          Skip to content
        </a>
        <WalletProvider>
          <TransactionProvider>
            <PressProvider>
              <ContentsProvider>
                <PageMotion />
                <div data-sheet className="overflow-x-clip bg-paper">
                  <div className="mx-auto max-w-[96rem]">
                    <SiteHeader />
                    <main id="content" className="px-4 md:px-8 lg:px-12">
                      <Suspense fallback={<Loading />}>
                        {children}
                        <PagePrinting />
                      </Suspense>
                    </main>
                    <SiteFooter />
                  </div>
                </div>
                <SlugBar />
              </ContentsProvider>
            </PressProvider>
          </TransactionProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
