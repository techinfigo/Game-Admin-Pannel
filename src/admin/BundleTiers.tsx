/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Editor for the "Build Your Own Bundle" discount tiers on the website's
 * /resources/bundle page. Saves to examPageContent/bundle-config. The website
 * reads it server-side and also uses it to price the bundle at checkout.
 */

import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Layers, Info } from 'lucide-react';
import { getSingle, setSingle } from '../services/firestoreService';

const COLLECTION = 'examPageContent';
const DOC_ID = 'bundle-config';

interface Tier { minPdfs: number; discountPct: number; }
interface Config { enabled: boolean; tiers: Tier[]; }

const DEFAULTS: Config = {
  enabled: true,
  tiers: [
    { minPdfs: 3, discountPct: 10 },
    { minPdfs: 5, discountPct: 20 },
    { minPdfs: 8, discountPct: 25 },
    { minPdfs: 12, discountPct: 30 },
  ],
};

export default function BundleTiers() {
  const [cfg, setCfg] = useState<Config>(() => JSON.parse(JSON.stringify(DEFAULTS)));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const loaded = await getSingle<Partial<Config>>(COLLECTION, DOC_ID);
        if (loaded && Array.isArray(loaded.tiers) && loaded.tiers.length) {
          setCfg({ enabled: loaded.enabled !== false, tiers: loaded.tiers as Tier[] });
        } else {
          setCfg(JSON.parse(JSON.stringify(DEFAULTS)));
        }
      } catch {
        setCfg(JSON.parse(JSON.stringify(DEFAULTS)));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const updateTier = (i: number, patch: Partial<Tier>) =>
    setCfg((c) => ({ ...c, tiers: c.tiers.map((t, idx) => (idx === i ? { ...t, ...patch } : t)) }));
  const addTier = () => setCfg((c) => ({ ...c, tiers: [...c.tiers, { minPdfs: 0, discountPct: 0 }] }));
  const removeTier = (i: number) => setCfg((c) => ({ ...c, tiers: c.tiers.filter((_, idx) => idx !== i) }));

  const save = async () => {
    setSaving(true);
    try {
      const tiers = cfg.tiers
        .map((t) => ({ minPdfs: Number(t.minPdfs) || 0, discountPct: Number(t.discountPct) || 0 }))
        .filter((t) => t.minPdfs > 0 && t.discountPct >= 0)
        .sort((a, b) => a.minPdfs - b.minPdfs);
      await setSingle(COLLECTION, DOC_ID, { enabled: cfg.enabled, tiers }); // fires "Saved" toast
    } catch {
      /* error toast handled in setSingle */
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Loading bundle settings…</div>;

  return (
    <div className="space-y-6 pb-20 max-w-2xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Bundle discount tiers</h1>
          <p className="text-sm text-slate-500">Controls the “Build your own bundle” page. The more PDFs a student adds, the bigger the discount on all of them.</p>
        </div>
        <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-50"><Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save'}</button>
      </div>

      <div className="admin-card">
        <label className="flex items-center gap-3 mb-6">
          <input type="checkbox" checked={cfg.enabled} onChange={(e) => setCfg((c) => ({ ...c, enabled: e.target.checked }))} className="w-5 h-5 rounded text-game-teal" />
          <span className="font-bold text-slate-800">Bundle builder is live on the website</span>
        </label>

        <div className="flex items-center gap-2 mb-4 text-slate-700">
          <Layers className="w-5 h-5 text-game-teal" />
          <h2 className="font-bold">Discount tiers</h2>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-[1fr_1fr_auto] gap-3 text-[11px] font-black uppercase tracking-widest text-slate-400 px-1">
            <span>From how many PDFs</span><span>Discount %</span><span></span>
          </div>
          {cfg.tiers.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center">
              <input type="number" min={1} className="input-field" value={t.minPdfs || ''} onChange={(e) => updateTier(i, { minPdfs: Number(e.target.value) })} placeholder="e.g. 3" />
              <div className="relative">
                <input type="number" min={0} max={100} className="input-field pr-8" value={t.discountPct || ''} onChange={(e) => updateTier(i, { discountPct: Number(e.target.value) })} placeholder="e.g. 10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
              </div>
              <button onClick={() => removeTier(i)} title="Remove" className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={addTier} className="btn-secondary w-full justify-center py-3 border-dashed"><Plus className="w-4 h-4" /> Add tier</button>
        </div>

        <div className="mt-5 flex items-start gap-2 text-xs text-slate-500 bg-slate-50 rounded-xl p-3">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
          <span>Example: “From 3 PDFs → 10%” means once a student adds 3 or more PDFs, every PDF gets 10% off. The highest tier they reach applies. Leave gaps however you like — tiers are sorted automatically on save.</span>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-50"><Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save'}</button>
      </div>
    </div>
  );
}
