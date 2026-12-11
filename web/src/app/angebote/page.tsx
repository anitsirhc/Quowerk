import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { listOffers } from "@/db/offers";
import { formatDate, formatEuro } from "@/lib/money";
import { StatusBadge } from "./status-badge";

async function OfferTable() {
  await io(); // database reads happen per request, never at build time
  const offers = await listOffers();
  if (offers.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
        Noch keine Angebote. Legen Sie das erste an.
      </p>
    );
  }
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-slate-200 text-slate-500">
        <tr>
          <th className="py-2 pr-4 font-medium">Nr.</th>
          <th className="py-2 pr-4 font-medium">Kunde</th>
          <th className="py-2 pr-4 font-medium">Titel</th>
          <th className="py-2 pr-4 font-medium">Status</th>
          <th className="py-2 pr-4 font-medium">Gültig bis</th>
          <th className="py-2 text-right font-medium">Netto</th>
        </tr>
      </thead>
      <tbody>
        {offers.map((o) => (
          <tr key={o.id} className="border-b border-slate-100 hover:bg-slate-50">
            <td className="py-3 pr-4 font-mono">
              <Link href={`/angebote/${o.id}`} className="underline">{o.number}</Link>
            </td>
            <td className="py-3 pr-4">{o.clientName}</td>
            <td className="py-3 pr-4">{o.title}</td>
            <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
            <td className="py-3 pr-4">{formatDate(o.validUntil)}</td>
            <td className="py-3 text-right tabular-nums">{formatEuro(o.totals.net)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function OffersPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Angebote</h1>
        <Link href="/angebote/neu" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
          Neues Angebot
        </Link>
      </div>
      <Suspense fallback={<p className="text-slate-500">Lädt …</p>}>
        <OfferTable />
      </Suspense>
    </main>
  );
}
