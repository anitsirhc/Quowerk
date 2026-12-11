import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { OfferForm } from "./offer-form";

/** The default "valid until" date depends on today, so it's computed per request. */
async function FormWithDefaults() {
  await io();
  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 14);
  return <OfferForm defaultValidUntil={validUntil.toISOString().slice(0, 10)} />;
}

export default function NewOfferPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link href="/angebote" className="text-sm text-slate-500 hover:text-slate-900">← Alle Angebote</Link>
      <h1 className="mt-2 mb-8 text-2xl font-bold">Neues Angebot</h1>
      <Suspense fallback={<p className="text-slate-500">Lädt …</p>}>
        <FormWithDefaults />
      </Suspense>
    </main>
  );
}
