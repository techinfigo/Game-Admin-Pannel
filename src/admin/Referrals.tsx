/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Search, Loader2, Gift, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { getAll, updateItem } from '../services/firestoreService';

interface Referral {
  id: string;
  referrerName?: string;
  referrerPhone?: string;
  referrerCode?: string;
  referredName?: string;
  referredPhone?: string;
  referredEmail?: string;
  status?: string;
  rewardGiven?: boolean;
  friendCoupon?: string;
  referrerCoupon?: string;
  createdAt?: string;
}

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Referrals() {
  const [rows, setRows] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'given' | 'pending'>('all');
  const [saving, setSaving] = useState<string>('');

  const load = () => {
    setLoading(true);
    getAll<Referral>('referrals')
      .then((data) => {
        data.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setRows(data);
        setError('');
      })
      .catch((e) => setError(e?.message || 'Could not load referrals.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const stats = useMemo(() => ({
    total: rows.length,
    given: rows.filter((r) => r.rewardGiven).length,
    pending: rows.filter((r) => !r.rewardGiven).length,
  }), [rows]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === 'given' && !r.rewardGiven) return false;
      if (filter === 'pending' && r.rewardGiven) return false;
      if (!t) return true;
      return [r.referrerName, r.referrerPhone, r.referrerCode, r.referredName, r.referredPhone, r.referredEmail]
        .some((v) => (v || '').toLowerCase().includes(t));
    });
  }, [rows, q, filter]);

  const toggleReward = async (r: Referral) => {
    setSaving(r.id);
    const next = !r.rewardGiven;
    try {
      await updateItem<Referral>('referrals', r.id, { rewardGiven: next });
      setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, rewardGiven: next } : x)));
    } catch (e: any) {
      alert(e?.message || 'Could not update.');
    } finally {
      setSaving('');
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Gift size={20} className="text-[#075d63]" /> Referrals
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Who invited whom. Both sides get an auto ₹500 coupon when a friend registers. Use the toggle to track any manual (Classplus) reward you give.</p>
        </div>
        <button onClick={load} className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#075d63] border border-slate-200 rounded-lg px-3 py-2">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total', value: stats.total },
          { label: 'Reward given', value: stats.given },
          { label: 'Reward pending', value: stats.pending },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-black text-slate-900">{s.value}</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone or code…"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#075d63]"
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'pending', 'given'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg text-sm font-semibold capitalize ${filter === f ? 'bg-[#075d63] text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400"><Loader2 className="animate-spin" /></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">No referrals yet.</div>
      ) : (
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                <th className="px-4 py-3 font-bold">Referred by</th>
                <th className="px-4 py-3 font-bold">New student</th>
                <th className="px-4 py-3 font-bold">Coupons (₹500 each)</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Manual reward</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 last:border-0 align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">{r.referrerName || '—'}</div>
                    <div className="text-xs text-slate-500">{r.referrerPhone || ''}</div>
                    <div className="text-[11px] font-mono text-[#075d63] mt-0.5">{r.referrerCode || ''}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">{r.referredName || '—'}</div>
                    <div className="text-xs text-slate-500">{r.referredPhone || r.referredEmail || ''}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-600">
                    <div>Friend: <span className="text-slate-900">{r.friendCoupon || '—'}</span></div>
                    <div>Inviter: <span className="text-slate-900">{r.referrerCoupon || '—'}</span></div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleReward(r)}
                      disabled={saving === r.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${r.rewardGiven ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
                    >
                      {saving === r.id ? <Loader2 size={13} className="animate-spin" /> : r.rewardGiven ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                      {r.rewardGiven ? 'Given' : 'Mark given'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
