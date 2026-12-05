import { createServerFn } from "@tanstack/react-start";
import { APICallError, generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";
import { BattleResult, FullPitchPayload, VCPersonaId } from "./types";

const Input = z.object({
  idea: z.string().trim().min(1).max(500),
  persona: z.enum(["russ", "gavin", "crypto", "yc"]),
  model: z.string().optional(),
});

const text = (what: string) => z.string().describe(what);

const PitchSchema = z.object({
  pitch: text("One overhyped pitch sentence, in the persona's voice, wrapped in quotes."),
  tags: z.array(z.string()).describe("Exactly 4 hashtags starting with #, in the persona's vocabulary."),
  valuation: z
    .number()
    .describe(
      "Post-money valuation in whole US dollars the persona would absurdly assign. Scale with how ambitious the hype can make the idea sound, not with real merit. Be extravagant: typically hundreds of millions to hundreds of billions, with the occasional trillion for the most hype-able ideas. Never below $100 million.",
    ),
  valuationReasoning: text("One short, funny sentence justifying that valuation."),
  beforeAfter: z.object({
    reality: text("One deadpan sentence on what the project actually is."),
    illusion: text("One absurdly elevated sentence on what the VC pretends it is."),
  }),
  deck: z.object({
    problem: z.object({ headline: text("Punchy headline"), bullet: text("Parody problem statement specific to this idea") }),
    paradigm: z.object({ headline: text("Punchy headline"), bullet: text("How the idea is reframed as an AI/platform play") }),
    tam: z.object({ headline: text("A ridiculous market size"), bullet: text("How it captures every human, pet and satellite") }),
    economics: z.object({ headline: text("Punchy headline"), bullet: text("Unit economics that lose money but are called a flywheel") }),
    ask: z.object({ headline: text("The raise, instrument and cap, matching the valuation"), bullet: text("What the money is absurdly spent on") }),
  }),
  grill: z.object({
    question: text("One sudden aggressive curveball question about THIS idea, no surrounding quotes."),
    buzzword: z.object({ text: text("A confident buzzword defense"), feedback: text("Enthusiastic VC approval") }),
    gambit: z.object({ text: text("An unhinged high-risk gambit"), feedback: text("Wild VC excitement") }),
    honest: z.object({ text: text("An honest, humble engineering answer"), feedback: text("VC disgusted by humility") }),
  }),
  exit: z.object({
    headline: text("Acquisition headline naming a plausible acquirer and a price"),
    subtext: text("Hilarious post-acquisition reality"),
    multiple: text("Return multiple like 35x"),
  }),
});

const PERSONAS: Record<VCPersonaId, string> = {
  russ: "Russ Hanneman: loud billionaire bro. Three Commas, radio-on-internet, tequila, car doors that open upward, 'this is a billion-dollar idea' energy, hugely overconfident, blunt.",
  gavin: "Gavin Belson: Hooli CEO. Pompous corporate visionary. Holistic, 'making the world a better place', spiritual gurus, animal and nature analogies, compression, ecosystem language, quietly petty and competitive.",
  crypto: "Chad DePIN-DAO: crypto degen VC. DePIN, zero-knowledge rollups, tokenized GPU nodes, staking yield, FDV, gm/wagmi/ngmi, speaks in lowercase fragments and emoji-free slang.",
  yc: "Garry Sequoia: startup-accelerator partner. Talk to users, default alive, 10-20% week-over-week, ship weekly, AI-native vertical workflows, calm and earnest, relentlessly practical.",
};

const SYSTEM = (persona: VCPersonaId) =>
  `You write for Russ-O-Meter, a Silicon Valley parody app. Take a boring project idea and satirize it as a venture pitch. Voice: ${PERSONAS[persona]}
Rules: stay specific to the user's idea (reuse its nouns), keep every field to one or two sentences, be deadpan and funny, never mention being an AI, and make each section distinct rather than repeating the same joke.`;

const BASE_URL = process.env["OPENROUTER_BASE_URL"] || "https://openrouter.ai/api/v1";
const DEFAULT_MODEL = process.env["OPENROUTER_MODEL"] || "openai/gpt-4o-mini";

type FreeModel = { id: string; name: string; context: number };
let freeModelCache: { at: number; list: FreeModel[] } | undefined;

// Live list of zero-cost, text-only models that can return structured JSON.
async function fetchFreeModels(): Promise<FreeModel[]> {
  if (freeModelCache && Date.now() - freeModelCache.at < 60 * 60 * 1000) return freeModelCache.list;

  const res = await fetch(`${BASE_URL}/models`);
  if (!res.ok) throw new Error(`Could not load the model list (${res.status})`);
  const { data } = (await res.json()) as {
    data: {
      id: string;
      name: string;
      context_length: number;
      pricing: { prompt: string; completion: string };
      architecture: { output_modalities: string[] };
      supported_parameters: string[];
    }[];
  };

  const list = data
    .filter(
      (m) =>
        Number(m.pricing.prompt) === 0 &&
        Number(m.pricing.completion) === 0 &&
        m.architecture.output_modalities.join() === "text" &&
        (m.supported_parameters.includes("structured_outputs") ||
          m.supported_parameters.includes("response_format")),
    )
    .map((m) => ({ id: m.id, name: m.name, context: m.context_length }))
    .sort((a, b) => b.context - a.context);

  freeModelCache = { at: Date.now(), list };
  return list;
}

export const listFreeModels = createServerFn({ method: "GET" }).handler(async () => ({
  models: await fetchFreeModels(),
  defaultModel: DEFAULT_MODEL,
}));

// Free models are often rate-limited upstream; say so instead of "Provider returned error".
function explain(err: unknown): never {
  if (APICallError.isInstance(err) && err.statusCode === 429) {
    throw new Error("That model is rate-limited right now. Pick another in Settings, or try again shortly.");
  }
  throw err;
}

async function getModel(requested?: string) {
  const apiKey = process.env["OPENROUTER_API_KEY"] || process.env["OPENAI_API_KEY"];
  if (!apiKey) throw new Error("Wire declined: Missing OPENROUTER_API_KEY. Russ can't fund this without capital.");

  // Only free models are selectable, so a visitor can't spend the key on a paid one.
  if (requested && !(await fetchFreeModels()).some((m) => m.id === requested)) {
    throw new Error("That model isn't on the free list.");
  }

  const client = createOpenAI({
    baseURL: BASE_URL,
    apiKey,
    headers: {
      "HTTP-Referer": "https://russ-o-meter.akshatdhaundiyal.com",
      "X-Title": "Russ-O-Meter",
    },
  });
  return client.chat(requested || DEFAULT_MODEL);
}

// Grill swings as a share of the valuation, so they matter at $5M and at $5T.
const BOOST = 0.08;
const GAMBIT = 0.2;
const PENALTY = -0.06;
const MIN_VALUATION = 50_000_000;
const MAX_VALUATION = 9_900_000_000_000;

export const generatePitchAI = createServerFn({ method: "POST" })
  .validator((input: unknown) => Input.parse(input))
  .handler(async ({ data }): Promise<FullPitchPayload & { valuation: number; valuationReasoning: string }> => {
    const model = await getModel(data.model);

    const { object: r } = await generateObject({
      model,
      schema: PitchSchema,
      system: SYSTEM(data.persona),
      prompt: data.idea,
      maxRetries: 2,
    }).catch(explain);

    const slides = [
      ["The Problem", r.deck.problem],
      ["The Paradigm", r.deck.paradigm],
      ["Market TAM", r.deck.tam],
      ["Unit Economics", r.deck.economics],
      ["The Ask", r.deck.ask],
    ] as const;

    const valuation = Math.round(Math.min(MAX_VALUATION, Math.max(MIN_VALUATION, r.valuation)));
    const delta = (share: number) => Math.round((valuation * share) / 1_000_000) * 1_000_000;

    return {
      pitch: r.pitch,
      tags: r.tags.slice(0, 4),
      valuation,
      valuationReasoning: r.valuationReasoning,
      beforeAfter: r.beforeAfter,
      pitchDeck: slides.map(([title, s], i) => ({ slide: i + 1, title, headline: s.headline, bullet: s.bullet })),
      vcGrill: {
        question: r.grill.question,
        options: [
          { ...r.grill.buzzword, valuationDelta: delta(BOOST) },
          { ...r.grill.gambit, valuationDelta: delta(GAMBIT) },
          { ...r.grill.honest, valuationDelta: delta(PENALTY) },
        ],
      },
      exitFate: r.exit,
    };
  });

const BattleInput = z.object({
  p1Idea: z.string().trim().min(1).max(500),
  p2Idea: z.string().trim().min(1).max(500),
  persona: z.enum(["russ", "gavin", "crypto", "yc"]),
  model: z.string().optional(),
});

const player = z.object({
  pitch: text("One overhyped pitch sentence for this idea, in the persona's voice, wrapped in quotes."),
  valuation: z.number().describe("Absurd post-money valuation in whole US dollars: typically hundreds of millions to hundreds of billions, never below $100 million. The better idea gets the bigger number."),
  roast: text("The VC's one-sentence roast or backhanded compliment aimed at this specific idea."),
});

const BattleSchema = z.object({
  p1: player,
  p2: player,
  winner: z.enum(["player1", "player2"]).describe("Whichever idea the persona would fund; must also have the higher valuation."),
  verdict: text("One funny sentence announcing the winner, in the persona's voice."),
});

export const generateBattleAI = createServerFn({ method: "POST" })
  .validator((input: unknown) => BattleInput.parse(input))
  .handler(async ({ data }): Promise<BattleResult> => {
    const { object: r } = await generateObject({
      model: await getModel(data.model),
      schema: BattleSchema,
      system: `${SYSTEM(data.persona)}
Two founders pitch head to head. Judge both, fund exactly one, and make the two ideas sound different from each other.`,
      prompt: `Player 1 idea: ${data.p1Idea}
Player 2 idea: ${data.p2Idea}`,
      maxRetries: 2,
    }).catch(explain);

    const clamp = (v: number) => Math.round(Math.min(MAX_VALUATION, Math.max(MIN_VALUATION, v)));
    const winner = r.winner === "player1" ? 1 : 2;
    // The winner always gets the bigger number, whatever order the model gave them in.
    const hi = Math.max(clamp(r.p1.valuation), clamp(r.p2.valuation));
    const lo = Math.min(clamp(r.p1.valuation), clamp(r.p2.valuation), hi - 1);
    const v1 = winner === 1 ? hi : lo;
    const v2 = winner === 2 ? hi : lo;

    return {
      winner,
      verdict: r.verdict,
      p1: { name: "Player 1", idea: data.p1Idea, pitch: r.p1.pitch, valuation: v1, roast: r.p1.roast },
      p2: { name: "Player 2", idea: data.p2Idea, pitch: r.p2.pitch, valuation: v2, roast: r.p2.roast },
    };
  });
