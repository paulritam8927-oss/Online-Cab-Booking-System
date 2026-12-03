const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-100 text-sky-800 border-sky-200',
  Declined: 'bg-rose-100 text-rose-800 border-rose-200',
  Started: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-slate-200 text-slate-700 border-slate-300',
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Pending'
            ? 'bg-amber-500 animate-pulse'
            : status === 'Accepted'
            ? 'bg-sky-500'
            : status === 'Started'
            ? 'bg-indigo-500 animate-pulse'
            : status === 'Completed'
            ? 'bg-emerald-500'
            : status === 'Declined'
            ? 'bg-rose-500'
            : 'bg-slate-500'
        }`}
      />
      {status}
    </span>
  );
};

export default StatusBadge;
