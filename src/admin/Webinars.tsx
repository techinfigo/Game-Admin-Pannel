/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Save, Plus, Trash2, ExternalLink, Megaphone, Calendar, Sparkles,
  ListChecks, HelpCircle, User, Trophy, Star, CheckCircle2, MousePointerClick,
} from 'lucide-react';
import { getSingle, setSingle, getAll } from '../services/firestoreService';
import ImageUploadField from '../components/ImageUploadField';

// Webinar docs live in the `examPageContent` collection (the one the admin is
// allowed to write to) under the id `webinar__<slug>`. The website reads them
// via lib/webinarServerContent.ts, merged over its built-in default.
const COLLECTION = 'examPageContent';
const DOC_PREFIX = 'webinar__';

const WEBSITE_BASE =
  ((import.meta as any).env?.VITE_WEBSITE_API_BASE as string) || 'https://www.gameacademy.in';

// ---- Types (mirror the website's lib/webinarContent.ts) ----
interface WalkAwayItem { title: string; line: string; }
interface AgendaItem { name: string; line: string; minutes: string; }
interface ResultItem { name: string; exam: string; result: string; photo?: string; }
interface ReviewItem { name: string; stars: number; quote: string; attended: string; }
interface UpcomingItem { tag: string; title: string; audience: string; }
interface FaqItem { q: string; a: string; }
interface WhoForQuestion { kicker: string; heading: string; question: string; options: string[]; correctIndex: number; answerLine: string; }

interface WebinarContent {
  slug: string;
  tagLine: string;
  headline1: string;
  headline2: string;
  promise: string;
  audience: string;
  dateTimeISO: string;
  dateLabel: string;
  timeLabel: string;
  reportByLabel: string;
  platform: string;
  joinUrl?: string;
  whoForHeading: string;
  whoForBullets?: string[];
  whoForQuestion?: WhoForQuestion;
  video?: { note: string; poster?: string; url?: string };
  walkAway: WalkAwayItem[];
  compareTabs?: string[];
  agenda: AgendaItem[];
  host: { name: string; title: string; bio: string; photo?: string };
  offer?: string;
  offerNote?: string;
  results?: ResultItem[];
  reviews?: ReviewItem[];
  upcoming?: UpcomingItem[];
  faqCustom?: FaqItem;
  yearChips: string[];
  branchChips: string[];
  q3Question: string;
  q3Chips: string[];
  profileLine: string;
  admitFor: string;
}

// ---- Built-in default (mirrors the website's GATE_2028 seed) ----
const GATE_SEED: WebinarContent = {
  slug: 'gate-2028-early-start',
  tagLine: 'Free live session · Early start',
  headline1: 'Start GATE 2028 early.',
  headline2: 'Start it the right way.',
  promise: 'Gaurav Babu Sir shows 2nd and 3rd year Mechanical and Civil students what to study now, what can wait, and which early-start mistakes to avoid.',
  audience: '2nd and 3rd year · Mechanical and Civil',
  dateTimeISO: '2026-12-13T19:00:00+05:30',
  dateLabel: 'Sat, 13 Dec',
  timeLabel: '7:00 PM IST',
  reportByLabel: '6:50 PM IST',
  platform: 'GAME Live App / YouTube Live',
  whoForHeading: 'This session is for you if…',
  whoForBullets: [
    'You are in 2nd or 3rd year and want a head start on GATE.',
    'You do not know where to begin, or what to begin with.',
    'You started, but your preparation feels scattered.',
    'You want to balance college studies and GATE together.',
  ],
  video: { note: 'A 60-second clip of Sir on why the first 60 seconds of early prep matter.' },
  walkAway: [
    { title: 'What to start with now', line: 'The first subjects and habits that pay off later.' },
    { title: 'A semester-wise outline', line: 'A simple map from today to GATE 2028.' },
    { title: 'College and GATE together', line: 'How to split time without hurting either.' },
    { title: 'Mistakes to avoid early', line: 'The common ones in the first six months.' },
  ],
  agenda: [
    { name: 'Why starting early works', line: 'The maths behind a calm, early start.', minutes: '15 min' },
    { name: 'Your roadmap to GATE 2028', line: 'Semester-wise, subject by subject.', minutes: '30 min' },
    { name: 'Ask Sir live', line: 'Your questions, answered on the call.', minutes: '15 min' },
  ],
  host: {
    name: 'Gaurav Babu Sir',
    title: 'Founder and mentor · GAME Academy',
    bio: '14+ years of mentoring engineering students for GATE, ESE and all JE exams. Teaches Mechanical and Civil, and the non-tech portion for every technical exam.',
  },
  offer: 'Attend live and get Sir’s GATE 2028 early-start checklist, free.',
  faqCustom: { q: 'Is this only for GATE?', a: 'It is built around GATE 2028, but the early-start method helps any engineering aspirant plan the next two years.' },
  yearChips: ['2nd year', '3rd year', 'Final year', 'Passed out', 'Diploma'],
  branchChips: ['Mechanical', 'Civil', 'Other branch'],
  q3Question: 'What are you aiming for?',
  q3Chips: ['GATE', 'ESE', 'PSU', 'Not sure yet'],
  profileLine: 'Sir covers how to start early for your branch and year in the live Q&A.',
  admitFor: '2nd and 3rd year students',
};

