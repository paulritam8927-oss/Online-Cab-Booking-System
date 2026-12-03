import { CheckCircle2, Clock, Car, Flag, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Pending', label: 'Requested', icon: Clock },
  { key: 'Accepted', label: 'Driver Assigned', icon: CheckCircle2 },
  { key: 'Started', label: 'In Progress', icon: Car },
  { key: 'Completed', label: 'Completed', icon: Flag },
];

const RideStepper = ({ status }) => {
  if (status === 'Cancelled' || status === 'Declined') {
    return (
      <div
        className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm font-medium ${
          status === 'Declined'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-slate-100 border-slate-200 text-slate-700'
        }`}
      >
        <XCircle className="w-5 h-5 shrink-0" />
        <span>
          {status === 'Declined'
            ? 'All available drivers declined this request. Please try booking another ride.'
            : 'This ride was cancelled before a driver accepted.'}
        </span>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid grid-cols-4 gap-2 py-2">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isDone = index <= currentIdx;
        const isCurrent = index === currentIdx;
        return (
          <div key={step.key} className="flex flex-col items-center text-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${
                isCurrent
                  ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-sm'
                  : isDone
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span
              className={`mt-1.5 text-[11px] sm:text-xs font-medium ${
                isDone ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default RideStepper;
