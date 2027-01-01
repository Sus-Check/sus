import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { getSiteUrl } from '@/data/site';
import { ContentsProvider } from '@/features/layout/contents-provider';
import { SlugBar } from '@/features/layout/slug-bar';
import { PageMotion } from '@/features/motion/page-motion';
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
                  {children}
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
