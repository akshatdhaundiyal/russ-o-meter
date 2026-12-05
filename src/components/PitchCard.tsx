import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "./Icon";
import { sound } from "@/lib/audio";
import { VCPersonaId } from "@/lib/types";

interface PitchCardProps {
  pitch: string;
  tags: string[];
  personaId?: VCPersonaId | undefined;
  beforeAfter?: { reality: string; illusion: string } | undefined;
  onOpenSocialCard?: (() => void) | undefined;
  onOpenDeck?: (() => void) | undefined;
  onOpenGrill?: (() => void) | undefined;
  onOpenExit?: (() => void) | undefined;
}

export function PitchCard({
  pitch,
  tags,
  personaId = "russ",
  beforeAfter,
  onOpenSocialCard,
  onOpenDeck,
  onOpenGrill,
  onOpenExit,
}: PitchCardProps) {
  const [speaking, setSpeaking] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const toggleSpeak = () => {
    sound.playPop();
    if (speaking) {
      sound.stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      sound.speakPitch(pitch, personaId, () => setSpeaking(false));
    }
  };

  const copy = async () => {
    sound.playPop();
    try {
      await navigator.clipboard.writeText(pitch);
      toast.success("Pitch copied. Go raise a round.");
    } catch {
      toast.error("Clipboard declined the term sheet.");
    }
  };

  const share = () => {
    sound.playPop();
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      `My valuation just got hyper-inflated on the Russ-O-Meter! ${pitch}`,
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl p-6 md:p-8">
      {/* Terminal Bar */}
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
        <h3 className="label-caps flex items-center text-xs text-cyan">
          <Icon name="terminal" className="mr-2 text-base" filled />
          Silicon Valley VC Pitch Output
        </h3>
        <div className="flex space-x-2">
          <div className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
          <div className="h-2.5 w-2.5 rounded-full bg-gold/60" />
          <div className="h-2.5 w-2.5 rounded-full bg-cyan/60" />
        </div>
      </div>

      {/* Main Pitch Text */}
      <p className="mb-4 text-base italic leading-relaxed text-foreground md:text-2xl md:leading-snug">
        {pitch}
      </p>

      {/* Before vs After Callout */}
      {beforeAfter && (
        <div className="my-4">
          <button
            onClick={() => {
              sound.playPop();
              setShowBeforeAfter((s) => !s);
            }}
            className="flex items-center gap-1.5 text-xs text-cyan hover:underline"
          >
            <Icon name={showBeforeAfter ? "expand_less" : "expand_more"} className="text-sm" />
            <span className="font-semibold">
              {showBeforeAfter ? "Hide" : "Show"} Reality vs. VC Illusion Diff
            </span>
          </button>

          {showBeforeAfter && (
            <div className="mt-3 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-surface-low/80 p-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/5 bg-surface-high/50 p-3">
                <span className="label-caps flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                  <Icon name="code" className="text-xs" />
                  What it actually is:
                </span>
                <p className="mt-1 text-xs text-muted-foreground">
                  {beforeAfter.reality}
                </p>
              </div>
              <div className="rounded-xl border border-gold/20 bg-gold/5 p-3">
                <span className="label-caps flex items-center gap-1 text-[10px] font-bold text-gold">
                  <Icon name="auto_awesome" className="text-xs" />
                  What VCs hallucinate:
                </span>
                <p className="mt-1 text-xs text-gold">
                  {beforeAfter.illusion}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feature Actions Row */}
      <div className="my-4 flex flex-wrap gap-2">
        {onOpenDeck && (
          <button
            onClick={() => {
              sound.playPop();
              onOpenDeck();
            }}
            className="label-caps flex items-center gap-1.5 rounded-xl border border-cyan/40 bg-cyan/10 px-3 py-2 text-[11px] font-bold text-cyan hover:bg-cyan/20"
          >
            <Icon name="slideshow" className="text-sm" />
            <span>5-Slide Deck</span>
          </button>
        )}

        {onOpenGrill && (
          <button
            onClick={() => {
              sound.playPop();
              onOpenGrill();
            }}
            className="glow-gold label-caps flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/15 px-3 py-2 text-[11px] font-bold text-gold hover:bg-gold/25"
          >
            <Icon name="psychology" className="text-sm" />
            <span>Pass VC Grill</span>
          </button>
        )}

        {onOpenExit && (
          <button
            onClick={() => {
              sound.playPop();
              onOpenExit();
            }}
            className="label-caps flex items-center gap-1.5 rounded-xl border border-white/20 bg-surface-high px-3 py-2 text-[11px] text-foreground hover:border-gold hover:text-gold"
          >
            <Icon name="monetization_on" className="text-sm" />
            <span>Simulate Exit</span>
          </button>
        )}

        <button
          onClick={toggleSpeak}
          title={speaking ? "Stop voice readout" : "Read pitch out loud"}
          className={`label-caps flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] transition-colors ${speaking
              ? "border-destructive bg-destructive/20 text-destructive-foreground animate-pulse"
              : "border-white/20 bg-surface-high text-foreground hover:border-cyan hover:text-cyan"
            }`}
        >
          <Icon name={speaking ? "volume_off" : "volume_up"} className="text-sm" />
          <span>{speaking ? "Stop Voice" : "Voice Readout"}</span>
        </button>
      </div>

      {/* Tags and Export Actions */}
      <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="label-caps rounded-full border border-white/5 bg-surface-high px-2.5 py-1 text-[10px] text-cyan"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <button
            onClick={copy}
            title="Copy to clipboard"
            className="label-caps flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2.5 text-[11px] text-foreground transition-colors hover:border-cyan hover:bg-cyan/10 hover:text-cyan sm:flex-none"
          >
            <Icon name="content_copy" className="text-sm" />
            <span>Copy</span>
          </button>

          {onOpenSocialCard && (
            <button
              onClick={() => {
                sound.playPop();
                onOpenSocialCard();
              }}
              title="Generate shareable card image"
              className="glow-gold label-caps flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold bg-gold/15 px-3 py-2.5 text-[11px] text-gold hover:bg-gold/25 sm:flex-none"
            >
              <Icon name="image" className="text-sm" />
              <span>Card</span>
            </button>
          )}

          <button
            onClick={share}
            title="Share on X"
            className="label-caps flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2.5 text-[11px] text-foreground transition-colors hover:border-cyan hover:bg-cyan/10 hover:text-cyan sm:flex-none"
          >
            <Icon name="share" className="text-sm" />
            <span>X / Tweet</span>
          </button>
        </div>
      </div>
    </div>
  );
}
