import type { UserRole } from "../../types";

export const SUGGESTIONS: Record<UserRole, string[]> = {
  employee: [
    "What is the uniform policy?",
    "How do I report a safety incident?",
    "Where can I find my training schedule?",
  ],
  guest: [
    "How do I pay for a ride?",
    "Which train goes to the airport?",
    "Is MARTA accessible for wheelchairs?",
  ],
};
