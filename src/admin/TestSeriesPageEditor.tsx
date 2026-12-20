/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Editor for the website's Test Series landing page (/test-series).
 * Stores one document in `examPageContent` under id `page__test-series`
 * (the collection the admin is allowed to write to). The website reads it via
 * lib/testSeriesServerContent.ts, merged over its built-in default.
 */

import React, { useEffect, useState } from 'react';
import {
  Save, Plus, Trash2, Sparkles, Link2, LayoutList, MousePointerClick,
  ListChecks, Compass, HelpCircle, User, Flag,
} from 'lucide-react';
import { getSingle, setSingle } from '../services/firestoreService';

const COLLECTION = 'examPageContent';
const DOC_ID = 'page__test-series';

// Icons the website can render for benefit / inside cards (must match
// lib/testSeriesContent.ts ICON_MAP on the website).
const ICON_NAMES = [
  'Timer', 'Search', 'Brain', 'MonitorPlay', 'FileText',
  'BarChart3', 'Flag', 'Target', 'Smartphone', 'ShieldCheck', 'Lock', 'PlayCircle',
];

interface Level { tag: string; title: string; desc: string; boss?: boolean; }
interface IconCard { icon: string; title: string; desc: string; }
interface Step { n: string; title: string; desc: string; }
interface Stat { v: string; l: string; }
interface Faq { q: string; a: string; }

interface TSContent {
  portalUrl: string; vijetaGate: string; vijetaSscje: string;
  heroBadge: string; heroTitleLine1: string; heroTitleHighlight: string; heroSubtitle: string;
  heroEnrolledText: string; previewTitle: string; previewSteps: string[]; previewNote: string;
  chipsLabel: string; chips: string[]; chipsNote: string;
  whyTitle: string; whySubtitle: string; levels: Level[]; benefits: IconCard[];
  stepsTitle: string; stepsSubtitle: string; steps: Step[]; bannerText: string; bannerCta: string;
  portalTitle: string; portalSubtitle: string; walkthroughLabel: string; walkthroughTitle: string;
  walkthroughNote: string; tour: string[]; tourStepNote: string;
  insideTitle: string; insideSubtitle: string; inside: IconCard[];
  founderImage: string; founderKicker: string; founderTitlePre: string; founderTitleHighlight: string;
  founderQuote: string; founderStats: Stat[];
  faqTitle: string; faqs: Faq[];
  ctaTitle: string; ctaSubtitle: string; disclaimer: string;
}

