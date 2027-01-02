import Image from 'next/image';

export interface Ear {
  label: string;
  value: number;
  note: string;
}

interface MastheadProps {
  leftEar: Ear;
  rightEar: Ear;
  dateline: [string, string, string];
}

/** The nameplate, with one figure on each side and the dateline below. */
export function Masthead({ leftEar, rightEar, dateline }: MastheadProps) {
  const [place, motto, date] = dateline;

  return (
    <div>
      <div className="grid grid-cols-2 items-center gap-x-4 gap-y-3 pt-1 pb-4 md:grid-cols-[1fr_auto_1fr] md:pt-0">
        <p className="order-first col-span-2 flex items-center justify-center gap-3 text-center font-masthead text-[clamp(3.75rem,18.5vw,10rem)] leading-[0.86] font-bold tracking-[-0.055em] whitespace-nowrap md:order-none md:col-span-1 md:col-start-2 md:row-start-1 md:gap-5 md:text-[clamp(5rem,10.5vw,10rem)]">
          <Image
            src="/logo.png"
            alt=""
            width={80}
            height={80}
            unoptimized
            className="size-10 shrink-0 rounded-sm sm:size-14 md:size-20"
          />
          <span>SUS Check</span>
        </p>
        <EarFigure ear={leftEar} className="md:col-start-1 md:row-start-1" />
        <EarFigure
          ear={rightEar}
          className="justify-self-end text-right md:col-start-3 md:row-start-1"
        />
      </div>
      <div className="agate flex justify-between gap-4 border-y border-ink py-1.5">
        <span>{place}</span>
        <span className="hidden italic md:block">{motto}</span>
        <span>{date}</span>
      </div>
    </div>
  );
}

function EarFigure({ ear, className }: { ear: Ear; className: string }) {
  return (
    <div className={className}>
      <p className="label">{ear.label}</p>
      <p className="headline my-1 text-5xl lg:text-6xl">{ear.value}</p>
      <p className="agate">{ear.note}</p>
    </div>
  );
}
