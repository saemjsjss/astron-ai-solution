import { STAGES, stageName, stageOrder } from './lib.js';

// Ten steps; done steps dark, the current one gold. Text says the same for screen readers.
export default function StageBar({ stage, compact = false }) {
  const now = stageOrder(stage);
  return (
    <div className={compact ? 'min-w-[8rem]' : ''}>
      <div className="flex gap-0.5" role="img" aria-label={`Stage ${Math.min(now, 10)} of 10: ${stageName(stage)}`}>
        {STAGES.map((s) => (
          <span key={s.key} title={s.name}
            className={`h-1.5 flex-1 rounded-full ${s.order < now ? 'bg-ink' : s.order === now ? 'bg-gold' : 'bg-slate-200'}`} />
        ))}
      </div>
      <p className={`mt-1 ${compact ? 'text-xs' : 'text-sm'} font-medium text-slate-700`}>{stageName(stage)}</p>
    </div>
  );
}