const DEFAULTS: TSContent = {
  portalUrl: 'https://courses.gameacademy.in',
  vijetaGate: 'https://wpsvp.courses.store/courses/700848',
  vijetaSscje: 'https://wpsvp.courses.store/courses/706159?filterId=1&sortId=7',
  heroBadge: 'Test Series · Real Exam Simulation',
  heroTitleLine1: 'Every Mock Is a Match.',
  heroTitleHighlight: 'Play It Like Exam Day.',
  heroSubtitle: 'Mechanical and Civil test series for GATE, ESE, SSC JE, RRB JE and State AE/JE. Pick your exam and series inside the GAME Test Portal, once, and start practising.',
  heroEnrolledText: 'Already enrolled?',
  previewTitle: 'Your practice starts here',
  previewSteps: ['Choose your exam', 'Choose your branch and series', 'Attempt your first test'],
  previewNote: 'A quick look at the portal — open it to see your exams and series.',
  chipsLabel: 'Test series for',
  chips: ['GATE', 'ESE', 'SSC JE', 'RRB JE', 'State AE / JE', 'Mechanical', 'Civil'],
  chipsNote: 'Branches and packages are confirmed on the portal. These labels are information only, not selectors.',
  whyTitle: 'Why a test series, really?',
  whySubtitle: 'Studying tells you what you know. A test series shows what you can do in 3 hours, under pressure.',
  levels: [
    { tag: 'Level 1', title: 'Topic tests', desc: 'Learn a topic, then check it immediately. Cheap place to make mistakes.', boss: false },
    { tag: 'Level 2', title: 'Subject tests', desc: 'Join topics together. See which subject is quietly costing you marks.', boss: false },
    { tag: 'Level 3', title: 'Full-length mocks', desc: 'Real paper, real clock. Practise speed, choices and nerves together.', boss: false },
    { tag: 'Boss level', title: 'PYQ papers', desc: 'Past exam papers show what the real examiner likes to ask.', boss: true },
  ],
  benefits: [
    { icon: 'Timer', title: 'You learn the clock', desc: 'Most lost marks are lost to time, not knowledge. Mocks teach you when to skip and when to push.' },
    { icon: 'Search', title: 'You find the gaps early', desc: 'A wrong answer in a test costs nothing. The same one on exam day costs a rank.' },
    { icon: 'Brain', title: 'You build exam temperament', desc: 'By your 20th paper, a 3-hour exam feels like a normal day, not a shock.' },
  ],
  stepsTitle: 'Your path, in three clicks',
  stepsSubtitle: 'No catalogue to browse here. The choosing happens once, inside the portal.',
  steps: [
    { n: '1', title: 'Open the portal', desc: 'One button on this page takes you straight in.' },
    { n: '2', title: 'Choose your exam and series', desc: 'Select exam, branch and series there. Check what’s included before you decide.' },
    { n: '3', title: 'Attempt, review, repeat', desc: 'Take the test, read the solutions, fix the weak topic, take the next one.' },
  ],
  bannerText: 'Bought a course? Your test series may already be unlocked. Sign in with your registered mobile number.',
  bannerCta: 'Explore Test Series',
  portalTitle: 'See the portal before you open it',
  portalSubtitle: 'A short tour so you know what you’re walking into.',
  walkthroughLabel: 'Portal walkthrough',
  walkthroughTitle: 'A short tour of the portal',
  walkthroughNote: 'Walkthrough video coming soon',
  tour: ['Find your exam and branch', 'See what a series includes', 'Attempt a test and read the solutions', 'Check your performance report'],
  tourStepNote: 'You’ll do this step inside the portal — open it to try it yourself.',
  insideTitle: 'Inside the portal',
  insideSubtitle: 'What students find when they open it.',
  inside: [
    { icon: 'MonitorPlay', title: 'Exam-style test screen', desc: 'Practise on an interface that feels like the real online exam.' },
    { icon: 'FileText', title: 'Detailed solutions', desc: 'Understand each question, not only the answer key.' },
    { icon: 'BarChart3', title: 'Performance analysis', desc: 'See which subjects and topics are holding your score down.' },
    { icon: 'Flag', title: 'Rank among peers', desc: 'Know where you stand against other aspirants.' },
    { icon: 'Target', title: 'Mechanical and Civil focus', desc: 'Series planned by branch and exam, not one-size-fits-all.' },
    { icon: 'Smartphone', title: 'Practise on your phone', desc: 'Open the portal on mobile or laptop.' },
  ],
  founderImage: '/gaurav-sir.webp',
  founderKicker: 'The mind behind the tests',
  founderTitlePre: 'Tests designed by',
  founderTitleHighlight: 'Gaurav Babu Sir',
  founderQuote: 'Every mock is built the way the real exam tests you — so you practise the exam, not just the syllabus.',
  founderStats: [
    { v: '14+', l: 'Years Teaching' },
    { v: '5000+', l: 'Selections' },
    { v: '50+', l: 'Top Ranks' },
  ],
  faqTitle: 'Before you click',
  faqs: [
    { q: 'Why don’t I see the test series list on this page?', a: 'The list lives in the Test Portal, so you choose your exam, branch and series once, in one place, instead of choosing here and again there.' },
    { q: 'I bought a course. Do I need to buy the test series again?', a: 'In many courses the test series is already bundled. Sign in on the portal with your registered mobile number to check what is unlocked for you.' },
    { q: 'Where do I see price, validity and what’s included?', a: 'All of that is shown on the portal when you open a series, so the details are always current.' },
    { q: 'Can I try a test before buying?', a: 'Open the portal to see which free or sample tests are available for your exam.' },
    { q: 'Can I use the portal on my phone?', a: 'Yes. The portal works on both mobile and laptop.' },
    { q: 'Who do I contact if I can’t log in?', a: 'Use the support option on the portal, or reach GAME Academy support, and we’ll help you get in.' },
  ],
  ctaTitle: 'Ready to play the real thing?',
  ctaSubtitle: 'Choose your exam inside the portal and take your first test today.',
  disclaimer: 'GAME Academy test series are practice tools. Results depend on each student’s effort. Official exam notices govern syllabus, pattern and dates.',
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

// ---- small reusable UI ----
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
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode; }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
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
// Editor for a list of plain strings (chips, preview steps, tour rows).
function StringList({ label, hint, value, onChange, placeholder }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; }) {
  const list = value && value.length ? value : [''];
  const update = (i: number, v: string) => onChange(list.map((x, idx) => (idx === i ? v : x)));
  const remove = (i: number) => onChange(list.filter((_, idx) => idx !== i));
  return (
    <Field label={label} hint={hint}>
      <div className="space-y-2">
        {list.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input className="input-field flex-1" value={item} placeholder={placeholder || `Item ${i + 1}`} onChange={e => update(i, e.target.value)} />
            <button type="button" onClick={() => remove(i)} title="Remove" className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...list, ''])} className="btn-secondary w-full justify-center py-2.5 border-dashed"><Plus className="w-4 h-4" /> Add</button>
      </div>
    </Field>
  );
}
function IconSelect({ value, onChange }: { value: string; onChange: (v: string) => void; }) {
  return (
    <Field label="Icon">
      <select className="input-field" value={value} onChange={e => onChange(e.target.value)}>
        {ICON_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
      </select>
    </Field>
  );
}

export default function TestSeriesPageEditor() {
  const [data, setData] = useState<TSContent>(() => clone(DEFAULTS));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const loaded = await getSingle<Partial<TSContent>>(COLLECTION, DOC_ID);
        setData({ ...clone(DEFAULTS), ...(loaded || {}) });
      } catch {
        setData(clone(DEFAULTS));
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const set = (patch: Partial<TSContent>) => setData(prev => ({ ...prev, ...patch }));
  function updateItem<K extends keyof TSContent>(section: K, index: number, patch: any) {
    setData(prev => { const arr = [...((prev[section] as any[]) || [])]; arr[index] = { ...arr[index], ...patch }; return { ...prev, [section]: arr }; });
  }
  function addItem<K extends keyof TSContent>(section: K, blank: any) {
    setData(prev => ({ ...prev, [section]: [...((prev[section] as any[]) || []), blank] }));
  }
  function removeItem<K extends keyof TSContent>(section: K, index: number) {
    setData(prev => ({ ...prev, [section]: ((prev[section] as any[]) || []).filter((_, i) => i !== index) }));
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await setSingle(COLLECTION, DOC_ID, data); // fires the global "Saved" toast
    } catch {
      /* error toast handled in setSingle */
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefault = () => {
    if (window.confirm('Reset all fields to the original built-in text? This only changes the form — nothing is saved until you click Save.')) {
      setData(clone(DEFAULTS));
    }
  };

  if (isLoading) {
    return <div className="p-8 text-slate-500">Loading Test Series page…</div>;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Test Series Page</h1>
          <p className="text-sm text-slate-500">Edit the content of the website’s Test Series page (/test-series). Changes show on the site within about a minute.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={resetToDefault} className="btn-secondary">Reset to default</button>
          <button onClick={handleSave} disabled={isSaving} className="btn-primary disabled:opacity-50"><Save className="w-4 h-4" /> {isSaving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>

      <SectionCard icon={Link2} title="Portal links" subtitle="The buttons that open the Classplus store / portal.">
        <Field label="Portal URL (Sign in / Explore)" hint="The GAME Test Portal that enrolled students sign in to."><input className="input-field" value={data.portalUrl} onChange={e => set({ portalUrl: e.target.value })} /></Field>
        <Field label="GATE Test Series link"><input className="input-field" value={data.vijetaGate} onChange={e => set({ vijetaGate: e.target.value })} /></Field>
        <Field label="SSC-JE Test Series link"><input className="input-field" value={data.vijetaSscje} onChange={e => set({ vijetaSscje: e.target.value })} /></Field>
      </SectionCard>

      <SectionCard icon={Sparkles} title="Hero (top of the page)" subtitle="The headline, promise and portal preview card.">
        <Field label="Small badge (gold label)"><input className="input-field" value={data.heroBadge} onChange={e => set({ heroBadge: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Headline — line 1 (white)"><input className="input-field" value={data.heroTitleLine1} onChange={e => set({ heroTitleLine1: e.target.value })} /></Field>
          <Field label="Headline — line 2 (gold)"><input className="input-field" value={data.heroTitleHighlight} onChange={e => set({ heroTitleHighlight: e.target.value })} /></Field>
        </div>
        <Field label="Sub-headline"><textarea className="input-field min-h-[70px]" value={data.heroSubtitle} onChange={e => set({ heroSubtitle: e.target.value })} /></Field>
        <Field label="“Already enrolled?” text" hint="Shown before the Sign in link."><input className="input-field" value={data.heroEnrolledText} onChange={e => set({ heroEnrolledText: e.target.value })} /></Field>
        <Field label="Preview card — title"><input className="input-field" value={data.previewTitle} onChange={e => set({ previewTitle: e.target.value })} /></Field>
        <StringList label="Preview card — 3 steps" value={data.previewSteps} onChange={v => set({ previewSteps: v })} />
        <Field label="Preview card — small note"><input className="input-field" value={data.previewNote} onChange={e => set({ previewNote: e.target.value })} /></Field>
      </SectionCard>

      <SectionCard icon={LayoutList} title="Exam chips strip" subtitle="The row of exam labels under the hero.">
        <Field label="Label (left of the chips)"><input className="input-field" value={data.chipsLabel} onChange={e => set({ chipsLabel: e.target.value })} /></Field>
        <StringList label="Chips" value={data.chips} onChange={v => set({ chips: v })} placeholder="e.g. GATE" />
        <Field label="Note (right side)"><textarea className="input-field min-h-[60px]" value={data.chipsNote} onChange={e => set({ chipsNote: e.target.value })} /></Field>
      </SectionCard>

      <SectionCard icon={ListChecks} title="Why a test series" subtitle="The heading, the 4 levels and the 3 benefit cards.">
        <Field label="Heading"><input className="input-field" value={data.whyTitle} onChange={e => set({ whyTitle: e.target.value })} /></Field>
        <Field label="Sub-text"><textarea className="input-field min-h-[60px]" value={data.whySubtitle} onChange={e => set({ whySubtitle: e.target.value })} /></Field>
        <div>
          <label className="label-text">Levels</label>
          <div className="space-y-3 mt-1">
            {data.levels.map((l, i) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('levels', i)}>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Tag"><input className="input-field" value={l.tag} onChange={e => updateItem('levels', i, { tag: e.target.value })} /></Field>
                  <Field label="Title"><input className="input-field" value={l.title} onChange={e => updateItem('levels', i, { title: e.target.value })} /></Field>
                </div>
                <Field label="Description"><textarea className="input-field min-h-[60px]" value={l.desc} onChange={e => updateItem('levels', i, { desc: e.target.value })} /></Field>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600"><input type="checkbox" checked={!!l.boss} onChange={e => updateItem('levels', i, { boss: e.target.checked })} /> Highlight as “Boss level” (dark card)</label>
              </ItemShell>
            ))}
            <AddButton label="Add level" onClick={() => addItem('levels', { tag: '', title: '', desc: '', boss: false })} />
          </div>
        </div>
        <div>
          <label className="label-text">Benefit cards</label>
          <div className="space-y-3 mt-1">
            {data.benefits.map((b, i) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('benefits', i)}>
                <IconSelect value={b.icon} onChange={v => updateItem('benefits', i, { icon: v })} />
                <Field label="Title"><input className="input-field" value={b.title} onChange={e => updateItem('benefits', i, { title: e.target.value })} /></Field>
                <Field label="Description"><textarea className="input-field min-h-[60px]" value={b.desc} onChange={e => updateItem('benefits', i, { desc: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add benefit" onClick={() => addItem('benefits', { icon: 'Target', title: '', desc: '' })} />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={MousePointerClick} title="Your path, in three clicks" subtitle="The heading, the step cards and the yellow banner.">
        <Field label="Heading"><input className="input-field" value={data.stepsTitle} onChange={e => set({ stepsTitle: e.target.value })} /></Field>
        <Field label="Sub-text"><textarea className="input-field min-h-[60px]" value={data.stepsSubtitle} onChange={e => set({ stepsSubtitle: e.target.value })} /></Field>
        <div>
          <label className="label-text">Steps</label>
          <div className="space-y-3 mt-1">
            {data.steps.map((s, i) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('steps', i)}>
                <div className="grid sm:grid-cols-[90px_1fr] gap-3">
                  <Field label="Number"><input className="input-field" value={s.n} onChange={e => updateItem('steps', i, { n: e.target.value })} /></Field>
                  <Field label="Title"><input className="input-field" value={s.title} onChange={e => updateItem('steps', i, { title: e.target.value })} /></Field>
                </div>
                <Field label="Description"><textarea className="input-field min-h-[60px]" value={s.desc} onChange={e => updateItem('steps', i, { desc: e.target.value })} /></Field>
              </ItemShell>
            ))}
            <AddButton label="Add step" onClick={() => addItem('steps', { n: '', title: '', desc: '' })} />
          </div>
        </div>
        <Field label="Yellow banner text"><textarea className="input-field min-h-[60px]" value={data.bannerText} onChange={e => set({ bannerText: e.target.value })} /></Field>
        <Field label="Yellow banner button label"><input className="input-field" value={data.bannerCta} onChange={e => set({ bannerCta: e.target.value })} /></Field>
      </SectionCard>

      <SectionCard icon={Compass} title="See the portal (tour)" subtitle="The walkthrough placeholder and the tour accordion.">
        <Field label="Heading"><input className="input-field" value={data.portalTitle} onChange={e => set({ portalTitle: e.target.value })} /></Field>
        <Field label="Sub-text"><textarea className="input-field min-h-[60px]" value={data.portalSubtitle} onChange={e => set({ portalSubtitle: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Walkthrough — small label"><input className="input-field" value={data.walkthroughLabel} onChange={e => set({ walkthroughLabel: e.target.value })} /></Field>
          <Field label="Walkthrough — title"><input className="input-field" value={data.walkthroughTitle} onChange={e => set({ walkthroughTitle: e.target.value })} /></Field>
        </div>
        <Field label="Walkthrough — note (under the play icon)"><input className="input-field" value={data.walkthroughNote} onChange={e => set({ walkthroughNote: e.target.value })} /></Field>
        <StringList label="Tour rows (accordion titles)" value={data.tour} onChange={v => set({ tour: v })} />
        <Field label="Tour row — expanded text" hint="Shown when any tour row is opened."><textarea className="input-field min-h-[60px]" value={data.tourStepNote} onChange={e => set({ tourStepNote: e.target.value })} /></Field>
      </SectionCard>

      <SectionCard icon={Flag} title="Inside the portal" subtitle="The heading and the 6 feature cards.">
        <Field label="Heading"><input className="input-field" value={data.insideTitle} onChange={e => set({ insideTitle: e.target.value })} /></Field>
        <Field label="Sub-text"><textarea className="input-field min-h-[60px]" value={data.insideSubtitle} onChange={e => set({ insideSubtitle: e.target.value })} /></Field>
        <div className="space-y-3">
          {data.inside.map((f, i) => (
            <ItemShell key={i} index={i} onRemove={() => removeItem('inside', i)}>
              <IconSelect value={f.icon} onChange={v => updateItem('inside', i, { icon: v })} />
              <Field label="Title"><input className="input-field" value={f.title} onChange={e => updateItem('inside', i, { title: e.target.value })} /></Field>
              <Field label="Description"><textarea className="input-field min-h-[60px]" value={f.desc} onChange={e => updateItem('inside', i, { desc: e.target.value })} /></Field>
            </ItemShell>
          ))}
          <AddButton label="Add feature" onClick={() => addItem('inside', { icon: 'Target', title: '', desc: '' })} />
        </div>
      </SectionCard>

      <SectionCard icon={User} title="Founder block" subtitle="Gaurav Babu Sir photo, quote and stats.">
        <Field label="Photo URL" hint="e.g. /gaurav-sir.webp"><input className="input-field" value={data.founderImage} onChange={e => set({ founderImage: e.target.value })} /></Field>
        <Field label="Kicker (small gold label)"><input className="input-field" value={data.founderKicker} onChange={e => set({ founderKicker: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Heading — first part"><input className="input-field" value={data.founderTitlePre} onChange={e => set({ founderTitlePre: e.target.value })} /></Field>
          <Field label="Heading — name (gold)"><input className="input-field" value={data.founderTitleHighlight} onChange={e => set({ founderTitleHighlight: e.target.value })} /></Field>
        </div>
        <Field label="Quote"><textarea className="input-field min-h-[60px]" value={data.founderQuote} onChange={e => set({ founderQuote: e.target.value })} /></Field>
        <div>
          <label className="label-text">Stats (3)</label>
          <div className="space-y-3 mt-1">
            {data.founderStats.map((s, i) => (
              <ItemShell key={i} index={i} onRemove={() => removeItem('founderStats', i)}>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Value (e.g. 14+)"><input className="input-field" value={s.v} onChange={e => updateItem('founderStats', i, { v: e.target.value })} /></Field>
                  <Field label="Label (e.g. Years Teaching)"><input className="input-field" value={s.l} onChange={e => updateItem('founderStats', i, { l: e.target.value })} /></Field>
                </div>
              </ItemShell>
            ))}
            <AddButton label="Add stat" onClick={() => addItem('founderStats', { v: '', l: '' })} />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={HelpCircle} title="FAQ" subtitle="The “Before you click” questions.">
        <Field label="Heading"><input className="input-field" value={data.faqTitle} onChange={e => set({ faqTitle: e.target.value })} /></Field>
        <div className="space-y-3">
          {data.faqs.map((f, i) => (
            <ItemShell key={i} index={i} onRemove={() => removeItem('faqs', i)}>
              <Field label="Question"><input className="input-field" value={f.q} onChange={e => updateItem('faqs', i, { q: e.target.value })} /></Field>
              <Field label="Answer"><textarea className="input-field min-h-[70px]" value={f.a} onChange={e => updateItem('faqs', i, { a: e.target.value })} /></Field>
            </ItemShell>
          ))}
          <AddButton label="Add FAQ" onClick={() => addItem('faqs', { q: '', a: '' })} />
        </div>
      </SectionCard>

      <SectionCard icon={Sparkles} title="Final call-to-action + disclaimer" subtitle="The last green box and the fine print.">
        <Field label="Heading"><input className="input-field" value={data.ctaTitle} onChange={e => set({ ctaTitle: e.target.value })} /></Field>
        <Field label="Sub-text"><textarea className="input-field min-h-[60px]" value={data.ctaSubtitle} onChange={e => set({ ctaSubtitle: e.target.value })} /></Field>
        <Field label="Disclaimer (fine print)"><textarea className="input-field min-h-[70px]" value={data.disclaimer} onChange={e => set({ disclaimer: e.target.value })} /></Field>
      </SectionCard>

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={isSaving} className="btn-primary disabled:opacity-50"><Save className="w-4 h-4" /> {isSaving ? 'Saving…' : 'Save'}</button>
      </div>
    </div>
  );
}
