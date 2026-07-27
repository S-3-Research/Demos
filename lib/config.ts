import { ColorScheme, StartScreenPrompt, ThemeOption } from "@openai/chatkit";
import { IntakeData, UserIntent, UserRole } from "./types/intake";
import type { Locale } from "./i18n/config";

export const WORKFLOW_ID =
  process.env.NEXT_PUBLIC_CHATKIT_WORKFLOW_ID?.trim() ?? "";

export const CREATE_SESSION_ENDPOINT = "/api/create-session";

type PromptSet = {
  default: StartScreenPrompt[];
  trialMatchingUser: StartScreenPrompt[];
  trialMatchingCaregiver: StartScreenPrompt[];
  learnUser: StartScreenPrompt[];
  learnCaregiver: StartScreenPrompt[];
  learnAlzheimer: StartScreenPrompt[];
};

type GreetingSet = {
  trial_matching_user: string;
  trial_matching_caregiver: string;
  learn_about_trials_user: string;
  learn_about_trials_caregiver: string;
  learn_about_alzheimer_user: string;
  learn_about_alzheimer_caregiver: string;
  default: string;
  partial_trial_matching: string;
  partial_learn_about_trials: string;
  partial_learn_about_alzheimer: string;
  partial_caregiver_only: string;
};

// ---------------------------------------------------------------------------
// English (default / fallback)
// ---------------------------------------------------------------------------
const PROMPTS_EN: PromptSet = {
  default: [
    {
      label: "Can you explain what Alzheimer's disease is and why clinical trials are important?",
      prompt: "Can you explain what Alzheimer's disease is and why clinical trials are important?",
      icon: "circle-question",
    },
    {
      label: "Find clinical trials that might be right for me?",
      prompt: "Find clinical trials that might be right for me?",
      icon: "search",
    },
    {
      label: "What are clinical trials and what should I expect if I participate in one?",
      prompt: "What are clinical trials and what should I expect if I participate in one?",
      icon: "notebook",
    },
  ],
  trialMatchingUser: [
    {
      label: "I'd like to find clinical trials that match my health profile",
      prompt: "I'd like to find clinical trials that match my health profile",
      icon: "search",
    },
    {
      label: "What are the eligibility criteria for Alzheimer's disease trials?",
      prompt: "What are the eligibility criteria for Alzheimer's disease trials?",
      icon: "notebook",
    },
    {
      label: "Are there trials near my location?",
      prompt: "Are there trials near my location?",
      icon: "circle-question",
    },
  ],
  trialMatchingCaregiver: [
    {
      label: "Help me find clinical trials suitable for someone I know",
      prompt: "Help me find clinical trials suitable for someone I know",
      icon: "search",
    },
    {
      label: "What eligibility criteria should I know about for Alzheimer's disease trials?",
      prompt: "What eligibility criteria should I know about for Alzheimer's disease trials?",
      icon: "notebook",
    },
    {
      label: "Are there trials available near us?",
      prompt: "Are there trials available near us?",
      icon: "circle-question",
    },
  ],
  learnUser: [
    {
      label: "Can you explain what Alzheimer's disease is and why clinical trials matter?",
      prompt: "Can you explain what Alzheimer's disease is and why clinical trials matter?",
      icon: "circle-question",
    },
    {
      label: "What should I expect if I participate in a clinical trial?",
      prompt: "What should I expect if I participate in a clinical trial?",
      icon: "notebook",
    },
    {
      label: "What are the potential risks and benefits of joining a trial?",
      prompt: "What are the potential risks and benefits of joining a trial?",
      icon: "search",
    },
  ],
  learnCaregiver: [
    {
      label: "Can you explain Alzheimer's disease and why clinical trials are important?",
      prompt: "Can you explain Alzheimer's disease and why clinical trials are important?",
      icon: "circle-question",
    },
    {
      label: "What happens when someone participates in a clinical trial?",
      prompt: "What happens when someone participates in a clinical trial?",
      icon: "notebook",
    },
    {
      label: "How can I help someone I know prepare for or consider joining a trial?",
      prompt: "How can I help someone I know prepare for or consider joining a trial?",
      icon: "search",
    },
  ],
  learnAlzheimer: [
    {
      label: "What are the latest research breakthroughs in Alzheimer's disease and related dementias (ADRD)?",
      prompt: "What are the latest research breakthroughs in Alzheimer's disease and related dementias (ADRD)?",
      icon: "circle-question",
    },
    {
      label: "What causes ADRD, and can it be prevented or slowed down?",
      prompt: "What causes ADRD, and can it be prevented or slowed down?",
      icon: "notebook",
    },
    {
      label: "What are the stages of Alzheimer's disease?",
      prompt: "What are the stages of Alzheimer's disease?",
      icon: "search",
    },
  ],
};

