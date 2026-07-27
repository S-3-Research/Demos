import type { StartScreenPrompt } from "@openai/chatkit";
import type { Locale } from "@/lib/i18n/config";

export interface ChatKitLocaleContent {
  placeholder: string;
  greetings: {
    trial_matching_user: string;
    trial_matching_caregiver: string;
    learn_about_trials_user: string;
    learn_about_trials_caregiver: string;
    learn_about_alzheimer_user: string;
    learn_about_alzheimer_caregiver: string;
    default: string;
  };
  partialGreetings: {
    trial_matching: string;
    learn_about_trials: string;
    learn_about_alzheimer: string;
    caregiver_only: string;
  };
  prompts: {
    default: StartScreenPrompt[];
    trialMatchingUser: StartScreenPrompt[];
    trialMatchingCaregiver: StartScreenPrompt[];
    learnUser: StartScreenPrompt[];
    learnCaregiver: StartScreenPrompt[];
    learnAlzheimer: StartScreenPrompt[];
  };
}

const p = (text: string, icon: StartScreenPrompt["icon"]): StartScreenPrompt => ({
  label: text,
  prompt: text,
  icon,
});

const en: ChatKitLocaleContent = {
  placeholder: "Ask about clinical trials or Alzheimer's disease...",
  greetings: {
    trial_matching_user:
      "Welcome to TrialChat! I'm here to help you find clinical trials that match your needs. Let's get started!",
    trial_matching_caregiver:
      "Welcome to TrialChat! I'm here to help you find suitable clinical trials for someone you know. How can I assist?",
    learn_about_trials_user:
      "Welcome to TrialChat! I'm here to answer your questions about Alzheimer's disease and clinical trials. What would you like to learn?",
    learn_about_trials_caregiver:
      "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease clinical trials. What can I explain?",
    learn_about_alzheimer_user:
      "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease. What would you like to know?",
    learn_about_alzheimer_caregiver:
      "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease for someone you care for. What can I explain?",
    default:
      "Welcome to TrialChat! I'm here to help you navigate Alzheimer's disease clinical trials. How can I assist you today?",
  },
  partialGreetings: {
    trial_matching:
      "Welcome to TrialChat! I'm here to help you find clinical trials. Let's get started!",
    learn_about_trials:
      "Welcome to TrialChat! I'm here to answer your questions about Alzheimer's disease and clinical trials. What would you like to learn?",
    learn_about_alzheimer:
      "Welcome to TrialChat! I'm here to help you learn about Alzheimer's disease. What would you like to know?",
    caregiver_only:
      "Welcome to TrialChat! I'm here to help you find information about Alzheimer's disease clinical trials for someone you know. How can I assist?",
  },
  prompts: {
    default: [
      p("Can you explain what Alzheimer's disease is and why clinical trials are important?", "circle-question"),
      p("Find clinical trials that might be right for me?", "search"),
      p("What are clinical trials and what should I expect if I participate in one?", "notebook"),
    ],
    trialMatchingUser: [
      p("I'd like to find clinical trials that match my health profile", "search"),
      p("What are the eligibility criteria for Alzheimer's disease trials?", "notebook"),
      p("Are there trials near my location?", "circle-question"),
    ],
    trialMatchingCaregiver: [
      p("Help me find clinical trials suitable for someone I know", "search"),
      p("What eligibility criteria should I know about for Alzheimer's disease trials?", "notebook"),
      p("Are there trials available near us?", "circle-question"),
    ],
    learnUser: [
      p("Can you explain what Alzheimer's disease is and why clinical trials matter?", "circle-question"),
      p("What should I expect if I participate in a clinical trial?", "notebook"),
      p("What are the potential risks and benefits of joining a trial?", "search"),
    ],
    learnCaregiver: [
      p("Can you explain Alzheimer's disease and why clinical trials are important?", "circle-question"),
      p("What happens when someone participates in a clinical trial?", "notebook"),
      p("How can I help someone I know prepare for or consider joining a trial?", "search"),
    ],
    learnAlzheimer: [
      p("What are the latest research breakthroughs in Alzheimer's disease and related dementias (ADRD)?", "circle-question"),
      p("What causes ADRD, and can it be prevented or slowed down?", "notebook"),
      p("What are the stages of Alzheimer's disease?", "search"),
    ],
  },
};

