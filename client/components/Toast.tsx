'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

let toastId = 0;
const listeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

const updateListeners = () => {
  listeners.forEach(listener => listener([...toasts]));
};

export const toast = {
  success: (message: string) => {
    const id = String(++toastId);
    toasts = [...toasts, { id, type: 'success', message }];
    updateListeners();
    setTimeout(() => {
      toasts = toasts.filter(t => t.id !== id);
      updateListeners();
    }, 4000);
  },
  error: (message: string) => {
    const id = String(++toastId);
    toasts = [...toasts, { id, type: 'error', message }];
    updateListeners();
    setTimeout(() => {
      toasts = toasts.filter(t => t.id !== id);
      updateListeners();
    }, 5000);
  },
  info: (message: string) => {
    const id = String(++toastId);
    toasts = [...toasts, { id, type: 'info', message }];
    updateListeners();
    setTimeout(() => {
      toasts = toasts.filter(t => t.id !== id);
      updateListeners();
    }, 4000);
  }
};

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [currentToasts, setCurrentToasts] = useState<Toast[]>([]);

  useEffect(() => {
    listeners.push(setCurrentToasts);
    return () => {
      const index = listeners.indexOf(setCurrentToasts);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  const removeToast = (id: string) => {
    toasts = toasts.filter(t => t.id !== id);
    updateListeners();
  };

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <XCircle className="h-5 w-5 text-red-500" />,
    info: <AlertCircle className="h-5 w-5 text-blue-500" />
  };

  const styles = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200'
  };

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {currentToasts.map(t => (
          <div
            key={t.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${styles[t.type]} animate-in slide-in-from-right`}
          >
            {icons[t.type]}
            <p className="text-sm font-medium text-gray-700">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              className="ml-2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