const GREETINGS_EN: GreetingSet = {
  trial_matching_user: "Welcome to TrialChat! I'm here to help you find clinical trials that match your needs. Let's get started!",
  trial_matching_caregiver: "Welcome to TrialChat! I'm here to help you find suitable clinical trials for someone you know. How can I assist?",
  learn_about_trials_user: "Welcome to TrialChat! I'm here to answer your questions about Alzheimer's disease and clinical trials. What would you like to learn?",
  learn_about_trials_caregiver: "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease clinical trials. What can I explain?",
  learn_about_alzheimer_user: "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease. What would you like to know?",
  learn_about_alzheimer_caregiver: "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease for someone you care for. What can I explain?",
  default: "Welcome to TrialChat! I'm here to help you navigate Alzheimer's disease clinical trials. How can I assist you today?",
  partial_trial_matching: "Welcome to TrialChat! I'm here to help you find clinical trials. Let's get started!",
  partial_learn_about_trials: "Welcome to TrialChat! I'm here to answer your questions about Alzheimer's disease and clinical trials. What would you like to learn?",
  partial_learn_about_alzheimer: "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease. What would you like to know?",
  partial_caregiver_only: "Welcome to TrialChat! I'm here to help you find information about Alzheimer's disease clinical trials for someone you know. How can I assist?",
};

const PLACEHOLDER_EN = "Ask about clinical trials or Alzheimer's disease...";

// ---------------------------------------------------------------------------
// Spanish
// ---------------------------------------------------------------------------
const PROMPTS_ES: PromptSet = {
  default: [
    {
      label: "¿Puedes explicarme qué es la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?",
      prompt: "¿Puedes explicarme qué es la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?",
      icon: "circle-question",
    },
    {
      label: "¿Puedes encontrar ensayos clínicos que sean adecuados para mí?",
      prompt: "¿Puedes encontrar ensayos clínicos que sean adecuados para mí?",
      icon: "search",
    },
    {
      label: "¿Qué son los ensayos clínicos y qué debo esperar si participo en uno?",
      prompt: "¿Qué son los ensayos clínicos y qué debo esperar si participo en uno?",
      icon: "notebook",
    },
  ],
  trialMatchingUser: [
    {
      label: "Me gustaría encontrar ensayos clínicos que coincidan con mi perfil de salud",
      prompt: "Me gustaría encontrar ensayos clínicos que coincidan con mi perfil de salud",
      icon: "search",
    },
    {
      label: "¿Cuáles son los criterios de elegibilidad para los ensayos sobre Alzheimer?",
      prompt: "¿Cuáles son los criterios de elegibilidad para los ensayos sobre Alzheimer?",
      icon: "notebook",
    },
    {
      label: "¿Hay ensayos cerca de mi ubicación?",
      prompt: "¿Hay ensayos cerca de mi ubicación?",
      icon: "circle-question",
    },
  ],
  trialMatchingCaregiver: [
    {
      label: "Ayúdame a encontrar ensayos clínicos adecuados para alguien que conozco",
      prompt: "Ayúdame a encontrar ensayos clínicos adecuados para alguien que conozco",
      icon: "search",
    },
    {
      label: "¿Qué criterios de elegibilidad debo conocer para los ensayos sobre Alzheimer?",
      prompt: "¿Qué criterios de elegibilidad debo conocer para los ensayos sobre Alzheimer?",
      icon: "notebook",
    },
    {
      label: "¿Hay ensayos disponibles cerca de nosotros?",
      prompt: "¿Hay ensayos disponibles cerca de nosotros?",
      icon: "circle-question",
    },
  ],
  learnUser: [
    {
      label: "¿Puedes explicar qué es la enfermedad de Alzheimer y por qué importan los ensayos clínicos?",
      prompt: "¿Puedes explicar qué es la enfermedad de Alzheimer y por qué importan los ensayos clínicos?",
      icon: "circle-question",
    },
    {
      label: "¿Qué debo esperar si participo en un ensayo clínico?",
      prompt: "¿Qué debo esperar si participo en un ensayo clínico?",
      icon: "notebook",
    },
    {
      label: "¿Cuáles son los posibles riesgos y beneficios de unirme a un ensayo?",
      prompt: "¿Cuáles son los posibles riesgos y beneficios de unirme a un ensayo?",
      icon: "search",
    },
  ],
  learnCaregiver: [
    {
      label: "¿Puedes explicar la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?",
      prompt: "¿Puedes explicar la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?",
      icon: "circle-question",
    },
    {
      label: "¿Qué sucede cuando alguien participa en un ensayo clínico?",
      prompt: "¿Qué sucede cuando alguien participa en un ensayo clínico?",
      icon: "notebook",
    },
    {
      label: "¿Cómo puedo ayudar a alguien que conozco a prepararse o considerar unirse a un ensayo?",
      prompt: "¿Cómo puedo ayudar a alguien que conozco a prepararse o considerar unirse a un ensayo?",
      icon: "search",
    },
  ],
  learnAlzheimer: [
    {
      label: "¿Cuáles son los últimos avances en la investigación de la enfermedad de Alzheimer y demencias relacionadas (ADRD)?",
      prompt: "¿Cuáles son los últimos avances en la investigación de la enfermedad de Alzheimer y demencias relacionadas (ADRD)?",
      icon: "circle-question",
    },
    {
      label: "¿Qué causa la ADRD y se puede prevenir o retrasar?",
      prompt: "¿Qué causa la ADRD y se puede prevenir o retrasar?",
      icon: "notebook",
    },
    {
      label: "¿Cuáles son las etapas de la enfermedad de Alzheimer?",
      prompt: "¿Cuáles son las etapas de la enfermedad de Alzheimer?",
      icon: "search",
    },
  ],
};

