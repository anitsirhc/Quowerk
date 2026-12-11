import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  date,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Lifecycle of an offer. Only "entwurf" may still be edited. */
export const offerStatus = pgEnum("offer_status", [
  "entwurf", // draft, editable
  "gesendet", // sent to the client, locked
  "angenommen", // accepted by the client
  "abgelehnt", // declined by the client
  "abgelaufen", // validity date passed without acceptance
]);

export const clients = pgTable("clients", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // company or private person
  contactName: text("contact_name"),
  email: text("email"),
  /** WhatsApp number in international format, e.g. +491701234567 */
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const offers = pgTable(
  "offers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-readable number, e.g. A-2026-0001 */
    number: text("number").notNull(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id),
    title: text("title").notNull(),
    status: offerStatus("status").notNull().default("entwurf"),
    validUntil: date("valid_until").notNull(),
    /** VAT in percent, e.g. 19 */
    vatPercent: integer("vat_percent").notNull().default(19),
    currentVersion: integer("current_version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("offers_number_idx").on(t.number)],
);

/**
 * Each change after sending creates a new version. A sent version is never
 * edited, so an acceptance always points at exactly what the client saw.
 */
export const offerVersions = pgTable(
  "offer_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => offers.id),
    version: integer("version").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("offer_versions_offer_version_idx").on(t.offerId, t.version)],
);

export const offerPositions = pgTable("offer_positions", {
  id: uuid("id").primaryKey().defaultRandom(),
  versionId: uuid("version_id")
    .notNull()
    .references(() => offerVersions.id),
  sort: integer("sort").notNull(),
  description: text("description").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  /** e.g. "h", "Stk", "pauschal" */
  unit: text("unit").notNull(),
  /** Net price per unit in euro cents */
  unitPriceCents: integer("unit_price_cents").notNull(),
});

/** Status history and audit trail per offer. */
export const offerEvents = pgTable("offer_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  offerId: uuid("offer_id")
    .notNull()
    .references(() => offers.id),
  type: text("type").notNull(), // e.g. "erstellt", "gesendet", "angenommen"
  actor: text("actor").notNull(), // "agentur", "kunde", "system"
  data: jsonb("data"),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/** Proof of the client's acceptance: who, when, which version, which channel. */
export const acceptances = pgTable("acceptances", {
  id: uuid("id").primaryKey().defaultRandom(),
  offerId: uuid("offer_id")
    .notNull()
    .references(() => offers.id),
  versionId: uuid("version_id")
    .notNull()
    .references(() => offerVersions.id),
  channel: text("channel").notNull(), // "whatsapp" | "web"
  acceptedBy: text("accepted_by").notNull(), // name or phone number
  whatsappMessageId: text("whatsapp_message_id"),
  /** SHA-256 of the offer PDF the client accepted */
  documentHash: text("document_hash"),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
});
