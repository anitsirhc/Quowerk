import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { z } from "zod";
import { getOffer } from "@/db/offers";
import { formatDate, formatDateTime, formatEuro, formatQuantity, positionNetCents } from "@/lib/money";
import { StatusBadge } from "../status-badge";

async function OfferDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await io(); // database reads happen per request, never at build time
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getOffer(id);
  if (!data) notFound();
  const { offer, client, positions, events, totals } = data;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-sm text-slate-500">
            {offer.number} · Version {offer.currentVersion}
          </p>
          <h1 className="mt-1 text-2xl font-bold">{offer.title}</h1>
          <p className="mt-1 text-slate-600">
            für {client.name}
            {client.contactName ? `, ${client.contactName}` : ""}
          </p>
        </div>
        <div className="text-right">
          <StatusBadge status={offer.status} />
          <p className="mt-2 text-sm text-slate-500">gültig bis {formatDate(offer.validUntil)}</p>
        </div>
      </div>

      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>
            <th className="py-2 pr-4 font-medium">Pos.</th>
            <th className="py-2 pr-4 font-medium">Beschreibung</th>
            <th className="py-2 pr-4 text-right font-medium">Menge</th>
            <th className="py-2 pr-4 text-right font-medium">Einzelpreis</th>
            <th className="py-2 text-right font-medium">Betrag</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p) => (
            <tr key={p.id} className="border-b border-slate-100">
              <td className="py-3 pr-4">{p.sort}</td>
              <td className="py-3 pr-4">{p.description}</td>
              <td className="py-3 pr-4 text-right tabular-nums">{formatQuantity(p.quantity)} {p.unit}</td>
              <td className="py-3 pr-4 text-right tabular-nums">{formatEuro(p.unitPriceCents)}</td>
              <td className="py-3 text-right tabular-nums">{formatEuro(positionNetCents(p.quantity, p.unitPriceCents))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="tabular-nums">
          <tr>
            <td colSpan={4} className="pt-4 pr-4 text-right">Netto</td>
            <td className="pt-4 text-right">{formatEuro(totals.net)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="pr-4 text-right">MwSt. {offer.vatPercent} %</td>
            <td className="text-right">{formatEuro(totals.vat)}</td>
          </tr>
          <tr className="font-semibold">
            <td colSpan={4} className="pr-4 text-right">Gesamt</td>
            <td className="text-right">{formatEuro(totals.gross)}</td>
          </tr>
        </tfoot>
      </table>

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="mb-2 font-semibold">Kunde</h2>
          <dl className="text-sm text-slate-700">
            <dt className="sr-only">Name</dt>
            <dd>{client.name}</dd>
            {client.contactName && <dd>{client.contactName}</dd>}
            {client.phone && <dd>WhatsApp: {client.phone}</dd>}
            {client.email && <dd>{client.email}</dd>}
          </dl>
        </div>
        <div>
          <h2 className="mb-2 font-semibold">Verlauf</h2>
          <ol className="space-y-1 text-sm text-slate-700">
            {events.map((e) => (
              <li key={e.id}>
                <span className="text-slate-500">{formatDateTime(e.at)}</span> · {e.type} ({e.actor})
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

export default function OfferPage({ params }: PageProps<"/angebote/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link href="/angebote" className="text-sm text-slate-500 hover:text-slate-900">← Alle Angebote</Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-slate-500">Lädt …</p>}>
          <OfferDetail params={params} />
        </Suspense>
      </div>
    </main>
  );
}
