/**
 * Server-side validation — the ONLY source of truth.
 * Client-side validation is for UX only; never trusted.
 */

export const ROLES = ["Batsman", "Bowler", "All Rounder", "Wicket Keeper"] as const;
export type Role = (typeof ROLES)[number];

export const AUCTION_STATUSES = ["AVAILABLE", "SOLD", "UNSOLD"] as const;
export const FEE_STATUSES = ["PENDING", "PAID"] as const;
export const REGISTRATION_STATUSES = ["REGISTERED", "REJECTED"] as const;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: Record<string, string>;
}

export interface PlayerInput {
  firstName: string;
  lastName: string;
  age: number;
  role: Role;
  mobile: string;
  feeAgreed: boolean;
  guardianName: string | null;
  guardianMobile: string | null;
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function validateRegistration(body: Record<string, unknown>): ValidationResult<PlayerInput> {
  const errors: Record<string, string> = {};

  const firstName = str(body.firstName);
  const lastName = str(body.lastName);
  const ageRaw = body.age;
  const role = str(body.role);
  const mobile = str(body.mobile).replace(/\D/g, "");
  const feeAgreed =
  body.feeAgreed === true || body.feeAgreed === "true";
  const guardianName = str(body.guardianName);
  const guardianMobile = str(body.guardianMobile).replace(/\D/g, "");

  // Name: letters, spaces, dot, apostrophe, hyphen. 2-40 chars.
  const nameRe = /^[A-Za-zऀ-ॿ][A-Za-zऀ-ॿ\s.'-]{1,39}$/;
  if (!firstName) errors.firstName = "Player name is required.";
  else if (!nameRe.test(firstName)) errors.firstName = "Name must be 2-40 letters.";

  if (!lastName) errors.lastName = "Player surname is required.";
  else if (!nameRe.test(lastName)) errors.lastName = "Surname must be 2-40 letters.";

  // Age
  const age = typeof ageRaw === "number" ? ageRaw : parseInt(str(ageRaw), 10);
  if (!age || Number.isNaN(age)) errors.age = "Age is required.";
  else if (age < 5 || age > 80) errors.age = "Age must be between 5 and 80.";

  // Role
  if (!ROLES.includes(role as Role)) errors.role = "Please select a player role.";

  // Indian mobile: starts 6-9, exactly 10 digits
  if (!mobile) errors.mobile = "Mobile number is required.";
  else if (!/^[6-9]\d{9}$/.test(mobile)) errors.mobile = "Enter a valid 10-digit Indian mobile number.";

  // Fee agreement is mandatory
  if (!feeAgreed) errors.feeAgreed = "You must accept the auction fee declaration to register.";

  // Guardian consent required for minors (<18)
  const isMinor = age > 0 && age < 18;
  if (isMinor) {
    if (!guardianName) errors.guardianName = "Parent/guardian name is required for players under 18.";
    else if (!nameRe.test(guardianName)) errors.guardianName = "Guardian name must be 2-40 letters.";
    if (!guardianMobile) errors.guardianMobile = "Guardian mobile number is required for players under 18.";
    else if (!/^[6-9]\d{9}$/.test(guardianMobile)) errors.guardianMobile = "Enter a valid 10-digit guardian mobile number.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    errors,
    data: {
      firstName,
      lastName,
      age,
      role: role as Role,
      mobile,
      feeAgreed,
      guardianName: isMinor ? guardianName : null,
      guardianMobile: isMinor ? guardianMobile : null,
    },
  };
}

export function validateImageFile(file: File): string | null {
  if (!file || file.size === 0) return "Player photo is required.";
  if (!ALLOWED_IMAGE_TYPES.includes(file.type))
    return "Only JPG, JPEG, PNG and WEBP images are allowed.";
  if (file.size > MAX_IMAGE_BYTES)
    return "Image is too large. Maximum size is 5 MB.";
  return null;
}