// Built-in slugs that always appear in the picker (editable even before first save).
const BUILTIN: Record<string, WebinarContent> = { [GATE_SEED.slug]: GATE_SEED };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

// A blank webinar for "Add new", seeded from the GATE layout so every required
// field exists (the website needs a complete doc for a brand-new slug).
function blankWebinar(slug: string): WebinarContent {
  return { ...clone(GATE_SEED), slug };
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

// ---- datetime helpers (IST, +05:30) ----
// Convert a stored ISO (…+05:30) to the value a <input type="datetime-local"> wants.
function isoToLocalInput(iso: string): string {
  const m = iso && iso.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  return m ? `${m[1]}T${m[2]}` : '';
}
function localInputToIso(local: string): string {
  // local = "2026-12-13T19:00" → "2026-12-13T19:00:00+05:30"
  if (!local) return '';
  return `${local}:00+05:30`;
}
function labelsFromLocal(local: string): { dateLabel: string; timeLabel: string; reportByLabel: string } {
  const d = new Date(localInputToIso(local));
  if (isNaN(d.getTime())) return { dateLabel: '', timeLabel: '', reportByLabel: '' };
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Read the IST wall-clock parts straight from the local input (no TZ math).
  const [datePart, timePart] = local.split('T');
  const [, mm, dd] = datePart.split('-').map(Number) as unknown as number[];
  const dateObj = new Date(local + ':00');
  const dateLabel = `${days[dateObj.getDay()]}, ${Number(dd)} ${months[mm - 1]}`;
  const fmt = (h: number, mi: number) => {
    const ap = h >= 12 ? 'PM' : 'AM';
    let hh = h % 12; if (hh === 0) hh = 12;
    return `${hh}:${String(mi).padStart(2, '0')} ${ap} IST`;
  };
  let [h, mi] = timePart.split(':').map(Number);
  const timeLabel = fmt(h, mi);
  // report-by = 10 minutes earlier
  let rh = h, rmi = mi - 10;
  if (rmi < 0) { rmi += 60; rh = (rh + 23) % 24; }
  const reportByLabel = fmt(rh, rmi);
  return { dateLabel, timeLabel, reportByLabel };
}

// ---- small UI helpers ----
function SectionCard({ icon: Icon, title, subtitle, children }: { icon: React.ElementType; title: string; subtitle: string; children: React.ReactNode; }) {
  return (
    <div className="admin-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-2xl bg-game-teal/10 flex items-center justify-center text-game-teal shrink-0"><Icon className="w-5 h-5" /></div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  );
}
function ItemShell({ index, onRemove, children }: { index: number; onRemove: () => void; children: React.ReactNode; }) {
  return (
    <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 relative">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Item #{index + 1}</span>
        <button type="button" onClick={onRemove} title="Remove" className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
function AddButton({ label, onClick }: { label: string; onClick: () => void; }) {
  return <button type="button" onClick={onClick} className="btn-secondary w-full justify-center py-3 border-dashed"><Plus className="w-4 h-4" /> {label}</button>;
}
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode; }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}
function Chips({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string; }) {
  const list = value && value.length ? value : [''];
  const update = (i: number, v: string) => onChange(list.map((x, idx) => (idx === i ? v : x)));
  const add = () => onChange([...list, '']);
  const remove = (i: number) => { const next = list.filter((_, idx) => idx !== i); onChange(next.length ? next : ['']); };
  return (
    <Field label={label} hint={hint || 'Add as many options as you like — tap “Add option” for a 6th, 7th, and so on.'}>
      <div className="space-y-2">
        {list.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <input className="input-field flex-1" value={opt} placeholder={`Option ${i + 1}`} onChange={e => update(i, e.target.value)} />
            <button type="button" onClick={() => remove(i)} title="Remove option" className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all shrink-0"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button type="button" onClick={add} className="w-full border-2 border-dashed border-slate-200 text-slate-500 hover:border-game-teal hover:text-game-teal rounded-xl py-2 text-sm font-bold transition-all flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Add option
        </button>
      </div>
    </Field>
  );
}

export default function Webinars() {
  const [slugs, setSlugs] = useState<string[]>(Object.keys(BUILTIN));
  const [slug, setSlug] = useState<string>(GATE_SEED.slug);
  const [data, setData] = useState<WebinarContent>(() => clone(GATE_SEED));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const visitUrl = `${WEBSITE_BASE}/webinar/${slug}`;

  // Load the list of webinars (built-in + any saved webinar__ docs).
  useEffect(() => {
    (async () => {
      try {
        const all = await getAll<any>(COLLECTION);
        const saved = all.map(d => d.id).filter(id => id.startsWith(DOC_PREFIX)).map(id => id.slice(DOC_PREFIX.length));
        const union = Array.from(new Set([...Object.keys(BUILTIN), ...saved]));
        setSlugs(union);
      } catch { /* keep built-ins */ }
    })();
  }, []);

  // Load the selected webinar.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true); setMessage(null);
      try {
        const loaded = await getSingle<Partial<WebinarContent>>(COLLECTION, DOC_PREFIX + slug);
        if (cancelled) return;
        const base = BUILTIN[slug] ? clone(BUILTIN[slug]) : blankWebinar(slug);
        setData(loaded ? ({ ...base, ...loaded, slug }) : base);
      } catch {
        if (!cancelled) {
          setData(BUILTIN[slug] ? clone(BUILTIN[slug]) : blankWebinar(slug));
          setMessage({ type: 'err', text: 'Could not load saved content — showing defaults. You can still edit and save.' });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const handleSave = async () => {
    setIsSaving(true); setMessage(null);
    try {
      // Drop any blank options before saving so empty chips never render.
      const clean = (arr?: string[]) => (arr || []).map(s => s.trim()).filter(Boolean);
      const payload = {
        ...data,
        slug,
        yearChips: clean(data.yearChips),
        branchChips: clean(data.branchChips),
        q3Chips: clean(data.q3Chips),
        ...(data.whoForBullets ? { whoForBullets: clean(data.whoForBullets) } : {}),
        ...(data.whoForQuestion ? { whoForQuestion: { ...data.whoForQuestion, options: clean(data.whoForQuestion.options) } } : {}),
      };
      await setSingle(COLLECTION, DOC_PREFIX + slug, payload);
      setSlugs(prev => Array.from(new Set([...prev, slug])));
      setMessage({ type: 'ok', text: 'Saved! Changes appear on the webinar page within about a minute. Use “Visit page” to see it.' });
    } catch (err: any) {
      const code = err?.code || err?.message || 'unknown error';
      setMessage({ type: 'err', text: `Could not save (${code}). Please screenshot this and send it to the developer.` });
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(null), 12000);
    }
  };

  const addWebinar = () => {
    const name = window.prompt('New webinar — type a short name (e.g. "Diploma to JE"). This becomes its web address.');
    if (!name) return;
    const s = slugify(name);
    if (!s) { window.alert('Please use letters or numbers.'); return; }
    if (slugs.includes(s)) { window.alert('A webinar with a similar name already exists. Pick it from the list.'); return; }
    setSlugs(prev => [...prev, s]);
    setSlug(s);
    setData(blankWebinar(s));
  };

  const set = (patch: Partial<WebinarContent>) => setData(prev => ({ ...prev, ...patch }));
  function updateItem<K extends keyof WebinarContent>(section: K, index: number, patch: any) {
    setData(prev => { const arr = [...((prev[section] as any[]) || [])]; arr[index] = { ...arr[index], ...patch }; return { ...prev, [section]: arr }; });
  }
  function addItem<K extends keyof WebinarContent>(section: K, blank: any) {
    setData(prev => ({ ...prev, [section]: [...((prev[section] as any[]) || []), clone(blank)] }));
  }
  function removeItem<K extends keyof WebinarContent>(section: K, index: number) {
    setData(prev => ({ ...prev, [section]: ((prev[section] as any[]) || []).filter((_, i) => i !== index) }));
  }

  const useQuestionCard = !!data.whoForQuestion;
  const localDT = useMemo(() => isoToLocalInput(data.dateTimeISO), [data.dateTimeISO]);

  return (
    <div className="space-y-6 pb-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Webinars</h1>
          <p className="text-slate-500 mt-1">Edit the webinar landing pages used in ads. One page, same design — only the words change.</p>
        </div>
        <div className="flex gap-2">
          <a href={visitUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary"><ExternalLink className="w-4 h-4" /> Visit page</a>
          <button onClick={handleSave} disabled={isSaving || isLoading} className="btn-primary disabled:opacity-50">
            {isSaving ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving...</> : <><Save className="w-5 h-5" /> Save Changes</>}
          </button>
        </div>
      </div>

      {/* WEBINAR SELECTOR */}
      <div className="admin-card">
        <label className="label-text">Choose a webinar to edit</label>
        <div className="flex flex-wrap gap-2 mt-2">
          {slugs.map(s => (
            <button key={s} type="button" onClick={() => setSlug(s)}
              className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${slug === s ? 'bg-game-teal text-white border-game-teal shadow' : 'bg-white text-slate-600 border-slate-200 hover:border-game-teal/50'}`}>
              {s}
            </button>
          ))}
          <button type="button" onClick={addWebinar} className="px-4 py-2 rounded-xl text-sm font-bold border border-dashed border-slate-300 text-slate-500 hover:border-game-teal hover:text-game-teal transition-all">
            <Plus className="w-4 h-4 inline -mt-0.5" /> Add webinar
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          <MousePointerClick className="w-3.5 h-3.5" /> Web address: <code className="text-slate-600">{visitUrl}</code>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl text-sm font-bold flex items-center gap-2 ${message.type === 'ok' ? 'bg-green-50 border border-green-100 text-green-700' : 'bg-red-50 border border-red-100 text-red-600'}`}>
          {message.type === 'ok' && <CheckCircle2 className="w-4 h-4" />} {message.text}
        </div>
      )}

      {isLoading ? (
        <div className="admin-card flex items-center justify-center py-16"><div className="w-8 h-8 border-2 border-slate-200 border-t-game-teal rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* HERO */}
          <SectionCard icon={Megaphone} title="Hero (top of the page)" subtitle="The headline, promise and audience line at the very top.">
            <Field label="Tag line" hint="Small label above the headline."><input className="input-field" value={data.tagLine} onChange={e => set({ tagLine: e.target.value })} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Headline — line 1 (white)"><input className="input-field" value={data.headline1} onChange={e => set({ headline1: e.target.value })} /></Field>
              <Field label="Headline — line 2 (gold)"><input className="input-field" value={data.headline2} onChange={e => set({ headline2: e.target.value })} /></Field>
            </div>
            <Field label="One-line promise"><textarea className="input-field min-h-[70px]" value={data.promise} onChange={e => set({ promise: e.target.value })} /></Field>
            <Field label="Audience line" hint="e.g. 2nd and 3rd year · Mechanical and Civil"><input className="input-field" value={data.audience} onChange={e => set({ audience: e.target.value })} /></Field>
          </SectionCard>

          {/* SESSION / DATE */}
          <SectionCard icon={Calendar} title="Date, time and place" subtitle="Drives the live countdown and the admit card.">
            <Field label="Date & time (IST)" hint="Pick once — the day/time labels below are filled in for you, and you can fine-tune them.">
              <input type="datetime-local" className="input-field" value={localDT}
                onChange={e => {
                  const local = e.target.value;
                  const L = labelsFromLocal(local);
                  set({ dateTimeISO: localInputToIso(local), dateLabel: L.dateLabel, timeLabel: L.timeLabel, reportByLabel: L.reportByLabel });
                }} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Date label"><input className="input-field" value={data.dateLabel} onChange={e => set({ dateLabel: e.target.value })} /></Field>
              <Field label="Time label"><input className="input-field" value={data.timeLabel} onChange={e => set({ timeLabel: e.target.value })} /></Field>
              <Field label="Report-by label"><input className="input-field" value={data.reportByLabel} onChange={e => set({ reportByLabel: e.target.value })} /></Field>
            </div>
            <Field label="Platform" hint="e.g. GAME Live App / YouTube Live"><input className="input-field" value={data.platform} onChange={e => set({ platform: e.target.value })} /></Field>
            <Field label="Joining link (optional)" hint="Paste the GAME Live App / YouTube Live link. When set, the “Your joining link” button on the admit card opens it. Leave empty to show just the platform name."><input className="input-field" value={data.joinUrl || ''} onChange={e => set({ joinUrl: e.target.value })} /></Field>
            <Field label="Admit-card “For” line" hint="Who the admit card says it is for."><input className="input-field" value={data.admitFor} onChange={e => set({ admitFor: e.target.value })} /></Field>
          </SectionCard>

          {/* SIGN-UP CHIPS */}
          <SectionCard icon={MousePointerClick} title="Sign-up — the three taps" subtitle="The year, branch and target-exam chips in the Exam Fit Finder.">
            <Chips label="Question 1 — Year chips" value={data.yearChips} onChange={v => set({ yearChips: v })} />
            <Chips label="Question 2 — Branch chips" value={data.branchChips} onChange={v => set({ branchChips: v })} />
            <Field label="Question 3 — the question" hint="e.g. What are you aiming for?"><input className="input-field" value={data.q3Question} onChange={e => set({ q3Question: e.target.value })} /></Field>
            <Chips label="Question 3 — exam chips" value={data.q3Chips} onChange={v => set({ q3Chips: v })} />
            <Field label="Profile line" hint="Shown on the summary card before the student types their name."><textarea className="input-field min-h-[60px]" value={data.profileLine} onChange={e => set({ profileLine: e.target.value })} /></Field>
          </SectionCard>

          {/* WHO IT'S FOR */}
          <SectionCard icon={ListChecks} title="Who it's for" subtitle="Bullets, or an exam-style question card for decision sessions.">
            <Field label="Heading"><input className="input-field" value={data.whoForHeading} onChange={e => set({ whoForHeading: e.target.value })} /></Field>
            <div className="flex gap-2">
              <button type="button" onClick={() => set({ whoForQuestion: undefined, whoForBullets: data.whoForBullets?.length ? data.whoForBullets : clone(GATE_SEED.whoForBullets!) })}
                className={`px-4 py-2 rounded-xl text-sm font-bold border ${!useQuestionCard ? 'bg-game-teal text-white border-game-teal' : 'bg-white text-slate-600 border-slate-200'}`}>Bullets</button>
              <button type="button" onClick={() => set({ whoForQuestion: data.whoForQuestion || { kicker: 'The question every student asks', heading: 'Not sure? That is the point of this session.', question: '', options: ['', '', '', ''], correctIndex: 3, answerLine: '' } })}
                className={`px-4 py-2 rounded-xl text-sm font-bold border ${useQuestionCard ? 'bg-game-teal text-white border-game-teal' : 'bg-white text-slate-600 border-slate-200'}`}>Question card</button>
            </div>
            {!useQuestionCard ? (
              <Chips label="Bullets" value={data.whoForBullets || []} onChange={v => set({ whoForBullets: v })} hint="One bullet per line. 4 works best." />
            ) : (
              <div className="space-y-3">
                <Field label="Kicker (small label)"><input className="input-field" value={data.whoForQuestion!.kicker} onChange={e => set({ whoForQuestion: { ...data.whoForQuestion!, kicker: e.target.value } })} /></Field>
                <Field label="Heading"><input className="input-field" value={data.whoForQuestion!.heading} onChange={e => set({ whoForQuestion: { ...data.whoForQuestion!, heading: e.target.value } })} /></Field>
                <Field label="Question"><input className="input-field" value={data.whoForQuestion!.question} onChange={e => set({ whoForQuestion: { ...data.whoForQuestion!, question: e.target.value } })} /></Field>
                <Chips label="Options" value={data.whoForQuestion!.options} onChange={v => set({ whoForQuestion: { ...data.whoForQuestion!, options: v } })} hint="One per line, in order." />
                <Field label="Correct option number" hint="1 = first option."><input type="number" min={1} className="input-field" value={(data.whoForQuestion!.correctIndex ?? 0) + 1} onChange={e => set({ whoForQuestion: { ...data.whoForQuestion!, correctIndex: Math.max(0, (parseInt(e.target.value) || 1) - 1) } })} /></Field>
                <Field label="Answer line" hint="Shown after the correct answer."><input className="input-field" value={data.whoForQuestion!.answerLine} onChange={e => set({ whoForQuestion: { ...data.whoForQuestion!, answerLine: e.target.value } })} /></Field>
              </div>
            )}
          </SectionCard>

          {/* VIDEO (optional) */}
          <SectionCard icon={Sparkles} title="Video (optional)" subtitle="A 60-second clip of Sir. Leave the note empty to hide this block.">
            <Field label="Caption / note"><input className="input-field" value={data.video?.note || ''} onChange={e => set({ video: { ...(data.video || {}), note: e.target.value } })} /></Field>
            <Field label="Video link (optional)" hint="YouTube or MP4 link. Leave empty to show just a placeholder."><input className="input-field" value={data.video?.url || ''} onChange={e => set({ video: { ...(data.video || { note: '' }), url: e.target.value } })} /></Field>
          </SectionCard>

          {/* WALK AWAY */}
          <SectionCard icon={CheckCircle2} title="What you walk away with" subtitle="4 items work best. A title and one line each.">
            {(data.walkAway || []).map((w: WalkAwayItem, i: number) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('walkAway', i)}>
                <Field label="Title"><input className="input-field" value={w.title} onChange={e => updateItem('walkAway', i, { title: e.target.value })} /></Field>
                <Field label="Line"><input className="input-field" value={w.line} onChange={e => updateItem('walkAway', i, { line: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add item" onClick={() => addItem('walkAway', { title: '', line: '' })} />
          </SectionCard>

          {/* AGENDA */}
          <SectionCard icon={ListChecks} title="Agenda (question paper)" subtitle="3 sections: a name, one line and the minutes.">
            {(data.agenda || []).map((a: AgendaItem, i: number) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('agenda', i)}>
                <Field label="Name"><input className="input-field" value={a.name} onChange={e => updateItem('agenda', i, { name: e.target.value })} /></Field>
                <Field label="Line"><input className="input-field" value={a.line} onChange={e => updateItem('agenda', i, { line: e.target.value })} /></Field>
                <Field label="Minutes" hint="e.g. 15 min"><input className="input-field" value={a.minutes} onChange={e => updateItem('agenda', i, { minutes: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add section" onClick={() => addItem('agenda', { name: '', line: '', minutes: '15 min' })} />
          </SectionCard>

          {/* HOST + OFFER */}
          <SectionCard icon={User} title="Host and offer" subtitle="The mentor block. The offer is one line; leave it empty to hide it.">
            <Field label="Host name"><input className="input-field" value={data.host.name} onChange={e => set({ host: { ...data.host, name: e.target.value } })} /></Field>
            <Field label="Host title"><input className="input-field" value={data.host.title} onChange={e => set({ host: { ...data.host, title: e.target.value } })} /></Field>
            <Field label="Host bio"><textarea className="input-field min-h-[80px]" value={data.host.bio} onChange={e => set({ host: { ...data.host, bio: e.target.value } })} /></Field>
            <ImageUploadField label="Host photo (optional)" value={data.host.photo} onChange={url => set({ host: { ...data.host, photo: url } })} folder={`webinars/${slug}`} hint="Square 400 × 400 px works well." previewClassName="w-16 h-16" />
            <Field label="Attendee offer (optional)"><input className="input-field" value={data.offer || ''} onChange={e => set({ offer: e.target.value })} /></Field>
            <Field label="Offer ticket — bottom line (optional)" hint="The small line on the offer ticket stub. Leave empty to show the live date & time."><input className="input-field" value={data.offerNote || ''} onChange={e => set({ offerNote: e.target.value })} /></Field>
          </SectionCard>

          {/* RESULTS (optional) */}
          <SectionCard icon={Trophy} title="Results (optional)" subtitle="Real verified selections only — photo, name, exam & year, rank. Leave empty to hide.">
            {(data.results || []).map((r: ResultItem, i: number) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('results', i)}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Student name"><input className="input-field" value={r.name} onChange={e => updateItem('results', i, { name: e.target.value })} /></Field>
                  <Field label="Exam & year"><input className="input-field" value={r.exam} onChange={e => updateItem('results', i, { exam: e.target.value })} /></Field>
                </div>
                <Field label="Result (rank / selection)"><input className="input-field" value={r.result} onChange={e => updateItem('results', i, { result: e.target.value })} /></Field>
                <ImageUploadField label="Photo" value={r.photo} onChange={url => updateItem('results', i, { photo: url })} folder={`webinars/${slug}`} hint="Real student photo only." previewClassName="w-16 h-16" />
              </ItemShell>
            ))}
            <AddButton label="Add result" onClick={() => addItem('results', { name: '', exam: '', result: '', photo: '' })} />
          </SectionCard>

          {/* REVIEWS (optional) */}
          <SectionCard icon={Star} title="Reviews (optional)" subtitle="Real student reviews with a star rating. Leave empty to hide.">
            {(data.reviews || []).map((r: ReviewItem, i: number) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('reviews', i)}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Student name"><input className="input-field" value={r.name} onChange={e => updateItem('reviews', i, { name: e.target.value })} /></Field>
                  <Field label="Stars (1–5)"><input type="number" min={1} max={5} className="input-field" value={r.stars} onChange={e => updateItem('reviews', i, { stars: Math.min(5, Math.max(1, parseInt(e.target.value) || 5)) })} /></Field>
                </div>
                <Field label="Quote"><textarea className="input-field min-h-[70px]" value={r.quote} onChange={e => updateItem('reviews', i, { quote: e.target.value })} /></Field>
                <Field label="Attended (webinar or course)"><input className="input-field" value={r.attended} onChange={e => updateItem('reviews', i, { attended: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add review" onClick={() => addItem('reviews', { name: '', stars: 5, quote: '', attended: '' })} />
          </SectionCard>

          {/* NEXT ON THE SCHEDULE (optional) */}
          <SectionCard icon={Calendar} title="Next on the schedule (optional)" subtitle="Upcoming webinars shown near the bottom of the page. The whole section stays hidden until you add at least one.">
            {(data.upcoming || []).map((u: UpcomingItem, i: number) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('upcoming', i)}>
                <Field label="Date / time label" hint="e.g. Sat 28 Dec · 7 PM IST"><input className="input-field" value={u.tag} onChange={e => updateItem('upcoming', i, { tag: e.target.value })} /></Field>
                <Field label="Title"><input className="input-field" value={u.title} onChange={e => updateItem('upcoming', i, { title: e.target.value })} /></Field>
                <Field label="Audience"><input className="input-field" value={u.audience} onChange={e => updateItem('upcoming', i, { audience: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add upcoming webinar" onClick={() => addItem('upcoming', { tag: '', title: '', audience: '' })} />
          </SectionCard>

          {/* FAQ custom (optional) */}
          <SectionCard icon={HelpCircle} title="Extra FAQ (optional)" subtitle="4 standard questions are always shown. Add one more for this webinar.">
            <Field label="Question"><input className="input-field" value={data.faqCustom?.q || ''} onChange={e => set({ faqCustom: { q: e.target.value, a: data.faqCustom?.a || '' } })} /></Field>
            <Field label="Answer"><textarea className="input-field min-h-[80px]" value={data.faqCustom?.a || ''} onChange={e => set({ faqCustom: { q: data.faqCustom?.q || '', a: e.target.value } })} /></Field>
          </SectionCard>
        </>
      )}

      {/* Sticky save bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white/90 backdrop-blur border-t border-slate-200 px-6 py-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2 text-sm text-slate-500"><Megaphone className="w-4 h-4" /> Editing <b className="text-slate-700">{slug}</b></div>
        <div className="flex gap-2">
          <a href={visitUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary"><ExternalLink className="w-4 h-4" /> Visit page</a>
          <button onClick={handleSave} disabled={isSaving || isLoading} className="btn-primary disabled:opacity-50">
            {isSaving ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving...</> : <><Save className="w-5 h-5" /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
}