const GREETINGS_ES: GreetingSet = {
  trial_matching_user: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos que se ajusten a tus necesidades. ¡Empecemos!",
  trial_matching_caregiver: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos adecuados para alguien que conoces. ¿Cómo puedo ayudarte?",
  learn_about_trials_user: "¡Bienvenido/a a TrialChat! Estoy aquí para responder tus preguntas sobre la enfermedad de Alzheimer y los ensayos clínicos. ¿Qué te gustaría aprender?",
  learn_about_trials_caregiver: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre los ensayos clínicos de Alzheimer. ¿Qué puedo explicarte?",
  learn_about_alzheimer_user: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer. ¿Qué te gustaría saber?",
  learn_about_alzheimer_caregiver: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer de alguien a quien cuidas. ¿Qué puedo explicarte?",
  default: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a navegar los ensayos clínicos de Alzheimer. ¿Cómo puedo ayudarte hoy?",
  partial_trial_matching: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos. ¡Empecemos!",
  partial_learn_about_trials: "¡Bienvenido/a a TrialChat! Estoy aquí para responder tus preguntas sobre la enfermedad de Alzheimer y los ensayos clínicos. ¿Qué te gustaría aprender?",
  partial_learn_about_alzheimer: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer. ¿Qué te gustaría saber?",
  partial_caregiver_only: "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar información sobre ensayos clínicos de Alzheimer para alguien que conoces. ¿Cómo puedo ayudarte?",
};

const PLACEHOLDER_ES = "Pregunta sobre ensayos clínicos o la enfermedad de Alzheimer...";

