import "server-only";
import { and, asc, desc, eq, like } from "drizzle-orm";
import { getDb, schema, type Tx } from ".";
import { offerTotals } from "@/lib/money";

const { clients, offers, offerVersions, offerPositions, offerEvents } = schema;

export type NewPosition = {
  description: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
};

export type NewOffer = {
  client: { name: string; contactName?: string; email?: string; phone?: string };
  title: string;
  validUntil: string; // YYYY-MM-DD
  vatPercent: number;
  positions: NewPosition[];
};

/** Next free number of the form A-<year>-0001. */
async function nextOfferNumber(tx: Tx) {
  const year = new Date().getFullYear();
  const prefix = `A-${year}-`;
  const last = await tx
    .select({ number: offers.number })
    .from(offers)
    .where(like(offers.number, `${prefix}%`))
    .orderBy(desc(offers.number))
    .limit(1);
  const n = last.length ? Number(last[0].number.slice(prefix.length)) + 1 : 1;
  return prefix + String(n).padStart(4, "0");
}

/** Creates client, offer, version 1 with its positions and the first event. */
export async function createOffer(input: NewOffer): Promise<string> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [client] = await tx
      .insert(clients)
      .values({
        name: input.client.name,
        contactName: input.client.contactName || null,
        email: input.client.email || null,
        phone: input.client.phone || null,
      })
      .returning({ id: clients.id });

    const number = await nextOfferNumber(tx);
    const [offer] = await tx
      .insert(offers)
      .values({
        number,
        clientId: client.id,
        title: input.title,
        validUntil: input.validUntil,
        vatPercent: input.vatPercent,
      })
      .returning({ id: offers.id });

    const [version] = await tx
      .insert(offerVersions)
      .values({ offerId: offer.id, version: 1 })
      .returning({ id: offerVersions.id });

    await tx.insert(offerPositions).values(
      input.positions.map((p, i) => ({
        versionId: version.id,
        sort: i + 1,
        description: p.description,
        quantity: p.quantity.toFixed(2),
        unit: p.unit,
        unitPriceCents: p.unitPriceCents,
      })),
    );

    const totals = offerTotals(input.positions, input.vatPercent);
    await tx.insert(offerEvents).values({
      offerId: offer.id,
      type: "erstellt",
      actor: "agentur",
      data: { version: 1, netCents: totals.net },
    });

    return offer.id;
  });
}

export async function listOffers() {
  const db = await getDb();
  const rows = await db
    .select({
      id: offers.id,
      number: offers.number,
      title: offers.title,
      status: offers.status,
      validUntil: offers.validUntil,
      vatPercent: offers.vatPercent,
      currentVersion: offers.currentVersion,
      createdAt: offers.createdAt,
      clientName: clients.name,
    })
    .from(offers)
    .innerJoin(clients, eq(offers.clientId, clients.id))
    .orderBy(desc(offers.createdAt));

  // Totals of each offer's current version.
  return Promise.all(
    rows.map(async (r) => {
      const positions = await db
        .select({ quantity: offerPositions.quantity, unitPriceCents: offerPositions.unitPriceCents })
        .from(offerPositions)
        .innerJoin(offerVersions, eq(offerPositions.versionId, offerVersions.id))
        .where(and(eq(offerVersions.offerId, r.id), eq(offerVersions.version, r.currentVersion)));
      return { ...r, totals: offerTotals(positions, r.vatPercent) };
    }),
  );
}

export async function getOffer(id: string) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(offers)
    .innerJoin(clients, eq(offers.clientId, clients.id))
    .where(eq(offers.id, id));
  if (!row) return null;

  const [version] = await db
    .select()
    .from(offerVersions)
    .where(and(eq(offerVersions.offerId, id), eq(offerVersions.version, row.offers.currentVersion)));

  const positions = version
    ? await db
        .select()
        .from(offerPositions)
        .where(eq(offerPositions.versionId, version.id))
        .orderBy(asc(offerPositions.sort))
    : [];

  const events = await db
    .select()
    .from(offerEvents)
    .where(eq(offerEvents.offerId, id))
    .orderBy(asc(offerEvents.at));

  return {
    offer: row.offers,
    client: row.clients,
    version,
    positions,
    events,
    totals: offerTotals(positions, row.offers.vatPercent),
  };
}
