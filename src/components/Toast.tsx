import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle, AlertTriangle, Info, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type ToastType = 'success' | 'info' | 'error' | 'warning';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: ToastType;
  duration: number;
}

interface ToastContextType {
  toast: (title: string, message: string, type?: ToastType, duration?: number) => void;
  success: (title: string, message: string, duration?: number) => void;
  info: (title: string, message: string, duration?: number) => void;
  error: (title: string, message: string, duration?: number) => void;
  warning: (title: string, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastItemProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast, onClose]);

  // Styling based on toast category type
  const getStyle = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-white/95 border-emerald-500 text-slate-900',
          accentColor: 'bg-emerald-500',
          textAccent: 'text-emerald-500',
          icon: <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />,
          progressBg: 'bg-emerald-500'
        };
      case 'error':
        return {
          bg: 'bg-white/95 border-rose-500 text-slate-900',
          accentColor: 'bg-rose-500',
          textAccent: 'text-rose-500',
          icon: <AlertCircle className="h-5 w-5 text-rose-500 shrink-0" />,
          progressBg: 'bg-rose-500'
        };
      case 'warning':
        return {
          bg: 'bg-white/95 border-amber-500 text-slate-800',
          accentColor: 'bg-amber-500',
          textAccent: 'text-amber-500',
          icon: <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />,
          progressBg: 'bg-amber-500'
        };
      case 'info':
      default:
        return {
          bg: 'bg-white/95 border-sky-500 text-slate-900',
          accentColor: 'bg-sky-500',
          textAccent: 'text-sky-500',
          icon: <Info className="h-5 w-5 text-sky-500 shrink-0" />,
          progressBg: 'bg-sky-500'
        };
    }
  };

  const style = getStyle();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 25, scale: 0.9, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.92, filter: 'blur(4px)', transition: { duration: 0.18 } }}
      className={`relative w-80 md:w-96 rounded-2xl border bg-white/90 shadow-lg backdrop-blur-md p-4 flex gap-3 overflow-hidden select-none ${style.bg}`}
      id={`toast-${toast.id}`}
    >
      {/* Visual left colored vertical indicator bar */}
      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${style.accentColor}`} />

      {/* Leading Icon wrapper */}
      <div className="flex-shrink-0 mt-0.5">
        {style.icon}
      </div>

      {/* Description Content */}
      <div className="flex-1 pr-4 space-y-0.5">
        <h4 className="font-bold text-sm tracking-tight text-slate-900 leading-tight">
          {toast.title}
        </h4>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          {toast.message}
        </p>
      </div>

      {/* Action dismissal close button */}
      <button
        onClick={() => onClose(toast.id)}
        className="text-slate-400 hover:text-slate-600 rounded-lg p-0.5 transition-colors absolute top-3 right-3 cursor-pointer"
        aria-label="Dismiss feedback notification"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Progressive Countdown horizontal remaining bar */}
      <div className="absolute bottom-0 left-1.5 right-0 h-1 bg-slate-100 overflow-hidden">
        <motion.div
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: toast.duration / 1000, ease: 'linear' }}
          className={`h-full ${style.progressBg}`}
        />
      </div>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, message: string, type: ToastType = 'info', duration: number = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      setToasts((prev) => [...prev, { id, title, message, type, duration }]);
    },
    []
  );

  const success = useCallback((title: string, message: string, duration?: number) => {
    toast(title, message, 'success', duration);
  }, [toast]);

  const info = useCallback((title: string, message: string, duration?: number) => {
    toast(title, message, 'info', duration);
  }, [toast]);

  const error = useCallback((title: string, message: string, duration?: number) => {
    toast(title, message, 'error', duration);
  }, [toast]);

  const warning = useCallback((title: string, message: string, duration?: number) => {
    toast(title, message, 'warning', duration);
  }, [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, info, error, warning, removeToast }}>
      {children}
      {/* Toast floating container wrapper */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none" id="global-toast-container">
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <div key={item.id} className="pointer-events-auto">
              <ToastItem toast={item} onClose={removeToast} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
