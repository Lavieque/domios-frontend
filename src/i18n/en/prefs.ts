import type { Dict } from "..";

export const prefs: Dict["prefs"] = {
  errors: {
    forbidden: "Only the member themselves or a household admin can change this.",
    invalid: "Some value isn't valid. Check what you typed.",
    full: "This list already has 200 foods.",
    notFound: "That food no longer exists.",
  },
  severity: { Avoid: "Avoid", Limit: "A little" },
  avoidedOf: (name) => `Foods ${name} avoids`,
  avoidedNote: (name) => `This list belongs to ${name}: DomiOS only flags it in recipes, it doesn't say what to eat.`,
  emptyList: "No foods on this list yet.",
  remove: "Remove",
  addFood: "Add food",
  addPlaceholder: "E.g. tomato, coffee, onion",
  results: "Results",
  howMuch: "How much",
  avoid: "Avoid",
  limit: "Only a little",
  note: "Note",
  notePlaceholder: "E.g. only raw, at night",
  optional: "Optional.",
  add: "Add",
  goalsOf: (name) => `${name}'s nutrition goals`,
  goalsNote: (name) =>
    `These values belong to ${name}. They compare what's eaten with what the person wants; anything left blank uses the European reference intake.`,
  saved: "Saved.",
  clearGoals: "Delete goals",
  consent: {
    title: "Allergies and foods to avoid are health data",
    text: "Storing this list needs the member's explicit consent, asked here and not included in accepting the terms. Without it, DomiOS works and simply does not flag these foods in recipes.",
    privacy: "How we handle this data",
    grant: "I give my consent",
    granted: (date) => `Consent given on ${date}.`,
    withdraw: "Withdraw consent",
    withdrawWithData: "Withdraw consent and delete the list",
    confirmWithdraw:
      "Withdrawing consent deletes this list and the member's dietary restrictions. The nutrition goals stay. Continue?",
    required: "This member's consent is missing, so health data cannot be stored.",
    blocked: "Without consent there is no list to show and nothing to add.",
  },
};