const es: ChatKitLocaleContent = {
  placeholder: "Pregunta sobre ensayos clínicos o la enfermedad de Alzheimer...",
  greetings: {
    trial_matching_user:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos que se ajusten a tus necesidades. ¡Empecemos!",
    trial_matching_caregiver:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos adecuados para alguien que conoces. ¿Cómo puedo ayudarte?",
    learn_about_trials_user:
      "¡Bienvenido/a a TrialChat! Estoy aquí para responder tus preguntas sobre la enfermedad de Alzheimer y los ensayos clínicos. ¿Qué te gustaría aprender?",
    learn_about_trials_caregiver:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre los ensayos clínicos de la enfermedad de Alzheimer. ¿Qué puedo explicarte?",
    learn_about_alzheimer_user:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer. ¿Qué te gustaría saber?",
    learn_about_alzheimer_caregiver:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer para alguien a quien cuidas. ¿Qué puedo explicarte?",
    default:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a navegar por los ensayos clínicos de la enfermedad de Alzheimer. ¿Cómo puedo ayudarte hoy?",
  },
  partialGreetings: {
    trial_matching:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar ensayos clínicos. ¡Empecemos!",
    learn_about_trials:
      "¡Bienvenido/a a TrialChat! Estoy aquí para responder tus preguntas sobre la enfermedad de Alzheimer y los ensayos clínicos. ¿Qué te gustaría aprender?",
    learn_about_alzheimer:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a aprender sobre la enfermedad de Alzheimer. ¿Qué te gustaría saber?",
    caregiver_only:
      "¡Bienvenido/a a TrialChat! Estoy aquí para ayudarte a encontrar información sobre ensayos clínicos de Alzheimer para alguien que conoces. ¿Cómo puedo ayudarte?",
  },
  prompts: {
    default: [
      p("¿Puedes explicarme qué es la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?", "circle-question"),
      p("¿Puedes encontrar ensayos clínicos que sean adecuados para mí?", "search"),
      p("¿Qué son los ensayos clínicos y qué debo esperar si participo en uno?", "notebook"),
    ],
    trialMatchingUser: [
      p("Me gustaría encontrar ensayos clínicos que se ajusten a mi perfil de salud", "search"),
      p("¿Cuáles son los criterios de elegibilidad para los ensayos de Alzheimer?", "notebook"),
      p("¿Hay ensayos cerca de mi ubicación?", "circle-question"),
    ],
    trialMatchingCaregiver: [
      p("Ayúdame a encontrar ensayos clínicos adecuados para alguien que conozco", "search"),
      p("¿Qué criterios de elegibilidad debo conocer para los ensayos de Alzheimer?", "notebook"),
      p("¿Hay ensayos disponibles cerca de nosotros?", "circle-question"),
    ],
    learnUser: [
      p("¿Puedes explicarme qué es la enfermedad de Alzheimer y por qué importan los ensayos clínicos?", "circle-question"),
      p("¿Qué debo esperar si participo en un ensayo clínico?", "notebook"),
      p("¿Cuáles son los posibles riesgos y beneficios de unirse a un ensayo?", "search"),
    ],
    learnCaregiver: [
      p("¿Puedes explicar la enfermedad de Alzheimer y por qué son importantes los ensayos clínicos?", "circle-question"),
      p("¿Qué sucede cuando alguien participa en un ensayo clínico?", "notebook"),
      p("¿Cómo puedo ayudar a alguien que conozco a prepararse o considerar unirse a un ensayo?", "search"),
    ],
    learnAlzheimer: [
      p("¿Cuáles son los últimos avances de investigación en la enfermedad de Alzheimer y demencias relacionadas (ADRD)?", "circle-question"),
      p("¿Qué causa el ADRD y se puede prevenir o ralentizar?", "notebook"),
      p("¿Cuáles son las etapas de la enfermedad de Alzheimer?", "search"),
    ],
  },
};

