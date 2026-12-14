/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Search, Loader2, CheckCircle2, Clock, Phone, RefreshCw, Download } from 'lucide-react';
import { fetchLeads } from '../services/leadsService';

interface WebinarLead {
  id: string;
  name?: string;
  whatsapp?: string;
  webinarSlug?: string;
  webinarTitle?: string;
  year?: string;
  branch?: string;
  targetExam?: string;
  lastStep?: string;
  completed?: boolean;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  createdAt?: string;
  completedAt?: string;
  updatedAt?: string;
}

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function WebinarLeads() {
  const [leads, setLeads] = useState<WebinarLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'in-progress'>('all');

  const load = () => {
    setLoading(true);
    fetchLeads<WebinarLead>('webinarLeads')
      .then((rows) => {
        rows.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setLeads(rows);
        setError('');
      })
      .catch((e) => setError(e?.message || 'Could not load leads.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const stats = useMemo(() => ({
    total: leads.length,
    completed: leads.filter((l) => l.completed).length,
    inProgress: leads.filter((l) => !l.completed).length,
  }), [leads]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (filter === 'completed' && !l.completed) return false;
      if (filter === 'in-progress' && l.completed) return false;
      if (!t) return true;
      return [l.name, l.whatsapp, l.webinarTitle, l.targetExam, l.branch].some((v) => (v || '').toLowerCase().includes(t));
    });
  }, [leads, q, filter]);

  const exportCsv = () => {
    if (shown.length === 0) return;
    const headers = ['Name', 'WhatsApp', 'Webinar', 'Year', 'Branch', 'Target Exam', 'Status', 'Source', 'Started', 'Completed'];
    const esc = (v: unknown) => {
      const s = String(v ?? '').replace(/"/g, '""');
      return /[",\n\r]/.test(s) ? `"${s}"` : s;
    };
    const lines = [headers.join(',')];
    shown.forEach((l) => {
      lines.push([
        l.name || '', l.whatsapp || '', l.webinarTitle || l.webinarSlug || '',
        l.year || '', l.branch || '', l.targetExam || '',
        l.completed ? 'Completed' : 'In progress',
        [l.utmSource, l.utmMedium, l.utmCampaign].filter(Boolean).join(' / '),
        l.createdAt ? fmtDate(l.createdAt) : '', l.completedAt ? fmtDate(l.completedAt) : '',
      ].map(esc).join(','));
    });
    const csv = '﻿' + lines.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webinar-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Webinar Leads</h1>
          <p className="text-slate-500 text-sm font-medium">Everyone who used the Exam Fit Finder — completed sign-ups and those still in progress.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCsv} disabled={shown.length === 0} className="inline-flex items-center gap-2 text-sm font-bold text-white bg-game-teal rounded-lg px-4 py-2 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed">
            <Download size={15} /> Export CSV
          </button>
          <button onClick={load} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Tile label="Total" value={stats.total} />
        <Tile label="Completed" value={stats.completed} tone="emerald" />
        <Tile label="In progress" value={stats.inProgress} tone="amber" />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, WhatsApp, webinar, exam…" className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-slate-400 outline-none" />
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {(['all', 'completed', 'in-progress'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize ${filter === f ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>{f.replace('-', ' ')}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400"><Loader2 className="animate-spin mr-2" /> Loading…</div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-bold">{error}</div>
      ) : shown.length === 0 ? (
        <div className="text-center py-20 text-slate-400 font-medium">No webinar leads yet.</div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-black">Name</th>
                <th className="px-4 py-3 font-black">WhatsApp</th>
                <th className="px-4 py-3 font-black">Webinar</th>
                <th className="px-4 py-3 font-black">Year / Branch / Exam</th>
                <th className="px-4 py-3 font-black">Status</th>
                <th className="px-4 py-3 font-black">Source</th>
                <th className="px-4 py-3 font-black">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/60 align-top">
                  <td className="px-4 py-3 font-bold text-slate-900">{l.name || <span className="text-slate-300 font-medium">— not yet —</span>}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {l.whatsapp ? <span className="inline-flex items-center gap-1 text-xs"><Phone size={12} /> {l.whatsapp}</span> : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-[200px]"><div className="truncate" title={l.webinarTitle || l.webinarSlug}>{l.webinarTitle || l.webinarSlug || '—'}</div></td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{[l.year, l.branch, l.targetExam].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="px-4 py-3">
                    {l.completed ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-black bg-emerald-50 text-emerald-700 border-emerald-200"><CheckCircle2 size={12} /> Completed</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-black bg-amber-50 text-amber-700 border-amber-200"><Clock size={12} /> {l.lastStep || 'started'}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs max-w-[150px]"><div className="truncate" title={[l.utmSource, l.utmMedium, l.utmCampaign].filter(Boolean).join(' / ')}>{[l.utmSource, l.utmMedium, l.utmCampaign].filter(Boolean).join(' / ') || '—'}</div></td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{fmtDate(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value, tone }: { label: string; value: React.ReactNode; tone?: 'emerald' | 'amber' }) {
  const toneCls = tone === 'emerald' ? 'text-emerald-600' : tone === 'amber' ? 'text-amber-600' : 'text-slate-900';
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</div>
      <div className={`text-2xl font-black mt-1 ${toneCls}`}>{value}</div>
    </div>
  );
}
