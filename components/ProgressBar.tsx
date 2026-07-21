function colorFor(score: number) {
  if (score >= 75) return "#1E6F56";
  if (score >= 50) return "#D9A62E";
  return "#E5584A";
}

export default function ProgressBar({
  label,
  current,
  potential,
}: {
  label: string;
  current: number;
  potential: number;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="font-medium text-navy">{label}</span>
        <span className="text-sm text-navy/50">
          {current}% <span className="mx-1">→</span>
          <span className="font-bold text-[#1E6F56]">{potential}%</span>
        </span>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-navy/8">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#1E6F56]/25"
          style={{ width: `${potential}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${current}%`, backgroundColor: colorFor(current) }}
        />
      </div>
    </div>
  );
}
