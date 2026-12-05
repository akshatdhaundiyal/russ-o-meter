import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { Confetti } from "@/components/Confetti";
import { Icon } from "@/components/Icon";
import { BottomNav, MobileTopBar } from "@/components/MobileBars";
import { PitchCard } from "@/components/PitchCard";
import { SideNav } from "@/components/SideNav";
import { ValuationCounter } from "@/components/ValuationCounter";
import { Ticker } from "@/components/Ticker";
import { PersonaCarousel } from "@/components/PersonaCarousel";
import { ValuationLab } from "@/components/ValuationLab";
import { BurnRateSimulator } from "@/components/BurnRateSimulator";
import { LPDashboard } from "@/components/LPDashboard";
import { PitchBattle } from "@/components/PitchBattle";
import { TermSheetModal } from "@/components/TermSheetModal";
import { SocialCardExportModal } from "@/components/SocialCardExportModal";
import { SettingsModal } from "@/components/SettingsModal";
import { PitchDeckModal } from "@/components/PitchDeckModal";
import { VCGrillModal } from "@/components/VCGrillModal";
import { ExitSimulatorModal } from "@/components/ExitSimulatorModal";
import { BORING_IDEAS, extractGitHubRepo, VC_PERSONAS } from "@/lib/pitch";
import { generatePitchAI } from "@/lib/pitch.functions";
import { FullPitchPayload, NavTab, SavedPitch, VCPersonaId } from "@/lib/types";
import { sound } from "@/lib/audio";

const TITLE = "Russ-O-Meter — Turn BS Into Billions";
const DESCRIPTION =
  "Feed in your boring side-project and watch the Russ-O-Meter inflate it into a three-comma VC valuation, buzzword pitch included.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Index,
});


