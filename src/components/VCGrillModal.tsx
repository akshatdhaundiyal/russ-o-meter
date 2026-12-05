import { useState } from "react";
import { Icon } from "./Icon";
import { sound } from "@/lib/audio";
import { VC_PERSONAS } from "@/lib/pitch";
import { VCGrill, VCPersonaId } from "@/lib/types";

interface VCGrillModalProps {
  open: boolean;
  onClose: () => void;
  personaId: VCPersonaId;
  grill: VCGrill;
  onApplyValuationDelta: (delta: number) => void;
}

export function VCGrillModal({
  open,
  onClose,
  personaId,
  grill,
  onApplyValuationDelta,
}: VCGrillModalProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  if (!open || !grill) return null;

  const persona = VC_PERSONAS.find((p) => p.id === personaId) ?? VC_PERSONAS[0]!;

  const handleSelectOption = (idx: number) => {
    if (selectedIdx !== null) return;
    const opt = grill.options[idx];
    if (!opt) return;

    setSelectedIdx(idx);

    if (opt.valuationDelta > 0) {
      sound.playChaChing();
    } else {
      sound.playBuzzer();
    }

    onApplyValuationDelta(opt.valuationDelta);
  };

  const handleClose = () => {
    sound.playPop();
    setSelectedIdx(null);
    onClose();
  };

  const selectedOpt = selectedIdx !== null ? grill.options[selectedIdx] : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="glass-panel relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/20 p-6 md:p-8">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <img
              src={persona.avatar}
              alt={persona.name}
              className="h-10 w-10 rounded-full border border-gold object-cover"
            />
            <div>
              <h2 className="label-caps text-xs text-gold md:text-sm">
                The VC Grill • Due Diligence Test
              </h2>
              <p className="text-[11px] text-muted-foreground">{persona.name} ({persona.role})</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="text-lg" />
          </button>
        </div>

        {/* Question bubble */}
        <div className="relative my-4 rounded-2xl border border-gold/30 bg-surface-low/90 p-5 md:p-6">
          <span className="label-caps mb-2 inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
            <Icon name="psychology" className="text-xs" />
            Direct Pressure Test
          </span>
          <p className="font-display text-lg font-bold text-white md:text-xl">
            {grill.question.replace(/^["“]+|["”]+$/g, "")}
          </p>
        </div>

        {/* Choices */}
        <div className="space-y-3">
          {grill.options.map((opt, idx) => {
            const isChosen = selectedIdx === idx;
            const isLocked = selectedIdx !== null;

            return (
              <button
                key={idx}
                disabled={isLocked}
                onClick={() => handleSelectOption(idx)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  isChosen
                    ? opt.valuationDelta >= 0
                      ? "border-gold bg-gold/20 text-white"
                      : "border-destructive bg-destructive/20 text-white"
                    : isLocked
                    ? "border-white/5 bg-white/5 opacity-50"
                    : "border-white/10 bg-surface-high/60 hover:border-gold hover:bg-gold/10"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-foreground md:text-sm">
                    {opt.text}
                  </span>
                  {isChosen && (
                    <span
                      className={`label-caps shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        opt.valuationDelta >= 0
                          ? "bg-gold text-black"
                          : "bg-destructive text-white"
                      }`}
                    >
                      {opt.valuationDelta >= 0 ? "+" : ""}${opt.valuationDelta.toLocaleString()}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Reaction Box */}
        {selectedOpt && (
          <div
            className={`mt-4 rounded-2xl border p-4 ${
              selectedOpt.valuationDelta >= 0
                ? "border-gold/40 bg-gold/10 text-gold"
                : "border-destructive/40 bg-destructive/10 text-destructive-foreground"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <Icon name={selectedOpt.valuationDelta >= 0 ? "verified" : "warning"} className="text-base" />
              <span>{persona.name}'s Reaction:</span>
            </div>
            <p className="mt-1 text-xs text-foreground md:text-sm">
              "{selectedOpt.feedback}"
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
          <button
            onClick={handleClose}
            className="glow-gold label-caps rounded-xl border border-gold bg-gold px-5 py-2.5 text-xs font-bold text-black hover:opacity-90"
          >
            {selectedIdx !== null ? "Continue To Term Sheet" : "Chicken Out (Close)"}
          </button>
        </div>
      </div>
    </div>
  );
}

