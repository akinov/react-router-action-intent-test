export const POST_INTENTS = {
  create: "create",
  like: "like",
  update: "update",
  delete: "delete",
} as const;

export type PostIntent = (typeof POST_INTENTS)[keyof typeof POST_INTENTS];

const POST_INTENT_VALUES = new Set<string>(Object.values(POST_INTENTS));

export function isPostIntent(
  value: FormDataEntryValue | null,
): value is PostIntent {
  return typeof value === "string" && POST_INTENT_VALUES.has(value);
}
