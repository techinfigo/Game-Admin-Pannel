/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { onToast, type ToastItem } from '../lib/toast';

const LIFETIME = 3200;

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    return onToast((t) => {
      setItems((prev) => [...prev, t]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== t.id));
      }, LIFETIME);
    });
  }, []);

  const dismiss = (id: number) => setItems((prev) => prev.filter((x) => x.id !== id));

  return (
    <div className="fixed top-5 right-5 z-[1000] flex flex-col gap-2 pointer-events-none">
      {items.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 pl-3.5 pr-2.5 py-3 rounded-xl shadow-lg text-sm font-bold text-white max-w-xs transition-all ${
            t.type === 'error' ? 'bg-red-500' : 'bg-game-teal'
          }`}
          style={{ animation: 'gaToastIn .22s ease-out' }}
        >
          {t.type === 'error' ? <AlertCircle size={18} className="shrink-0" /> : <CheckCircle2 size={18} className="shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="shrink-0 text-white/70 hover:text-white p-0.5"><X size={15} /></button>
        </div>
      ))}
      <style>{`@keyframes gaToastIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}`}</style>
    </div>
  );
}