// ---------------------------------------------------------------------------
// Japanese
// ---------------------------------------------------------------------------
const PROMPTS_JA: PromptSet = {
  default: [
    {
      label: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      prompt: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      icon: "circle-question",
    },
    {
      label: "私に合いそうな臨床試験を探してもらえますか？",
      prompt: "私に合いそうな臨床試験を探してもらえますか？",
      icon: "search",
    },
    {
      label: "臨床試験とは何ですか？参加した場合、何を期待すればよいですか？",
      prompt: "臨床試験とは何ですか？参加した場合、何を期待すればよいですか？",
      icon: "notebook",
    },
  ],
  trialMatchingUser: [
    {
      label: "自分の健康状態に合った臨床試験を見つけたいです",
      prompt: "自分の健康状態に合った臨床試験を見つけたいです",
      icon: "search",
    },
    {
      label: "アルツハイマー病の臨床試験の参加基準は何ですか？",
      prompt: "アルツハイマー病の臨床試験の参加基準は何ですか？",
      icon: "notebook",
    },
    {
      label: "私の近くに臨床試験はありますか？",
      prompt: "私の近くに臨床試験はありますか？",
      icon: "circle-question",
    },
  ],
  trialMatchingCaregiver: [
    {
      label: "知り合いに適した臨床試験を見つける手伝いをしてください",
      prompt: "知り合いに適した臨床試験を見つける手伝いをしてください",
      icon: "search",
    },
    {
      label: "アルツハイマー病の臨床試験について、どのような参加基準を知っておくべきですか？",
      prompt: "アルツハイマー病の臨床試験について、どのような参加基準を知っておくべきですか？",
      icon: "notebook",
    },
    {
      label: "私たちの近くに利用可能な臨床試験はありますか？",
      prompt: "私たちの近くに利用可能な臨床試験はありますか？",
      icon: "circle-question",
    },
  ],
  learnUser: [
    {
      label: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      prompt: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      icon: "circle-question",
    },
    {
      label: "臨床試験に参加した場合、何を期待すればよいですか？",
      prompt: "臨床試験に参加した場合、何を期待すればよいですか？",
      icon: "notebook",
    },
    {
      label: "臨床試験に参加することの潜在的なリスクと利点は何ですか？",
      prompt: "臨床試験に参加することの潜在的なリスクと利点は何ですか？",
      icon: "search",
    },
  ],
  learnCaregiver: [
    {
      label: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      prompt: "アルツハイマー病とは何か、そして臨床試験がなぜ重要なのか説明してもらえますか？",
      icon: "circle-question",
    },
    {
      label: "誰かが臨床試験に参加すると何が起こりますか？",
      prompt: "誰かが臨床試験に参加すると何が起こりますか？",
      icon: "notebook",
    },
    {
      label: "知り合いが臨床試験への参加を検討・準備するのをどう手伝えますか？",
      prompt: "知り合いが臨床試験への参加を検討・準備するのをどう手伝えますか？",
      icon: "search",
    },
  ],
  learnAlzheimer: [
    {
      label: "アルツハイマー病および関連認知症（ADRD）の最新の研究成果は何ですか？",
      prompt: "アルツハイマー病および関連認知症（ADRD）の最新の研究成果は何ですか？",
      icon: "circle-question",
    },
    {
      label: "ADRDの原因は何ですか？予防や進行を遅らせることはできますか？",
      prompt: "ADRDの原因は何ですか？予防や進行を遅らせることはできますか？",
      icon: "notebook",
    },
    {
      label: "アルツハイマー病の進行段階にはどのようなものがありますか？",
      prompt: "アルツハイマー病の進行段階にはどのようなものがありますか？",
      icon: "search",
    },
  ],
};

const GREETINGS_JA: GreetingSet = {
  trial_matching_user: "TrialChatへようこそ！あなたのニーズに合った臨床試験を見つけるお手伝いをします。早速始めましょう！",
  trial_matching_caregiver: "TrialChatへようこそ！ご存知の方に適した臨床試験を見つけるお手伝いをします。どのようにお手伝いしましょうか？",
  learn_about_trials_user: "TrialChatへようこそ！アルツハイマー病と臨床試験についてのご質問にお答えします。何を知りたいですか？",
  learn_about_trials_caregiver: "TrialChatへようこそ！アルツハイマー病の臨床試験について学ぶお手伝いをします。何を説明しましょうか？",
  learn_about_alzheimer_user: "TrialChatへようこそ！アルツハイマー病について学ぶお手伝いをします。何を知りたいですか？",
  learn_about_alzheimer_caregiver: "TrialChatへようこそ！大切な方のためにアルツハイマー病について学ぶお手伝いをします。何を説明しましょうか？",
  default: "TrialChatへようこそ！アルツハイマー病の臨床試験を進めるお手伝いをします。今日はどのようにお手伝いしましょうか？",
  partial_trial_matching: "TrialChatへようこそ！臨床試験を見つけるお手伝いをします。早速始めましょう！",
  partial_learn_about_trials: "TrialChatへようこそ！アルツハイマー病と臨床試験についてのご質問にお答えします。何を知りたいですか？",
  partial_learn_about_alzheimer: "TrialChatへようこそ！アルツハイマー病について学ぶお手伝いをします。何を知りたいですか？",
  partial_caregiver_only: "TrialChatへようこそ！ご存知の方のためにアルツハイマー病の臨床試験情報を見つけるお手伝いをします。どのようにお手伝いしましょうか？",
};

