import { BRAND_STYLES } from '../data/theme';

/** Palabras de la cinta, cada una con el color de su marca / drop. */
const ITEMS: { text: string; color: string }[] = [
  { text: 'GYMSHARK', color: BRAND_STYLES.Gymshark.color },
  { text: 'YOUNGLA', color: BRAND_STYLES.YoungLA.color },
  { text: 'DFYNE', color: BRAND_STYLES.Dfyne.color },
  { text: 'CIVIL REGIME', color: BRAND_STYLES['Civil Regime'].color },
  { text: 'TRAIN HARD', color: '#ffffff' },
  { text: 'DARC SPORT', color: BRAND_STYLES['Darc Sport'].color },
  { text: 'BREATHE DIVINITY', color: BRAND_STYLES['Breathe Divinity'].color },
  { text: 'NO EXCUSES', color: '#ffffff' },
  { text: 'CONTROLLED INSANITY', color: BRAND_STYLES['Controlled Insanity'].color },
  { text: 'BOLIVIA', color: '#ffffff' },
];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="overflow-hidden bg-black py-4 text-white">
      <div className="flex w-max animate-marquee items-center gap-10">
        {row.map((item, index) => (
          <span
            key={`${item.text}-${index}`}
            className="flex items-center gap-10 whitespace-nowrap font-display text-sm tracking-[0.25em]"
          >
            <span style={{ color: item.color }}>{item.text}</span>
            <span className="text-white/30">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}
