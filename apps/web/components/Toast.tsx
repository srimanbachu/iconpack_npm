'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { UiIcon } from './UiIcon';
import styles from './Toast.module.css';

type Tone = 'success' | 'error';
interface ToastState {
  id: number;
  message: string;
  tone: Tone;
}

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

/** Show a short confirmation, e.g. `toast('Copied JSX')`. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((message: string, tone: Tone = 'success') => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone });
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), 1800);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* The live region stays mounted so screen readers announce updates. */}
      <div className={styles.region} role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className={styles.toast} data-visible={visible} data-tone={toast.tone}>
            <UiIcon name={toast.tone === 'success' ? 'Check' : 'TriangleExclamationPoint'} size={16} />
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
