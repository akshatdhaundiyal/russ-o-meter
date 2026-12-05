import { VC_PERSONAS } from "@/lib/pitch";
import { VCPersonaId } from "@/lib/types";
import { sound } from "@/lib/audio";

interface PersonaCarouselProps {
  selectedId: VCPersonaId;
  onSelect: (id: VCPersonaId) => void;
}

export function PersonaCarousel({ selectedId, onSelect }: PersonaCarouselProps) {
  const handleSelect = (id: VCPersonaId) => {
    sound.playPop();
    onSelect(id);
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="label-caps text-[11px] text-muted-foreground">Pick your lead investor</span>
        <span className="label-caps text-[11px] text-gold">
          {VC_PERSONAS.find((p) => p.id === selectedId)?.badge}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 md:gap-3">
        {VC_PERSONAS.map((persona) => {
          const isSelected = persona.id === selectedId;
          return (
            <button
              key={persona.id}
              onClick={() => handleSelect(persona.id)}
              style={{ ["--acc" as string]: persona.accentColor }}
              className={`group relative flex flex-col items-center rounded-2xl border-2 bg-surface-low p-2 text-center md:p-3 transition-all duration-200 ${
                isSelected
                  ? "-translate-y-1 border-[var(--acc)]"
                  : "border-outline-variant opacity-70 hover:-translate-y-0.5 hover:opacity-100"
              }`}
            >
              <span className="absolute inset-x-0 top-0 h-1.5 rounded-t-[inherit] bg-[var(--acc)]" />
              <img
                src={persona.avatar}
                alt={persona.name}
                className={`mb-1.5 mt-2 h-10 w-10 rounded-full md:mb-2 md:h-14 md:w-14 object-cover ring-2 ${
                  isSelected ? "ring-[var(--acc)]" : "ring-transparent grayscale"
                }`}
              />
              <h4 className="line-clamp-1 text-[10px] md:text-xs font-bold text-foreground">{persona.name}</h4>
              <p className="label-caps mt-0.5 hidden line-clamp-1 text-[9px] md:block text-[var(--acc)]">
                {persona.role}
              </p>
              <p className="mt-1.5 hidden line-clamp-2 text-[10px] italic md:block leading-tight text-muted-foreground">
                "{persona.favoritePhrase}"
              </p>
              {isSelected && (
                <span className="label-caps mt-1.5 hidden rounded-sm bg-[var(--acc)] px-2 py-0.5 text-[9px] text-black md:block">
                  On stage
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
