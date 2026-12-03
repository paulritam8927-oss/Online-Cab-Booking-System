import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const STYLES = {
  success: {
    container: 'bg-emerald-950/95 border-emerald-500/40 text-emerald-50',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  error: {
    container: 'bg-rose-950/95 border-rose-500/40 text-rose-50',
    icon: AlertCircle,
    iconColor: 'text-rose-400',
  },
  warning: {
    container: 'bg-amber-950/95 border-amber-500/40 text-amber-50',
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
  },
  info: {
    container: 'bg-slate-900/95 border-sky-500/40 text-slate-50',
    icon: Info,
    iconColor: 'text-sky-400',
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-3.5 rounded-xl border shadow-lg backdrop-blur transition-all ${cfg.container}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
