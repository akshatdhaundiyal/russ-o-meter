import { VC_PERSONAS } from "@/lib/pitch";
import { VCPersonaId } from "@/lib/types";

export function Ticker({ personaId }: { personaId: VCPersonaId }) {
  const p = VC_PERSONAS.find((x) => x.id === personaId) ?? VC_PERSONAS[0]!;
  const items = [p.favoritePhrase, p.tagline, p.badge, p.role];
  const row = [...items, ...items];

  return (
    <div className="glass-panel overflow-hidden rounded-md py-2" aria-hidden>
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((t, i) => (
              <span key={i} className="label-caps flex items-center whitespace-nowrap px-6 text-[11px] text-gold">
                {t}
                <span className="ml-12 text-cyan">◆</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
