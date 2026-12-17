/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Tiny global toast bus. Works from anywhere (including non-React service
// files) so every save can show a small side notification.

export type ToastType = 'success' | 'error';
export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

type Listener = (t: ToastItem) => void;
const listeners = new Set<Listener>();
let counter = 0;

export function onToast(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function toast(message: string, type: ToastType = 'success'): void {
  const item: ToastItem = { id: ++counter, message, type };
  listeners.forEach((l) => l(item));
}
