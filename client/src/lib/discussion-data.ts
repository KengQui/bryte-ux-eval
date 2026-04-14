export {
  SEED_STICKER_AUTHORS,
  TOPICS,
  getTopicById,
  getTopicByCategory,
  getTopicByDecisionId,
  getTopicByDecisionCategory,
  DEFAULT_TOPIC_ID,
} from "@shared/discussion-data";

export type {
  TalkingPoint,
  ScenarioOption,
  DialogueLine,
  Scenario,
  AgreeDisagreeStatement,
  ReferenceDisplay,
  ScenarioMatching,
  ScenarioMatchingBucket,
  ScenarioMatchingCard,
  DebriefPrompt,
  TopicConfig,
} from "@shared/discussion-data";

export const STICKER_COLORS = [
  { name: "yellow", bg: "bg-amber-100 dark:bg-amber-900/40", border: "border-amber-200 dark:border-amber-800/50", text: "text-amber-900 dark:text-amber-100" },
  { name: "pink", bg: "bg-pink-100 dark:bg-pink-900/40", border: "border-pink-200 dark:border-pink-800/50", text: "text-pink-900 dark:text-pink-100" },
  { name: "blue", bg: "bg-sky-100 dark:bg-sky-900/40", border: "border-sky-200 dark:border-sky-800/50", text: "text-sky-900 dark:text-sky-100" },
  { name: "green", bg: "bg-emerald-100 dark:bg-emerald-900/40", border: "border-emerald-200 dark:border-emerald-800/50", text: "text-emerald-900 dark:text-emerald-100" },
  { name: "purple", bg: "bg-violet-100 dark:bg-violet-900/40", border: "border-violet-200 dark:border-violet-800/50", text: "text-violet-900 dark:text-violet-100" },
  { name: "orange", bg: "bg-orange-100 dark:bg-orange-900/40", border: "border-orange-200 dark:border-orange-800/50", text: "text-orange-900 dark:text-orange-100" },
];