const ja: ChatKitLocaleContent = {
  placeholder: "臨床試験やアルツハイマー病について質問してください...",
  greetings: {
    trial_matching_user:
      "TrialChatへようこそ！あなたのニーズに合った臨床試験を見つけるお手伝いをします。さっそく始めましょう！",
    trial_matching_caregiver:
      "TrialChatへようこそ！お知り合いの方に適した臨床試験を見つけるお手伝いをします。どのようにお手伝いしましょうか？",
    learn_about_trials_user:
      "TrialChatへようこそ！アルツハイマー病と臨床試験に関するご質問にお答えします。何を学びたいですか？",
    learn_about_trials_caregiver:
      "TrialChatへようこそ！アルツハイマー病の臨床試験について学ぶお手伝いをします。何をご説明しましょうか？",
    learn_about_alzheimer_user:
      "TrialChatへようこそ！アルツハイマー病について学ぶお手伝いをします。何を知りたいですか？",
    learn_about_alzheimer_caregiver:
      "TrialChatへようこそ！大切な方のためにアルツハイマー病について学ぶお手伝いをします。何をご説明しましょうか？",
    default:
      "TrialChatへようこそ！アルツハイマー病の臨床試験について案内します。今日はどのようにお手伝いしましょうか？",
  },
  partialGreetings: {
    trial_matching:
      "TrialChatへようこそ！臨床試験を見つけるお手伝いをします。さっそく始めましょう！",
    learn_about_trials:
      "TrialChatへようこそ！アルツハイマー病と臨床試験に関するご質問にお答えします。何を学びたいですか？",
    learn_about_alzheimer:
      "TrialChatへようこそ！アルツハイマー病について学ぶお手伝いをします。何を知りたいですか？",
    caregiver_only:
      "TrialChatへようこそ！お知り合いの方のためにアルツハイマー病の臨床試験情報を見つけるお手伝いをします。どのようにお手伝いしましょうか？",
  },
  prompts: {
    default: [
      p("アルツハイマー病とは何か、なぜ臨床試験が重要なのか教えてください", "circle-question"),
      p("私に合いそうな臨床試験を探してもらえますか？", "search"),
      p("臨床試験とは何ですか？参加するとどうなりますか？", "notebook"),
    ],
    trialMatchingUser: [
      p("自分の健康状態に合う臨床試験を探したいです", "search"),
      p("アルツハイマー病の治験の参加条件は何ですか？", "notebook"),
      p("近くで参加できる治験はありますか？", "circle-question"),
    ],
    trialMatchingCaregiver: [
      p("知人に適した臨床試験を探すのを手伝ってください", "search"),
      p("アルツハイマー病の治験について知っておくべき参加条件は？", "notebook"),
      p("近くで参加できる治験はありますか？", "circle-question"),
    ],
    learnUser: [
      p("アルツハイマー病とは何か、なぜ臨床試験が重要なのか教えてください", "circle-question"),
      p("臨床試験に参加するとどのようなことがありますか？", "notebook"),
      p("治験に参加する場合のリスクとメリットは何ですか？", "search"),
    ],
    learnCaregiver: [
      p("アルツハイマー病と臨床試験の重要性について説明してください", "circle-question"),
      p("臨床試験に参加するとどうなりますか？", "notebook"),
      p("知人が治験を検討したり準備したりするのをどう手伝えますか？", "search"),
    ],
    learnAlzheimer: [
      p("アルツハイマー病と関連認知症（ADRD）の最新の研究成果は？", "circle-question"),
      p("ADRDの原因は何ですか？予防や進行を遅らせることはできますか？", "notebook"),
      p("アルツハイマー病の進行段階について教えてください", "search"),
    ],
  },
};

export const CHATKIT_CONTENT: Record<Locale, ChatKitLocaleContent> = { en, es, ja };
