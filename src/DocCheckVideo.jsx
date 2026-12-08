import React from 'react';
import { Check, FileText, Pause, Play, X } from 'lucide-react';
import { useDemoPlayer } from './useDemoPlayer.js';

const TOT = 32;
// Scene start times in seconds.
const STARTS = [0, 4, 8, 17, 24, 29];
export const sceneAt = (t) => STARTS.reduce((found, start, i) => (t >= start ? i : found), 0);

// The same rules the real checker below uses.
const CHECKS = [
  ['Real PDF, JPG or PNG?', 'Yes, JPG', true],
  ['Opens and not cut off?', 'Yes', true],
  ['Big enough and not too dark?', 'Yes', true],
  ['Blurry?', 'No', true],
  ['Same file sent twice?', 'No', true],
  ['Issued in the last 30 days?', 'No: 52 days old', false]
];

const COMPARE = [
  ['Same file, same answer, every time', 'Can answer differently each time'],
  ['Counts dates with a calendar', 'Can guess a date wrongly'],
  ['Shows the exact rule that failed', 'May not show why'],
  ['File stays on your computer', 'File is often uploaded to a server'],
  ['You set the limits', 'Limits can be hard to control']
];

const Scene = ({ on, children, center }) => (
  <div
    className={`kv-sc ${on ? 'on' : ''}`}
    aria-hidden={!on}
    style={center ? { alignItems: 'center', textAlign: 'center' } : undefined}
  >
    {children}
  </div>
);

export const DocCheckVideo = () => {
  const { ref, playing, elapsed, setElapsed, toggle } = useDemoPlayer(TOT, { loop: true });

  const scene = sceneAt(elapsed);
  const local = elapsed - STARTS[scene];
  const dropped = elapsed >= STARTS[1] + 1.4;
  const checked = scene > 2 ? CHECKS.length : scene === 2 ? Math.min(CHECKS.length, Math.floor(local / 1.1)) : 0;
  const compared = scene > 3 ? COMPARE.length : scene === 3 ? Math.min(COMPARE.length, Math.floor(local / 0.9) + 1) : 0;

  return (
    <div ref={ref} className="space-y-3">
      <div className="text-xs font-bold text-gold-deep px-1">Animated demo • invented student</div>
      <div className="kv-stage" style={{ minHeight: 330 }}>
        <Scene on={scene === 0} center>
          <div className="text-xs font-bold text-cobalt mb-2">Document check bot</div>
          <div className="ax-display text-2xl sm:text-4xl font-semibold">It does not guess. It checks.</div>
          <div className="text-xs sm:text-sm text-slate-500 mt-2.5 max-w-md">
            Fixed rules on every file. Your staff make the final check.
          </div>
        </Scene>

        <Scene on={scene === 1} center>
          <div className="text-xs sm:text-sm text-slate-500 mb-3 font-medium">1. Staff drop in the student’s file</div>
          <div
            className="w-full max-w-sm rounded-2xl border-2 border-dashed p-6 transition-colors duration-500"
            style={{ borderColor: dropped ? 'var(--color-jade)' : 'var(--color-xcbd5e1)', background: dropped ? 'var(--color-teal-wash)' : 'var(--color-mist-soft)' }}
          >
            <div
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white ring-1 ring-black/10 shadow-md text-sm font-bold transition-transform duration-700"
              style={{ transform: dropped ? 'none' : 'translate(40px, -46px) rotate(6deg)' }}
            >
              <FileText className="w-4 h-4 text-cobalt" /> bank_certificate.jpg
            </div>
            <div className="text-xs text-slate-500 mt-3">{dropped ? 'Read on this computer' : 'Drop file here'}</div>
          </div>
        </Scene>

        <Scene on={scene === 2}>
          <div className="text-xs sm:text-sm text-slate-500 mb-2 font-medium">2. The bot runs every rule</div>
          <div className="space-y-1">
            {CHECKS.map(([q, a, ok], i) => {
              const shown = i < checked;
              return (
                <div
                  key={q}
                  className="flex items-center gap-2.5 px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm transition-colors duration-300"
                  style={{ background: !shown ? 'var(--color-mist-soft)' : ok ? 'var(--color-teal-wash)' : 'var(--color-rose-wash)' }}
                >
                  <span
                    className="w-5 h-5 shrink-0 rounded-full grid place-items-center text-white"
                    style={{ background: !shown ? 'var(--color-xcbd5e1)' : ok ? 'var(--color-jade)' : 'var(--color-xe11d48)' }}
                  >
                    {shown && (ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />)}
                  </span>
                  <span className="flex-1 font-semibold">{q}</span>
                  <span className="font-bold text-right" style={{ color: ok ? 'var(--color-teal-deep)' : 'var(--color-xbe123c)' }}>
                    {shown ? a : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </Scene>

        <Scene on={scene === 3}>
          <div className="text-sm sm:text-lg font-bold mb-2">Why fixed rules are more reliable here</div>
          <div className="grid grid-cols-2 gap-x-2 sm:gap-x-3 gap-y-1 text-[11px] sm:text-sm">
            <div className="font-bold text-teal-deep px-2">ASTRON checker</div>
            <div className="font-bold text-slate-500 px-2">General AI chat</div>
            {COMPARE.map(([a, b], i) => (
              <React.Fragment key={a}>
                <div className="rounded-lg bg-teal-wash px-2 py-1.5 font-semibold transition-opacity duration-500" style={{ opacity: i < compared ? 1 : 0 }}>
                  ✓ {a}
                </div>
                <div className="rounded-lg bg-slate-50 px-2 py-1.5 text-slate-600 transition-opacity duration-500" style={{ opacity: i < compared ? 1 : 0 }}>
                  {b}
                </div>
              </React.Fragment>
            ))}
          </div>
        </Scene>

        <Scene on={scene === 4} center>
          <div className="text-xs sm:text-sm text-slate-500 mb-3 font-medium">3. It writes the message for the student</div>
          <div className="max-w-sm rounded-2xl bg-xe7f8ee p-4 text-left text-xs sm:text-sm">
            Hello Farhan, please fix these documents:
            <br />
            1. Bank certificate: Too old (52 days). Needs to be within 30 days.
            <br />
            Thank you.
          </div>
          <div className="mt-3 text-xs font-bold text-teal-deep">Staff copy it and send it</div>
        </Scene>

        <Scene on={scene === 5} center>
          <div className="ax-display text-2xl sm:text-4xl font-semibold">The bot checks. Your staff decide.</div>
          <div className="text-xs sm:text-sm text-slate-500 mt-2.5">Try it with your own file below.</div>
        </Scene>
      </div>

      <div className="flex items-center gap-3 px-1">
        <button
          onClick={toggle}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-ink text-white text-xs font-semibold hover:bg-ink-soft transition shrink-0"
        >
          {playing ? <Pause className="w-3.5 h-3.5 text-gold" /> : <Play className="w-3.5 h-3.5 text-gold" />}
          {playing ? 'Pause' : 'Play demo'}
        </button>
        <input
          type="range"
          min="0"
          max={TOT - 0.1}
          step="0.1"
          value={elapsed}
          onChange={(e) => setElapsed(Number(e.target.value))}
          aria-label="Demo time"
          className="flex-1 min-w-0 accent-jade"
        />
        <span className="ax-num text-xs font-semibold text-grey-600 min-w-[54px] text-right">
          {Math.floor(elapsed)}s / {TOT}s
        </span>
      </div>
    </div>
  );
};
