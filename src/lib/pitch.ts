import { VCPersona } from "./types";

export function extractGitHubRepo(input: string): { owner: string; repo: string } | null {
  const clean = input.trim();
  const match = clean.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (!match) return null;
  return {
    owner: match[1]!,
    repo: match[2]!.replace(/\.git$/, ""),
  };
}

export const VC_PERSONAS: VCPersona[] = [
  {
    id: "russ",
    name: "Russ Hanneman",
    role: "Tres Comas Capital",
    tagline: "Car doors that go like THIS. Not like this.",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCkYL75zyffkBFSs8R2BvNqqk4YoR9POVqBzEbKxKLOcCS1gBjbbe_VGS9LlRjHf3ZK9A7lQJCq61Tpka5y5Zpkbe8dYEkgvI06Pf-w9jVM2xfffst6JuKBzivYCG9gRuU5zHUTpIJkVvK64ehuFOHKuPGJPeEQNbo3RvYv4bOFgWzy57JySymzouc6px0YXmFmjWcglU7GYPMfxHNxVj8elpnxCRH1kmTSLqOwBnZoMYweb3V0pzg6",
    accentColor: "#ffe16d",
    badge: "3-Commas Legend",
    favoritePhrase: "ROI = Radio On Internet!",
    counterLabel: "Three Commas Meter",
    heroSub: "Three commas or nothing. Paste your boring idea, pick a door, get funded.",
  },
  {
    id: "gavin",
    name: "Gavin Belson",
    role: "Hooli Ecosystems",
    tagline: "I don't want to live in a world where someone else makes the world a better place.",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBBJeZ_pHXbLP_6T-KO9dIrBlkOh1BOX1y0QI3zhxTVSiee90OVFoZiggUtQclaTKBUGgDxoyfmOaY_IyBJ7Ea8PTwS2JhOPHqSjSeovUHgTlIa4-FLb8gdeb2nNN4gP82l8MUGlHvwu1ylrQyE7MeKGjLvYbwOmGF3B-okKZt2RgoPrjTqCmJjEbu9ARSpjlNQ1AAHUIHs2yElct3OC35y1zLt7AXR6K1T9cWi7CoxVlyEOxSoeqihQy8rLVGE8VkpTA",
    accentColor: "#00dce6",
    badge: "Holistic Visionary",
    favoritePhrase: "Nucleus compression paradigm.",
    counterLabel: "Ecosystem Value Index",
    heroSub: "Making the world a better place, through holistic, minimal-footprint idea compression.",
  },
  {
    id: "crypto",
    name: "Chad DePIN-DAO",
    role: "Proof-of-Hype Ventures",
    tagline: "Decentralized physical intelligence rollup on zero-knowledge GPU nodes.",
    avatar:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
    accentColor: "#ff007f",
    badge: "WAGMI Principal",
    favoritePhrase: "Bullish on autonomous node liquidity.",
    counterLabel: "FDV (Fully Diluted Vibes)",
    heroSub: "gm. paste idea. mint narrative. number go up.",
  },
  {
    id: "yc",
    name: "Garry Sequoia",
    role: "Orange Circle Capital",
    tagline: "Talk to users. Build something AI-native. Default alive.",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    accentColor: "#ff8c00",
    badge: "Batch S26 Partner",
    favoritePhrase: "Is this growing 10% WoW organically?",
    counterLabel: "Post-Money · Default Alive",
    heroSub: "Talk to users. Ship weekly. We will tell you if the number is real.",
  },
];

export const BORING_IDEAS = [
  "An app that reminds you to drink water every hour",
  "A spreadsheet plugin to calculate sales tax in Delaware",
  "A to-do list for tracking cat naps and feeding times",
  "An alarm clock that sounds like seagulls until you solve math",
  "A digital stopwatch for boiling eggs perfectly",
  "A smart Bluetooth-enabled toothpick dispenser",
  "An automated email unsubscribe cleaner for grandparents",
  "A grocery list app organized by grocery store aisle number",
  "A browser extension that replaces all numbers with emojis",
  "A flashlight app with 3 adjustable strobe patterns",
  "A weather widget that only tells you if you need a light jacket",
  "A desktop sticky notes clone built in pure WebAssembly",
  "An app that generates random elevator music on demand",
  "A plant watering sensor that sends passive-aggressive SMS",
  "A bookmark manager that categorizes recipes you'll never cook",
  "A loyalty card scanner for local frozen yogurt shops",
  "A coin flipper app with realistic brass coin physics",
  "A soundboard of awkward coughs for Zoom meetings",
  "A digital ruler that only measures in inches and fractions of barleycorn",
  "A battery percentage widget that gives emotional pep talks",
];
