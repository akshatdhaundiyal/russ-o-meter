import { useState } from "react";
import { Icon } from "./Icon";
import { sound } from "@/lib/audio";
import { toast } from "sonner";
import { PitchDeckSlide } from "@/lib/types";

interface PitchDeckModalProps {
  open: boolean;
  onClose: () => void;
  slides: PitchDeckSlide[];
  valuation: number;
}

export function PitchDeckModal({ open, onClose, slides, valuation }: PitchDeckModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!open || !slides || slides.length === 0) return null;

  const slide = slides[currentSlide] ?? slides[0]!;

  const next = () => {
    sound.playPop();
    setCurrentSlide((c) => (c + 1) % slides.length);
  };

  const prev = () => {
    sound.playPop();
    setCurrentSlide((c) => (c - 1 + slides.length) % slides.length);
  };

  const copyFullDeck = async () => {
    sound.playPop();
    const text = slides
      .map((s) => `[Slide ${s.slide}: ${s.title}]\n${s.headline}\n${s.bullet}\n`)
      .join("\n---\n\n");
    try {
      await navigator.clipboard.writeText(`Three-Comma VC Pitch Deck ($${valuation.toLocaleString()} Valuation)\n\n${text}`);
      toast.success("5-Slide Deck copied to clipboard!");
    } catch {
      toast.error("Failed to copy deck.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="glass-panel relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/20 p-6 md:p-8">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Icon name="slideshow" className="text-xl text-cyan" />
            <h2 className="label-caps text-xs text-foreground md:text-sm">
              5-Slide Micro Pitch Deck • Slide {currentSlide + 1} of {slides.length}
            </h2>
          </div>
          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="text-lg" />
          </button>
        </div>

        {/* Slide Content Box */}
        <div className="relative my-4 flex min-h-[220px] flex-col justify-center rounded-2xl border border-white/10 bg-surface-low/80 p-6 md:min-h-[260px] md:p-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="label-caps rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-[11px] font-bold text-cyan">
              {slide.title}
            </span>
            <span className="label-caps text-[10px] text-muted-foreground">
              Est. Post-Money: ${valuation.toLocaleString()}
            </span>
          </div>

          <h3 className="my-3 font-display text-xl font-bold text-white md:text-2xl">
            {slide.headline}
          </h3>

          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {slide.bullet}
          </p>
        </div>

        {/* Slide Indicators */}
        <div className="mb-4 flex justify-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                sound.playPop();
                setCurrentSlide(idx);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === currentSlide ? "w-8 bg-cyan" : "w-2 bg-white/20 hover:bg-white/40"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            onClick={copyFullDeck}
            className="label-caps flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs text-foreground hover:border-cyan hover:text-cyan"
          >
            <Icon name="content_copy" className="text-sm" />
            <span>Copy Full Deck</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              className="label-caps flex items-center gap-1 rounded-xl border border-white/20 px-3 py-2 text-xs text-foreground hover:bg-white/10"
            >
              <Icon name="arrow_back" className="text-sm" />
              <span>Prev</span>
            </button>
            <button
              onClick={next}
              className="glow-blue label-caps flex items-center gap-1 rounded-xl bg-cyan px-4 py-2 text-xs font-bold text-on-cyan hover:opacity-90"
            >
              <span>Next</span>
              <Icon name="arrow_forward" className="text-sm" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

