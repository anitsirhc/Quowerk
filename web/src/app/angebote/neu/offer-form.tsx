"use client";

import { startTransition, useActionState, useState } from "react";
import { createOfferAction, type FormState } from "../actions";

const field = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none";
const label = "block text-sm font-medium text-slate-700 mb-1";

export function OfferForm({ defaultValidUntil }: { defaultValidUntil: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createOfferAction, undefined);
  const [rows, setRows] = useState([0]);
  const [nextKey, setNextKey] = useState(1);

  const addRow = () => {
    setRows((r) => [...r, nextKey]);
    setNextKey((k) => k + 1);
  };
  const removeRow = (key: number) => setRows((r) => (r.length > 1 ? r.filter((k) => k !== key) : r));

  return (
    <form
      // Submit manually instead of via the action prop: React resets a form
      // after an action, which would wipe the user's input on validation errors.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-8"
    >
      {state?.errors.length ? (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <ul className="list-disc pl-5">
            {state.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-base font-semibold">Kunde</legend>
        <div>
          <label className={label} htmlFor="clientName">Firma oder Name *</label>
          <input id="clientName" name="clientName" required className={field} />
        </div>
        <div>
          <label className={label} htmlFor="contactName">Ansprechpartner</label>
          <input id="contactName" name="contactName" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="phone">WhatsApp-Nummer</label>
          <input id="phone" name="phone" inputMode="tel" placeholder="+49 170 1234567" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="email">E-Mail</label>
          <input id="email" name="email" type="email" className={field} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
        <legend className="mb-2 text-base font-semibold">Angebot</legend>
        <div>
          <label className={label} htmlFor="title">Titel *</label>
          <input id="title" name="title" required placeholder="z. B. Elektroinstallation Neubau" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="validUntil">Gültig bis *</label>
          <input id="validUntil" name="validUntil" type="date" required defaultValue={defaultValidUntil} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="vatPercent">MwSt. %</label>
          <input id="vatPercent" name="vatPercent" type="number" min={0} max={100} defaultValue={19} className={`${field} w-24`} />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-base font-semibold">Positionen</legend>
        <div className="space-y-3">
          {rows.map((key, i) => (
            <div key={key} className="grid items-end gap-2 sm:grid-cols-[1fr_6rem_6rem_8rem_auto]">
              <div>
                <label className={label} htmlFor={`d${key}`}>{i + 1}. Beschreibung</label>
                <input id={`d${key}`} name="posDescription" className={field} placeholder="z. B. Monteur, Arbeitsstunde" />
              </div>
              <div>
                <label className={label} htmlFor={`q${key}`}>Menge</label>
                <input id={`q${key}`} name="posQuantity" inputMode="decimal" className={field} placeholder="8" />
              </div>
              <div>
                <label className={label} htmlFor={`u${key}`}>Einheit</label>
                <select id={`u${key}`} name="posUnit" className={field} defaultValue="h">
                  <option value="h">h</option>
                  <option value="Stk">Stk</option>
                  <option value="Tag">Tag</option>
                  <option value="pauschal">pauschal</option>
                </select>
              </div>
              <div>
                <label className={label} htmlFor={`p${key}`}>Preis netto €</label>
                <input id={`p${key}`} name="posPrice" inputMode="decimal" className={field} placeholder="65,00" />
              </div>
              <button
                type="button"
                onClick={() => removeRow(key)}
                disabled={rows.length === 1}
                className="rounded-md px-3 py-2 text-sm text-slate-500 hover:text-red-700 disabled:opacity-30"
                aria-label={`Position ${i + 1} entfernen`}
              >
                Entfernen
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addRow} className="mt-3 text-sm font-medium text-slate-900 underline">
          + Position hinzufügen
        </button>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {pending ? "Wird gespeichert …" : "Angebot als Entwurf speichern"}
      </button>
    </form>
  );
}
