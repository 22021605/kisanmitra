"use client";

import { useCallback, useEffect, useState } from "react";
import type { MarketplaceListing } from "@/lib/types";

type Filter = "all" | "buy" | "sell";

export default function MarketplacePage() {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    kind: "sell",
    party: "farmer",
    name: "",
    item: "",
    quantity: "",
    location: "",
    price: "",
    notes: "",
    contact: "",
    share_contact: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketplace", { cache: "no-store" });
      const data = await res.json();
      setListings(data.listings ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`⚠️ ${data.error || "Could not register listing"}`);
      } else {
        setMessage("✅ Listing registered! It's now visible below.");
        setForm({ ...form, name: "", item: "", quantity: "", location: "", price: "", notes: "", contact: "" });
        await load();
      }
    } catch {
      setMessage("⚠️ Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const shown = listings.filter((l) => (filter === "all" ? true : l.kind === filter));

  return (
    <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-leaf-700">Marketplace 🤝</h1>
        <p className="text-sm text-soil-700 mt-1">
          Connect farmers and agribusinesses — sell your produce, source inputs, or find buyers, cold
          storage and transport. Contact details are shown only when the lister chooses to share them.
        </p>
      </div>

      {/* Register form */}
      <form onSubmit={submit} className="rounded-2xl border border-black/10 bg-white shadow-sm p-4 mb-6">
        <h2 className="font-semibold text-soil-900 mb-3">Register a listing</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm">
            I want to
            <select
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
            >
              <option value="sell">Sell / offer something</option>
              <option value="buy">Buy / source something</option>
            </select>
          </label>
          <label className="text-sm">
            I am a
            <select
              value={form.party}
              onChange={(e) => setForm({ ...form, party: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
            >
              <option value="farmer">Farmer</option>
              <option value="business">Business</option>
            </select>
          </label>
          <label className="text-sm">
            Name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="e.g. Ramesh Patel / GreenGrow Agro"
            />
          </label>
          <label className="text-sm">
            Crop / product / service *
            <input
              required
              value={form.item}
              onChange={(e) => setForm({ ...form, item: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="e.g. wheat, drip kit, cold storage"
            />
          </label>
          <label className="text-sm">
            Quantity
            <input
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="e.g. 50 quintal"
            />
          </label>
          <label className="text-sm">
            Location *
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="e.g. Indore, Madhya Pradesh"
            />
          </label>
          <label className="text-sm">
            Price (optional)
            <input
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="e.g. ₹3,000 / quintal"
            />
          </label>
          <label className="text-sm">
            Contact (optional)
            <input
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
              placeholder="phone / email"
            />
          </label>
        </div>
        <label className="text-sm block mt-3">
          Notes
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full border border-black/10 rounded-lg px-2 py-2"
            rows={2}
            placeholder="Anything buyers/sellers should know"
          />
        </label>
        <label className="text-sm flex items-center gap-2 mt-3">
          <input
            type="checkbox"
            checked={form.share_contact}
            onChange={(e) => setForm({ ...form, share_contact: e.target.checked })}
            className="accent-leaf-600"
          />
          Show my contact publicly on this listing
        </label>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="bg-leaf-600 hover:bg-leaf-700 text-white font-medium rounded-full px-5 py-2 disabled:opacity-50"
          >
            {submitting ? "Registering…" : "Register listing"}
          </button>
          {message && <span className="text-sm text-soil-700">{message}</span>}
        </div>
      </form>

      {/* Listings */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-soil-900">Listings</h2>
        <div className="flex gap-1 text-sm">
          {(["all", "buy", "sell"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full border ${
                filter === f
                  ? "bg-leaf-600 text-white border-leaf-600"
                  : "bg-white border-black/10 text-soil-900 hover:bg-leaf-50"
              }`}
            >
              {f === "all" ? "All" : f === "buy" ? "Buyers" : "Sellers"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-soil-700">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-soil-700">No listings yet. Be the first to register above.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shown.map((l) => (
            <div key={l.id} className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                    l.kind === "buy"
                      ? "bg-wheat-400/20 text-soil-900 border border-wheat-400/40"
                      : "bg-leaf-50 text-leaf-700 border border-leaf-100"
                  }`}
                >
                  {l.kind === "buy" ? "WANTS TO BUY" : "OFFERING"}
                </span>
                <span className="text-[11px] text-soil-700/70 capitalize">{l.party}</span>
              </div>
              <h3 className="font-semibold text-soil-900 mt-2">{l.name}</h3>
              <p className="text-sm text-soil-900 mt-0.5">
                {l.kind === "buy" ? "Sourcing" : "Offering"}: <strong>{l.item}</strong>
                {l.quantity ? ` · ${l.quantity}` : ""}
              </p>
              <p className="text-sm text-soil-700">📍 {l.location}</p>
              {l.price && <p className="text-sm text-soil-700">💰 {l.price}</p>}
              {l.notes && <p className="text-sm text-soil-700 mt-1">{l.notes}</p>}
              {l.contact && <p className="text-sm text-leaf-700 mt-1">📞 {l.contact}</p>}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
