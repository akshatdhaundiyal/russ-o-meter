import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { sound } from "@/lib/audio";
import { ExitFate } from "@/lib/types";

interface ExitSimulatorModalProps {
  open: boolean;
  onClose: () => void;
  exitFate: ExitFate;
  valuation: number;
}

export function ExitSimulatorModal({
  open,
  onClose,
  exitFate,
  valuation,
}: ExitSimulatorModalProps) {
  const [spinning, setSpinning] = useState(true);

  useEffect(() => {
    if (!open) return;
    setSpinning(true);
    sound.playRocketLaunch();
    const timer = setTimeout(() => {
      setSpinning(false);
      sound.playCelebrationFanfare();
    }, 1200);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open || !exitFate) return null;

  const tweetExit = () => {
    sound.playPop();
    const text = `🚨 BREAKING: Our startup just exited! "${exitFate.headline}" at an estimated $${valuation.toLocaleString()} valuation (${exitFate.multiple} return). Powered by Russ-O-Meter!`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="glass-panel relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-gold/40 p-6 md:p-8">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Icon name="monetization_on" className="text-xl text-gold" />
            <h2 className="label-caps text-xs text-gold md:text-sm">
              Liquidity Event • Exit Simulator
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

        {spinning ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 py-8 text-center">
            <div className="h-14 w-14 animate-spin rounded-full border-4 border-gold border-t-transparent" />
            <p className="label-caps animate-pulse text-xs text-gold">
              Simulating Boardroom Liquidity Negotiations...
            </p>
          </div>
        ) : (
          <div className="my-2 space-y-4">
            <div className="rounded-2xl border border-gold/30 bg-surface-low/90 p-6 text-center">
              <span className="label-caps mb-2 inline-block rounded-full bg-gold/15 px-3 py-1 text-[11px] font-bold text-gold">
                Definitive Acquisition Agreement • {exitFate.multiple} Multiple
              </span>
              <h3 className="my-3 font-display text-2xl font-black text-white md:text-3xl">
                {exitFate.headline}
              </h3>
              <p className="text-xs text-muted-foreground md:text-sm">
                {exitFate.subtext}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
              <span className="text-xs text-muted-foreground">Estimated Cash Value:</span>
              <span className="font-mono text-base font-bold text-gold">
                ${valuation.toLocaleString()}
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row">
              <button
                onClick={tweetExit}
                className="glow-gold label-caps flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold bg-gold py-3 text-xs font-bold text-black hover:opacity-90"
              >
                <Icon name="share" className="text-sm" />
                <span>Tweet Acquisition</span>
              </button>
              <button
                onClick={() => {
                  sound.playPop();
                  onClose();
                }}
                className="label-caps flex flex-1 items-center justify-center rounded-xl border border-white/20 py-3 text-xs text-foreground hover:bg-white/10"
              >
                <span>Reject & Stay Uncapped</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

