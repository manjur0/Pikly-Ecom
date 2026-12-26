"use client";

export function AnnouncementBar({ text }: { text: string }) {
  const items = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className="relative overflow-hidden bg-black py-2 text-xs font-medium tracking-wide text-white">
      <div className="pikly-marquee flex w-max items-center gap-12 whitespace-nowrap">
        {items.map((idx) => (
          <span key={`a-${idx}`} className="inline-flex items-center gap-3">
            <span className="size-1 rounded-full bg-white/70" aria-hidden />
            <span>{text}</span>
          </span>
        ))}
        {items.map((idx) => (
          <span key={`b-${idx}`} className="inline-flex items-center gap-3" aria-hidden>
            <span className="size-1 rounded-full bg-white/70" />
            <span>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
