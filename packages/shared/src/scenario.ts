export type Product = "term_life" | "final_expense";
export type Personality = "skeptical" | "rushed" | "friendly_unsure";
export type Difficulty = "easy" | "hard";

export type Objection = {
  id: string;
  label: string;
  promptHint: string;
};

export type ScenarioConfig = {
  product: Product;
  personality: Personality;
  difficulty: Difficulty;
  objections: Objection[];
  coachEnabled: boolean;
};

const OBJECTIONS: Record<string, Objection> = {
  no_money: {
    id: "no_money",
    label: "I don't have the money",
    promptHint: "Push cost concerns; ask for cheaper options; resist commitment.",
  },
  talk_to_spouse: {
    id: "talk_to_spouse",
    label: "I need to talk to my spouse",
    promptHint: "Defer decisions to spouse; avoid committing on this call.",
  },
  already_insured: {
    id: "already_insured",
    label: "I already have insurance",
    promptHint: "Claim existing coverage; challenge why anything new is needed.",
  },
};

export const SCENARIO_PRESETS = {
  products: ["term_life", "final_expense"] as Product[],
  personalities: ["skeptical", "rushed", "friendly_unsure"] as Personality[],
  difficulties: ["easy", "hard"] as Difficulty[],
  objections: Object.values(OBJECTIONS),
};

export function buildScenarioConfig(input: {
  product: Product;
  personality: Personality;
  difficulty: Difficulty;
  objectionIds: string[];
  coachEnabled?: boolean;
}): ScenarioConfig {
  const objections = input.objectionIds.map((id) => {
    const o = OBJECTIONS[id];
    if (!o) throw new Error(`Unknown objection: ${id}`);
    return o;
  });
  return {
    product: input.product,
    personality: input.personality,
    difficulty: input.difficulty,
    objections,
    coachEnabled: input.coachEnabled ?? true,
  };
}
