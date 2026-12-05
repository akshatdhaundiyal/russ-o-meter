import { VC_PERSONAS } from "@/lib/pitch";
import { VCPersonaId } from "@/lib/types";

export function ValuationCounter({
  value,
  personaId = "russ",
}: {
  value: number;
  personaId?: VCPersonaId;
}) {
  const persona = VC_PERSONAS.find((p) => p.id === personaId) ?? VC_PERSONAS[0]!;
  const text = value.toLocaleString();
  const commas = Math.min(3, text.split(",").length - 1);

  return (
    <div className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-2xl p-6 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <h3 className="label-caps text-cyan">{persona.counterLabel}</h3>
        <div className="flex items-center gap-3" aria-label={`${commas} of 3 commas`}>
          <span className="label-caps hidden text-[10px] text-muted-foreground sm:inline">
            Commas
          </span>
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`label-caps flex h-8 w-6 items-center justify-center rounded-md border text-xl leading-none transition-colors duration-300 ${
                n <= commas
                  ? "border-gold bg-gold text-on-gold"
                  : "border-outline-variant text-outline-variant"
              }`}
            >
              ,
            </span>
          ))}
        </div>
      </div>

      <div className="font-display mt-5 flex items-baseline justify-center text-center text-[clamp(1.75rem,6vw,5rem)] font-extrabold leading-none tracking-tight text-gold">
        <span className="mr-1 text-cyan">$</span>
        <span className="text-gradient-gold">{text}</span>
      </div>

      <p className="label-caps mt-5 text-center text-[10px] text-muted-foreground">
        {commas >= 3 ? "Three commas. You are a billionaire." : "Unverified. Do not show your accountant."}
      </p>
    </div>
  );
}
