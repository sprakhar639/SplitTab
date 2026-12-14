import { randomInt } from "node:crypto";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const MAX_BASE_LENGTH = 10;
const MIN_BASE_LENGTH = 3;

// Generate a random lowercase alphanumeric suffix.
function randomSuffix(length) {
  let suffix = "";

  for (let i = 0; i < length; i++) {
    suffix += ALPHABET[randomInt(ALPHABET.length)];
  }

  return suffix;
}

// Convert a display name or email prefix into a safe username base.
function buildBase(source) {
  const base = String(source || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "")
    .slice(0, MAX_BASE_LENGTH);

  return base.length >= MIN_BASE_LENGTH ? base : "user";
}

/**
 * Generate a unique username.
 *
 * Examples:
 * prakhar_k3x9
 * john_a82x
 *
 * @param {object} User ORM User model
 * @param {string} source Name or email prefix
 */
async function generateUniqueUsername(User, source) {
  const base = buildBase(source);

  // Try progressively longer random suffixes.
  const attempts = [
    ...Array(8).fill(4),
    ...Array(12).fill(6),
    ...Array(12).fill(8),
  ];

  for (const suffixLength of attempts) {
    const candidate = `${base}_${randomSuffix(suffixLength)}`;

    const existing = await User.where((u) => u.username.eq(candidate)).first();

    if (!existing) {
      return candidate;
    }
  }

  // Never return an unchecked username.
  throw new Error("Unable to generate a unique username. Please try again.");
}

export { generateUniqueUsername };