function Index() {
  const [activeTab, setActiveTab] = useState<NavTab>("hype");
  const [activePersonaId, setActivePersonaId] = useState<VCPersonaId>("russ");
  const [valuation, setValuation] = useState(0);
  const [commas, setCommas] = useState(0);
  const [idea, setIdea] = useState("");
  const [pitch, setPitch] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [burst, setBurst] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(sound.isMuted());
  const [model, setModel] = useState("");

  // Modals
  const [termSheetOpen, setTermSheetOpen] = useState(false);
  const [socialCardOpen, setSocialCardOpen] = useState(false);
  const [selectedPitchForCard, setSelectedPitchForCard] = useState<{
    pitch: string;
    valuation: number;
    tags: string[];
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // New Consolidated Feature Modals & Payload State
  const [fullPayload, setFullPayload] = useState<FullPitchPayload | null>(null);
  const [pitchDeckOpen, setPitchDeckOpen] = useState(false);
  const [vcGrillOpen, setVcGrillOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  // Saved Pitches Vault
  const [savedPitches, setSavedPitches] = useState<SavedPitch[]>([]);

  const rafRef = useRef(0);
  const persona = VC_PERSONAS.find((p) => p.id === activePersonaId) ?? VC_PERSONAS[0]!;

  useEffect(() => {
    document.documentElement.dataset["persona"] = activePersonaId;
  }, [activePersonaId]);
  const askAI = useServerFn(generatePitchAI);

  // Load saved pitches & hydrate from shareable URL permalinks
  useEffect(() => {
    if (typeof window !== "undefined") {
      setModel(localStorage.getItem("russ_model") ?? "");
      const stored = localStorage.getItem("russ_saved_pitches");
      if (stored) {
        try {
          setSavedPitches(JSON.parse(stored));
        } catch {
          // parse error
        }
      }

      // Check URL search parameters for shared permalink
      const params = new URLSearchParams(window.location.search);
      const urlIdea = params.get("idea");
      const urlVal = params.get("val");
      const urlPersona = params.get("persona") as VCPersonaId | null;

      if (urlIdea || urlVal) {
        if (urlIdea) setIdea(urlIdea);
        if (urlPersona) setActivePersonaId(urlPersona);
        if (urlVal) {
          const parsedVal = parseInt(urlVal, 10);
          if (!isNaN(parsedVal)) setValuation(parsedVal);
        }
        try {
          const storedList = stored ? (JSON.parse(stored) as SavedPitch[]) : [];
          const matched = storedList.find((p) => p.originalIdea === urlIdea);
          if (matched?.payload) {
            setFullPayload(matched.payload);
            setPitch(matched.payload.pitch);
            setTags(matched.payload.tags);
          }
        } catch {
          // ignore parse error
        }
        toast.info("Restored shared pitch from permalink! 🚀");
      }
    }
  }, []);

  // Save pitches to localStorage
  const persistPitches = (updated: SavedPitch[]) => {
    setSavedPitches(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("russ_saved_pitches", JSON.stringify(updated));
    }
  };

  // Intro count-up to $1,000,000,000 on first load (only if no URL valuation)
  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("val")) {
      return;
    }
    const start = performance.now();
    const duration = 2200;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValuation(Math.floor(eased * 1_000_000_000));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setBurst((b) => b + 1);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const surpriseMe = () => {
    sound.playPop();
    const random =
      BORING_IDEAS[Math.floor(Math.random() * BORING_IDEAS.length)] ?? BORING_IDEAS[0]!;
    setIdea(random);
    toast.info("Idea loaded! Hit 'Hyper-Inflate Pitch' to raise capital.");
  };

  const handleIdeaChange = async (val: string) => {
    setIdea(val);
    const gh = extractGitHubRepo(val);
    if (gh && !githubLoading) {
      setGithubLoading(true);
      try {
        const res = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}`);
        if (res.ok) {
          const repoData = (await res.json()) as { name?: string; description?: string };
          const title = repoData.name || gh.repo;
          const desc = repoData.description || "An open source repository";
          setIdea(`${title}: ${desc}`);
          sound.playPop();
          toast.success(`Imported from GitHub: ${title}!`);
        }
      } catch {
        // silent fallback to raw input
      } finally {
        setGithubLoading(false);
      }
    }
  };

  const inflate = async () => {
    if (loading) return;
    if (!idea.trim()) {
      toast.error("Type a boring idea first. Russ can't inflate nothing.");
      return;
    }
    setLoading(true);
    sound.playRocketLaunch();

    try {
      const payload = await askAI({ data: { idea, persona: activePersonaId, model: model || undefined } });
      const computedVal = payload.valuation;

      setFullPayload(payload);
      setPitch(payload.pitch);
      setTags(payload.tags);
      setValuation(computedVal);
      sound.playChaChing();

      // Sync to URL query parameters for 1-click shareable permalink
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("idea", idea);
        url.searchParams.set("val", String(computedVal));
        url.searchParams.set("persona", activePersonaId);
        window.history.replaceState({}, "", url.toString());
      }

      // Save to portfolio vault
      const newSavedItem: SavedPitch = {
        id: "pitch_" + Date.now(),
        originalIdea: idea,
        pitch: payload.pitch,
        tags: payload.tags,
        valuation: computedVal,
        persona: activePersonaId,
        createdAt: Date.now(),
        payload,
      };
      persistPitches([newSavedItem, ...savedPitches.slice(0, 49)]);
      toast.success(payload.valuationReasoning);
    } catch (err) {
      sound.playBuzzer();
      const message =
        err instanceof Error
          ? err.message
          : "Boardroom disaster! Our syndicate ghosted the wire transfer.";
      toast.error(`Russ-O-Meter Error: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const addComma = () => {
    sound.playChaChing();
    setValuation((v) => (v === 0 ? 100_000_000 : v * 10));
    setCommas((c) => {
      const next = c + 1;
      if (next >= 3) {
        setTimeout(() => {
          sound.playCelebrationFanfare();
          setCelebrating(true);
          setBurst((b) => b + 1);
        }, 400);
      }
      return next;
    });
  };

  const closeCelebration = () => {
    sound.playPop();
    setCelebrating(false);
    setCommas(0);
  };

  const tweet = () => {
    sound.playPop();
    const text = `My valuation just hit $${valuation.toLocaleString()} on the Russ-O-Meter. ${pitch}`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    closeCelebration();
  };

  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
    toast.info(muted ? "Sound FX muted" : "Sound FX enabled 🔊");
  };

  const handleDeleteSavedPitch = (id: string) => {
    persistPitches(savedPitches.filter((p) => p.id !== id));
  };

  const handleClearAllPitches = () => {
    persistPitches([]);
  };

  const handleOpenSocialCard = (item?: { pitch: string; valuation: number; tags: string[] }) => {
    setSelectedPitchForCard(
      item || {
        pitch,
        valuation,
        tags,
      },
    );
    setSocialCardOpen(true);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <Confetti burst={burst} />

      {/* Desktop Left Side Navigation */}
      <SideNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activePersonaId={activePersonaId}
        onPitch={inflate}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Mobile Top Header */}
      <MobileTopBar
        valuation={valuation}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="relative flex min-h-screen w-full flex-1 flex-col px-4 pb-32 pt-6 md:ml-64 md:w-[calc(100%-256px)] md:px-12 md:pb-12 md:pt-14">
        {/* VIEW 1: HYPE ENGINE (Default) */}
        {activeTab === "hype" && (
          <div className="mx-auto w-full max-w-4xl space-y-8">
            <Ticker personaId={activePersonaId} />

            <header className="flex flex-col items-center justify-center text-center">
              <span className="label-caps text-[11px] text-cyan">{persona.role} presents</span>
              <h1 className="text-gradient-gold font-display mt-1 text-4xl font-extrabold uppercase leading-none tracking-tight md:text-7xl">
                Russ-O-Meter
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
                {persona.heroSub}
              </p>
            </header>

            {/* Input Section */}
            <section className="w-full">
              <div className="mb-2 flex items-center justify-between">
                <label
                  className="label-caps flex items-center gap-1.5 text-xs text-muted-foreground"
                  htmlFor="idea-input"
                >
                  <Icon name="edit_square" className="text-sm" />
                  Enter your boring app idea
                </label>
                <button
                  onClick={surpriseMe}
                  className="label-caps flex items-center gap-1 text-[11px] font-bold text-cyan hover:underline"
                >
                  <Icon name="casino" className="text-sm" />
                  Surprise Me 🎲
                </button>
              </div>

              <div className="relative">
                <textarea
                  id="idea-input"
                  rows={3}
                  value={idea}
                  onChange={(e) => handleIdeaChange(e.target.value)}
                  placeholder="e.g., An app that reminds me to drink water or paste https://github.com/owner/repo"
                  className="veblen-input w-full resize-none rounded-2xl p-4 text-sm placeholder:text-muted-foreground/50 md:p-5 md:text-base"
                />
                <div className="pointer-events-none absolute bottom-4 right-4 text-outline-variant">
                  {githubLoading ? (
                    <Icon name="progress_activity" className="animate-spin text-cyan" />
                  ) : (
                    <Icon name="edit_note" />
                  )}
                </div>
              </div>
            </section>

            {/* Actions: one primary, one toy */}
            <section className="flex flex-col gap-3">
              <button
                onClick={inflate}
                disabled={loading}
                className="glow-blue label-caps group relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-cyan py-5 text-sm font-bold text-on-cyan transition-all duration-300 active:scale-95 disabled:opacity-70 md:py-6 md:text-base"
              >
                <span className="relative z-10 flex items-center tracking-wider">
                  {loading ? "Inflating Valuation…" : "Hyper-Inflate Pitch"}
                  <Icon
                    name={loading ? "progress_activity" : "rocket_launch"}
                    className={`ml-2 text-base ${loading ? "animate-spin" : ""}`}
                  />
                </span>
              </button>

              <button
                onClick={addComma}
                className="label-caps flex items-center gap-1.5 self-end text-[11px] font-bold text-gold hover:underline"
              >
                <Icon name="monetization_on" className="text-sm" />
                Add a comma ($100M)
              </button>
            </section>

            {/* Centerpiece Valuation Counter */}
            <section className="flex justify-center">
              <ValuationCounter value={valuation} personaId={activePersonaId} />
            </section>

            {/* Persona Carousel */}
            <section>
              <PersonaCarousel
                selectedId={activePersonaId}
                onSelect={(id) => setActivePersonaId(id)}
              />
            </section>

            {/* Generated Output Card */}
            <section>
              {pitch ? (
                <PitchCard
                  pitch={pitch}
                  tags={tags}
                  personaId={activePersonaId}
                  beforeAfter={fullPayload?.beforeAfter}
                  onOpenSocialCard={() => handleOpenSocialCard()}
                  onOpenDeck={fullPayload?.pitchDeck ? () => setPitchDeckOpen(true) : undefined}
                  onOpenGrill={fullPayload?.vcGrill ? () => setVcGrillOpen(true) : undefined}
                  onOpenExit={fullPayload?.exitFate ? () => setExitOpen(true) : undefined}
                />
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-outline-variant p-8 text-center">
                  <p className="label-caps text-xs text-muted-foreground">
                    Your pitch appears here
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Type an idea above and hit Hyper-Inflate. {persona.name} is waiting.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* VIEW 2: VALUATION LAB */}
        {activeTab === "valuation-lab" && (
          <ValuationLab
            onApplyValuation={(val) => {
              setValuation(val);
              setActiveTab("hype");
            }}
          />
        )}

        {/* VIEW 3: BURN RATE SIMULATOR */}
        {activeTab === "burn-rate" && <BurnRateSimulator />}

        {/* VIEW 4: LP DASHBOARD */}
        {activeTab === "lp-dashboard" && (
          <LPDashboard
            pitches={savedPitches}
            onDeletePitch={handleDeleteSavedPitch}
            onOpenTermSheet={() => setTermSheetOpen(true)}
            onOpenSocialCard={(item) => handleOpenSocialCard(item)}
          />
        )}

        {/* VIEW 5: PITCH BATTLE (PARTY MODE) */}
        {activeTab === "pitch-battle" && <PitchBattle activePersonaId={activePersonaId} model={model} />}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals & Overlays */}
      <CelebrationOverlay open={celebrating} onClose={closeCelebration} onTweet={tweet} />

      <TermSheetModal
        open={termSheetOpen}
        onClose={() => setTermSheetOpen(false)}
        valuation={valuation}
      />

      {selectedPitchForCard && (
        <SocialCardExportModal
          open={socialCardOpen}
          onClose={() => setSocialCardOpen(false)}
          pitch={selectedPitchForCard.pitch}
          valuation={selectedPitchForCard.valuation}
          tags={selectedPitchForCard.tags}
        />
      )}

      {fullPayload?.pitchDeck && (
        <PitchDeckModal
          open={pitchDeckOpen}
          onClose={() => setPitchDeckOpen(false)}
          slides={fullPayload.pitchDeck}
          valuation={valuation}
        />
      )}

      {fullPayload?.vcGrill && (
        <VCGrillModal
          open={vcGrillOpen}
          onClose={() => setVcGrillOpen(false)}
          personaId={activePersonaId}
          grill={fullPayload.vcGrill}
          onApplyValuationDelta={(delta) => {
            setValuation((v) => Math.max(0, v + delta));
            toast.info(
              delta >= 0
                ? `Valuation boosted by +$${delta.toLocaleString()}!`
                : `Dilution penalty applied: -$${Math.abs(delta).toLocaleString()}`
            );
          }}
        />
      )}

      {fullPayload?.exitFate && (
        <ExitSimulatorModal
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          exitFate={fullPayload.exitFate}
          valuation={valuation}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onClearPortfolio={handleClearAllPitches}
        onResetValuation={() => setValuation(0)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        model={model}
        onModelChange={(m) => {
          setModel(m);
          localStorage.setItem("russ_model", m);
        }}
      />

      <Toaster position="bottom-center" />
    </div>
  );
}
