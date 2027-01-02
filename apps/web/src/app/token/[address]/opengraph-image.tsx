import { calculateScore, getLarpVerdict, getScoreLabel } from '@sus/core';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SHARE_COLORS } from '@/components/share-colors';
import { getTokenReports } from '@/data/reports';

const FONT_NAME = 'Instrument Serif';
const FONT_PATH = join(process.cwd(), 'assets/instrument-serif.ttf');

export const alt = 'SUS Check report';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

interface ShareImageProps {
  params: Promise<{ address: string }>;
}

async function loadFont(): Promise<Buffer | null> {
  try {
    return await readFile(FONT_PATH);
  } catch {
    return null;
  }
}

export default async function ShareImage({ params }: ShareImageProps) {
  const { address } = await params;
  const [reports, fontData] = await Promise.all([getTokenReports(address), loadFont()]);

  const options = {
    ...size,
    ...(fontData ? { fonts: [{ name: FONT_NAME, data: fontData }] } : {}),
  };

  if (!reports?.isPublished) {
    return new ImageResponse(<ShareCard title="SUS Check" />, options);
  }

  const report = reports.current;
  const score = calculateScore(report);
  const verdict = getLarpVerdict(report.claims);

  return new ImageResponse(
    <ShareCard title={report.name} score={score} verdict={verdict ?? 'Not checked'} />,
    options,
  );
}

interface ShareCardProps {
  title: string;
  score?: number;
  verdict?: string;
}

function ShareCard({ title, score, verdict }: ShareCardProps) {
  const footer = verdict
    ? `SUS Check · Larp check: ${verdict}`
    : 'Contract audits on Robinhood Chain';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 56,
        color: SHARE_COLORS.ink,
        background: SHARE_COLORS.paper,
        fontFamily: FONT_NAME,
      }}
    >
      <div style={{ display: 'flex', fontSize: 150, lineHeight: 0.9 }}>{title}</div>
      {score !== undefined && <ShareScore score={score} />}
      <div style={{ display: 'flex', fontSize: 36, color: SHARE_COLORS.soft }}>
        {footer}
      </div>
    </div>
  );
}

function ShareScore({ score }: { score: number }) {
  const label = getScoreLabel(score);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 40,
        padding: '24px 40px',
        color: SHARE_COLORS.paper,
        background: SHARE_COLORS.ink,
      }}
    >
      <div style={{ display: 'flex', fontSize: 240, lineHeight: 0.85 }}>{score}</div>
      <div
        style={{
          display: 'flex',
          width: 120,
          height: 64,
          background: SHARE_COLORS[label],
        }}
      />
      <div style={{ display: 'flex', fontSize: 110 }}>{label}</div>
    </div>
  );
}