const PLACEHOLDER_JA = "臨床試験やアルツハイマー病について質問してください...";

const PROMPTS_BY_LOCALE: Record<Locale, PromptSet> = {
  en: PROMPTS_EN,
  es: PROMPTS_ES,
  ja: PROMPTS_JA,
};

const GREETINGS_BY_LOCALE: Record<Locale, GreetingSet> = {
  en: GREETINGS_EN,
  es: GREETINGS_ES,
  ja: GREETINGS_JA,
};

const PLACEHOLDER_BY_LOCALE: Record<Locale, string> = {
  en: PLACEHOLDER_EN,
  es: PLACEHOLDER_ES,
  ja: PLACEHOLDER_JA,
};

// Default starter prompts (fallback for users without intake data) — English, kept for back-compat
export const DEFAULT_STARTER_PROMPTS: StartScreenPrompt[] = PROMPTS_EN.default;

// Helper function to get starter prompts based on user preferences + locale
export const getStarterPromptsForUser = (
  intakeData: IntakeData | null,
  locale: Locale = "en"
): StartScreenPrompt[] => {
  const prompts = PROMPTS_BY_LOCALE[locale] ?? PROMPTS_EN;

  if (!intakeData) {
    return prompts.default;
  }

  const { intent, role } = intakeData;

  // intent is the primary signal; null role falls back to user perspective
  if (intent === 'trial_matching') {
    return role === 'caregiver' ? prompts.trialMatchingCaregiver : prompts.trialMatchingUser;
  }
  if (intent === 'learn_about_trials') {
    return role === 'caregiver' ? prompts.learnCaregiver : prompts.learnUser;
  }
  if (intent === 'learn_about_alzheimer') {
    return prompts.learnAlzheimer;
  }
  if (role === 'caregiver') {
    // Role signal without intent leans towards caregiver prompts
    return prompts.trialMatchingCaregiver;
  }
  if (role === 'user') {
    // Role signal without intent leans towards user prompts
    return prompts.trialMatchingUser;
  }
  // intent is null — no directional signal, use default
  return prompts.default;
};

// Helper function to get greeting based on user preferences + locale
export const getGreetingForUser = (
  intakeData: IntakeData | null,
  locale: Locale = "en"
): string => {
  const greetings = GREETINGS_BY_LOCALE[locale] ?? GREETINGS_EN;

  if (!intakeData) {
    return greetings.default;
  }

  const { intent, role } = intakeData;

  // Both known — use specific greeting
  if (intent && role) {
    const key = `${intent}_${role}` as keyof Omit<
      GreetingSet,
      "default" | "partial_trial_matching" | "partial_learn_about_trials" | "partial_learn_about_alzheimer" | "partial_caregiver_only"
    >;
    return greetings[key] || greetings.default;
  }

  // Intent known, role unknown — intent-based greeting
  if (intent === 'trial_matching') return greetings.partial_trial_matching;
  if (intent === 'learn_about_trials') return greetings.partial_learn_about_trials;
  if (intent === 'learn_about_alzheimer') return greetings.partial_learn_about_alzheimer;

  // Role known (caregiver), intent unknown
  if (role === 'caregiver') return greetings.partial_caregiver_only;

  // Everything null
  return greetings.default;
};

export const getPlaceholderInput = (locale: Locale = "en"): string =>
  PLACEHOLDER_BY_LOCALE[locale] ?? PLACEHOLDER_EN;

export const PLACEHOLDER_INPUT = PLACEHOLDER_EN;

// Keep these for backward compatibility
export const STARTER_PROMPTS = DEFAULT_STARTER_PROMPTS;
export const GREETING = GREETINGS_EN.default;


export const getThemeConfig = (
  theme: ColorScheme,
  baseSize?: 14 | 15 | 16 | 17 | 18
): ThemeOption => ({
  color: {
    grayscale: {
      hue: 215,  // 蓝色调的灰度，更符合医疗科技感
      tint: 5,
      shade: theme === "dark" ? -1 : -3,
    },
    accent: {
      primary: theme === "dark" ? "#60a5fa" : "#2563eb",  // 蓝色主题色，匹配 TrialChat
      level: 2,  // 稍微增强对比度
    },
  },
  radius: "round",  // 圆润的边角，友好亲和
  density: "normal",  // 正常间距，适合老年人阅读
  ...(baseSize && {
    typography: {
      baseSize,
    },
  }),
  // chatkit.studio/playground to explore config options
});
