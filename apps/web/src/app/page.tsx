import { CHECKS, SCORE_BANDS, type Report } from '@sus/core';
import { Figures } from '@/components/figures';
import { FoldLine } from '@/components/fold-line';
import { formatDate } from '@/components/format';
import { Section } from '@/components/page';
import { JumpLink } from '@/components/text-link';
import { listPublicLedger } from '@/data/ledger';
import { network } from '@/data/network';
import { getTokenReports, listTokens } from '@/data/reports';
import { listPuzzles } from '@/data/puzzles';
import { listPublicRequests } from '@/data/requests';
import { Halftone } from '@/features/halftone/halftone';
import { Banner } from '@/features/home/banner';
import { ClassifiedBox } from '@/features/home/classified-box';
import { ContentsIndex } from '@/features/home/contents-index';
import { ContinuedStory } from '@/features/home/continued-story';
import { CorrectionsBox, type Correction } from '@/features/home/corrections-box';
import { LeadStory } from '@/features/home/lead-story';
import { Masthead } from '@/features/home/masthead';
import { PuzzleBox } from '@/features/home/puzzle-box';
import { QueueBox } from '@/features/home/queue-box';
import { ServiceTeasers } from '@/features/home/service-teasers';
import { VerySusBox } from '@/features/home/very-sus-box';
import { FoldSheet } from '@/features/motion/fold-sheet';
import { AddressSearch } from '@/features/scan/address-search';
import { ScoreDistribution } from '@/features/tokens/score-distribution';
import { TokenTable } from '@/features/tokens/token-table';

const LATEST_COUNT = 6;
const CORRECTION_COUNT = 3;
const VERY_SUS_MINIMUM = SCORE_BANDS.find((band) => band.label === 'Very SUS')?.min ?? 0;

function listCorrections(report: Report): Correction[] {
  return report.claims
    .filter((claim) => claim.status === 'contradicted')
    .map((claim) => ({ tokenName: report.name, claim }));
}

export default async function HomePage() {
  const [tokens, requests, ledger, puzzles] = await Promise.all([
    listTokens(),
    listPublicRequests(),
    listPublicLedger(),
    listPuzzles(),
  ]);

  const mostSusFirst = tokens.toSorted((first, second) => second.score - first.score);
  const verySusTokens = mostSusFirst.filter((token) => token.score >= VERY_SUS_MINIMUM);
  const leadToken = mostSusFirst[0];
  const reports = await Promise.all(
    mostSusFirst.map((token) => getTokenReports(token.address)),
  );
  const leadReport = reports[0]?.current;
  const corrections = reports
    .flatMap((entry) => (entry ? listCorrections(entry.current) : []))
    .slice(0, CORRECTION_COUNT);
  const latestScan = tokens[0]?.scannedAt;

  const figures = [
    { value: String(tokens.length), label: 'Contracts audited' },
    { value: String(CHECKS.length), label: 'Checks in a deep audit' },
    { value: String(requests.length), label: 'Audits in the public queue' },
    { value: String(ledger.length), label: 'Entries in the ledger' },
  ];

  return (
    <FoldSheet
      top={
        <>
          <Masthead
            leftEar={{
              label: 'Very SUS',
              value: verySusTokens.length,
              note: 'tokens at the top of the scale',
            }}
            rightEar={{
              label: 'Audited',
              value: tokens.length,
              note: 'contracts with a public report',
            }}
            dateline={[
              network.name,
              'Every finding points to its evidence',
              latestScan ? formatDate(latestScan) : '',
            ]}
          />
          <Banner>
            <p className="mb-3 text-[1.2rem] leading-6 text-balance italic">
              Paste a token address from Robinhood Chain. You get a SUS Score, and the
              code or transaction behind every finding.
            </p>
            <div className="bg-paper p-3 text-ink">
              <AddressSearch publishedAddresses={tokens.map((token) => token.address)} />
            </div>
          </Banner>

          <div className="grid gap-6 pb-10 lg:grid-cols-[2fr_1fr]">
            <div>
              <figure className="mb-5">
                <Halftone
                  scene="contract"
                  color="yellow"
                  alt="A contract under a reading glass."
                  className="aspect-[720/520] md:aspect-[1280/600]"
                />
                <figcaption className="agate mt-1.5 border-b border-rule pb-1.5">
                  The contract says more than the website. We read the contract.
                </figcaption>
              </figure>
              {leadReport && leadToken && (
                <LeadStory report={leadReport} score={leadToken.score} />
              )}
            </div>
            <div className="grid items-start gap-6 md:grid-cols-2 lg:block lg:space-y-6 lg:border-l lg:border-rule lg:pl-6">
              <ContentsIndex />
              <VerySusBox tokens={verySusTokens} />
            </div>
          </div>
        </>
      }
      bottom={
        <>
          <FoldLine />
          <div className="space-y-14 pb-10">
            {leadReport && <ContinuedStory report={leadReport} />}

            <Figures figures={figures} />

            <section className="hidden md:block">
              <h2 data-print="headline" className="headline registers mb-6 text-5xl">
                Where every token stands
              </h2>
              <div data-print="text">
                <ScoreDistribution tokens={tokens} />
              </div>
            </section>

            <Section
              title="Latest audits"
              action={<JumpLink href="/leaderboard">All tokens, on page 2</JumpLink>}
            >
              <TokenTable
                caption="Latest audits"
                tokens={tokens.slice(0, LATEST_COUNT)}
              />
            </Section>

            <hr className="h-1 border-y border-ink" />
            <ServiceTeasers />
            <hr className="h-1 border-y border-ink" />

            <div className="grid items-start gap-6 lg:grid-cols-3">
              <QueueBox requests={requests} />
              <PuzzleBox puzzles={puzzles} />
              <CorrectionsBox corrections={corrections} />
            </div>
            <ClassifiedBox />
          </div>
        </>
      }
    />
  );
}
