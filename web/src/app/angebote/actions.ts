"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createOffer, type NewPosition } from "@/db/offers";
import { parseEuroToCents, parseQuantity } from "@/lib/money";

export type FormState = { errors: string[] } | undefined;

const header = z.object({
  clientName: z.string().trim().min(1, "Bitte den Kunden angeben."),
  contactName: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.email().safeParse(v).success, "Die E-Mail-Adresse ist ungültig."),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^\+[1-9]\d{6,14}$/.test(v.replace(/[\s-]/g, "")),
      "Die WhatsApp-Nummer bitte international angeben, z. B. +49 170 1234567.",
    ),
  title: z.string().trim().min(1, "Bitte einen Titel für das Angebot angeben."),
  validUntil: z.iso.date("Bitte ein gültiges Datum für „Gültig bis“ angeben."),
  vatPercent: z.coerce.number().int().min(0).max(100),
});

export async function createOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = header.safeParse(Object.fromEntries(formData));
  const errors: string[] = parsed.success ? [] : parsed.error.issues.map((i) => i.message);

  const descriptions = formData.getAll("posDescription").map(String);
  const quantities = formData.getAll("posQuantity").map(String);
  const units = formData.getAll("posUnit").map(String);
  const prices = formData.getAll("posPrice").map(String);

  const positions: NewPosition[] = [];
  descriptions.forEach((raw, i) => {
    const description = raw.trim();
    const anyFilled = description || quantities[i]?.trim() || prices[i]?.trim();
    if (!anyFilled) return; // ignore empty rows
    const quantity = parseQuantity(quantities[i] ?? "");
    const unitPriceCents = parseEuroToCents(prices[i] ?? "");
    if (!description || quantity === null || unitPriceCents === null) {
      errors.push(`Position ${i + 1}: bitte Beschreibung, Menge und Preis angeben.`);
      return;
    }
    positions.push({ description, quantity, unit: units[i]?.trim() || "h", unitPriceCents });
  });
  if (positions.length === 0) errors.push("Bitte mindestens eine Position angeben.");

  if (errors.length || !parsed.success) return { errors };

  const d = parsed.data;
  const id = await createOffer({
    client: {
      name: d.clientName,
      contactName: d.contactName,
      email: d.email,
      phone: d.phone?.replace(/[\s-]/g, ""),
    },
    title: d.title,
    validUntil: d.validUntil,
    vatPercent: d.vatPercent,
    positions,
  });
  redirect(`/angebote/${id}`);
}
