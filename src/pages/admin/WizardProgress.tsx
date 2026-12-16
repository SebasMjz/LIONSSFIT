export default function WizardProgress({ labels, step }: { labels: string[]; step: number }) {
  return <div aria-label={`Paso ${step + 1} de ${labels.length}: ${labels[step]}`} className="mb-5">
    <p className="mb-2 text-xs font-semibold text-black/65">Paso {step + 1} de {labels.length} · {labels[step]}</p>
    <div className="flex gap-1.5" aria-hidden="true">{labels.map((label, index) =>
      <span key={label} className={`h-1.5 flex-1 ${index <= step ? 'bg-brand-volt' : 'bg-black/10'}`} />)}</div>
  </div>;
}
