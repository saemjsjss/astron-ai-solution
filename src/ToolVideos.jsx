import React from 'react';
import { ArrowRight, BarChart3, Bot, Check, CreditCard, Headphones, Layers, Pause, PhoneCall, Play } from 'lucide-react';
import { TOOL_GROUPS, TOOLS, toolById } from './tools.js';
import { useDemoPlayer } from './useDemoPlayer.js';

const ICONS = { layers: Layers, bot: Bot, headphones: Headphones, card: CreditCard, bars: BarChart3 };
const TOT = 16;
const DEMO_START = 4;
const DEMO_END = 12.5;

const Scene = ({ on, children, center }) => (
  <div className={`kv-sc ${on ? 'on' : ''}`} aria-hidden={!on} style={center ? { alignItems: 'center', textAlign: 'center' } : undefined}>
    {children}
  </div>
);

const DemoBody = ({ tool, shown }) => {
  const fade = (i) => ({ opacity: i < shown ? 1 : 0.15, transition: 'opacity .4s' });
  switch (tool.kind) {
    case 'chat':
      return tool.items.map(([who, text], i) => (
        <div key={text} style={fade(i)} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${who === 'us' ? 'ml-auto bg-xe7f8ee font-semibold' : 'bg-slate-100'}`}>
          {text}
        </div>
      ));
    case 'call':
      return (
        <div className="rounded-2xl bg-ink text-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-gold">
            <PhoneCall className="w-4 h-4" /> Sample call
            <span className="ml-auto flex items-end gap-[3px] h-5" aria-hidden="true">
              {[0.5, 0.9, 0.6, 1, 0.4, 0.8].map((h, i) => (
                <span key={i} className="w-1 h-full origin-bottom rounded bg-jade transition-transform duration-300" style={{ transform: `scaleY(${(shown + i) % 2 ? h : h * 0.45})` }} />
              ))}
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {tool.items.map(([, text], i) => (
              <div key={text} style={fade(i)} className="text-xs sm:text-sm font-semibold flex gap-2">
                <Check className="w-4 h-4 shrink-0 text-jade" /> {text}
              </div>
            ))}
          </div>
        </div>
      );
    case 'fields':
      return tool.items.map(([label, value], i) => (
        <div key={label} className="grid grid-cols-[110px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)] items-center gap-2 text-xs sm:text-sm">
          <span className="font-semibold text-slate-500">{label}</span>
          <span className="min-h-9 rounded-lg px-3 py-2 ring-1 transition-colors duration-300 font-bold" style={i < shown ? { background: 'var(--color-xeef6ff)', '--tw-ring-color': 'var(--color-x93b4f5)' } : { background: 'var(--color-paper)', '--tw-ring-color': 'var(--color-xe2e8f0)' }}>
            {i < shown ? value : ' '}
          </span>
        </div>
      ));
    case 'files':
      return tool.items.map(([from, to], i) => (
        <div key={from} className="rounded-xl bg-slate-50 ring-1 ring-slate-200 px-3 py-2 sm:flex items-center gap-3 text-[11px] sm:text-sm font-mono">
          <span className={`block sm:flex-1 break-all transition-colors ${i < shown ? 'text-slate-400' : ''}`}>{from}</span>
          <ArrowRight className="hidden sm:block w-4 h-4 text-gold shrink-0" />
          <span className="block sm:flex-1 font-bold break-all" style={fade(i)}>
            {i < shown ? to : 'waiting'}
          </span>
        </div>
      ));
    case 'bars':
      return tool.items.map(([label, pct], i) => (
        <div key={label} className="text-xs sm:text-sm">
          <div className="font-semibold mb-1">{label}</div>
          <div className="h-4 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-full origin-left rounded-full transition-transform duration-700" style={{ transform: `scaleX(${i < shown ? pct / 100 : 0})`, background: tool.tint }} />
          </div>
        </div>
      ));
    default:
      return tool.items.map(([label, value], i) => (
        <div key={label} className="rounded-xl bg-slate-50 ring-1 ring-slate-200 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <span className="font-semibold">{label}</span>
          <span
            className="px-2.5 py-0.5 rounded-full font-bold text-right transition-colors duration-300"
            style={i < shown ? { background: 'var(--color-xe0f5f0)', color: 'var(--color-teal-deep)' } : { background: 'var(--color-xf1f5f9)', color: 'var(--color-x94a3b8)' }}
          >
            {i < shown ? value : '…'}
          </span>
        </div>
      ));
  }
};

const ToolVideo = ({ tool, steps, autoStart }) => {
  const { ref, playing, elapsed, setElapsed, ended, toggle } = useDemoPlayer(TOT, { autoStart });
  const scene = elapsed < DEMO_START ? 0 : elapsed < DEMO_END ? 1 : 2;
  const gap = (DEMO_END - DEMO_START - 2) / tool.items.length;
  const shown = scene === 2 ? tool.items.length : Math.max(0, Math.min(tool.items.length, Math.floor((elapsed - DEMO_START) / gap)));

  return (
    <div ref={ref} className="space-y-3 min-w-0">
      <div className="text-xs font-bold text-gold-deep px-1">Animated demo • invented data</div>
      <div className="kv-stage" style={{ minHeight: 320 }}>
        <Scene on={scene === 0} center>
          <div className="ax-display text-2xl sm:text-4xl font-semibold">{tool.name}</div>
          <div className="text-xs sm:text-sm text-slate-500 mt-2">{tool.note}</div>
          <div className="mt-5 text-xs font-bold text-slate-500">Where it works in the pipeline</div>
          <div className="mt-2 flex flex-wrap justify-center gap-1">
            {steps.map((s) => {
              const on = tool.steps.includes(s.step) && elapsed > 0.6 + s.step * 0.15;
              return (
                <span
                  key={s.step}
                  className="w-7 h-7 rounded-lg grid place-items-center text-[11px] font-bold transition-colors duration-300"
                  style={on ? { background: tool.tint, color: 'var(--color-paper)' } : { background: 'var(--color-xf1f5f9)', color: 'var(--color-x94a3b8)' }}
                >
                  {s.step}
                </span>
              );
            })}
          </div>
        </Scene>
        <Scene on={scene === 1}>
          <div className="text-sm sm:text-base font-bold mb-3">{tool.title}</div>
          <div className="space-y-2">
            <DemoBody tool={tool} shown={shown} />
          </div>
        </Scene>
        <Scene on={scene === 2} center>
          <span className="w-12 h-12 rounded-full grid place-items-center text-white" style={{ background: tool.tint }}>
            <Check className="w-6 h-6" />
          </span>
          <div className="ax-display text-xl sm:text-3xl font-semibold mt-3">{tool.result}</div>
        </Scene>
      </div>
      <div className="flex items-center gap-3 px-1">
        <button onClick={toggle} className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-ink text-white text-xs font-semibold shrink-0">
          {playing ? <Pause className="w-3.5 h-3.5 text-gold" /> : <Play className="w-3.5 h-3.5 text-gold" />}
          {playing ? 'Pause' : ended ? 'Play again' : 'Play demo'}
        </button>
        <input
          type="range"
          min="0"
          max={TOT}
          step="0.1"
          value={elapsed}
          onChange={(e) => setElapsed(Number(e.target.value))}
          aria-label="Tool demo time"
          className="flex-1 min-w-0 accent-jade"
        />
        <span className="ax-num text-xs font-semibold text-grey-600 min-w-[54px] text-right">
          {Math.floor(elapsed)}s / {TOT}s
        </span>
      </div>
    </div>
  );
};

export const ToolVideosSection = ({ steps, toolId, clicked, onPickTool, onOpenStep, onGoto }) => {
  const tool = toolById(toolId);
  return (
    <section id="features" className="py-20 lg:py-28 bg-white border-b border-line scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <h2 className="ax-display text-[34px] sm:text-[50px] leading-[1.05] font-semibold max-w-3xl">
          All {TOOLS.length} tools, working. Watch each one and see its place in the pipeline.
        </h2>

        <div id="tool-video" className="mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start scroll-mt-24">
          <ToolVideo key={`${tool.id}-${clicked}`} tool={tool} steps={steps} autoStart={clicked > 0} />
          <div className="rounded-[26px] bg-ink text-white p-6">
            <div className="text-xs font-bold text-gold">Used in these steps</div>
            <div className="mt-3 space-y-1.5 max-h-[300px] overflow-y-auto">
              {tool.steps.map((n) => (
                <button key={n} onClick={() => onOpenStep(n)} className="w-full flex items-center gap-2.5 rounded-xl bg-white/[.07] hover:bg-white/[.14] px-3 py-2 text-left text-[13px] font-semibold transition">
                  <span className="w-6 h-6 rounded-md grid place-items-center text-[11px] font-bold bg-gold text-ink shrink-0">{n}</span>
                  {steps[n - 1].shortTitle}
                </button>
              ))}
            </div>
            {tool.goto && (
              <button onClick={() => onGoto(tool.goto)} className="mt-4 w-full h-11 rounded-xl bg-gold text-ink text-sm font-bold inline-flex items-center justify-center gap-2">
                {tool.goto === 'videos' ? 'Full demo' : 'Try it'} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-6 gap-4">
          {TOOL_GROUPS.map((g, i) => {
            const Icon = ICONS[g.icon];
            return (
              <div key={g.title} className={`rounded-[26px] bg-mist ring-1 ring-line p-5 ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'} ${i === 4 ? 'md:col-span-2' : ''}`}>
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-white grid place-items-center shadow-sm">
                    <Icon className="w-5 h-5" style={{ color: g.tint }} />
                  </span>
                  <h3 className="text-lg font-bold">{g.title}</h3>
                  <span className="ml-auto text-xs font-bold text-grey-600">{g.tools.length} tools</span>
                </div>
                <div className={`mt-4 grid gap-1.5 ${i < 2 ? 'sm:grid-cols-2' : ''}`}>
                  {g.tools.map((t) => {
                    const on = t.id === tool.id;
                    return (
                      <button
                        key={t.id}
                        data-tool={t.id}
                        aria-pressed={on}
                        onClick={() => onPickTool(t.id)}
                        className={`flex gap-2.5 text-left rounded-xl p-2.5 transition ${on ? 'bg-ink text-white' : 'hover:bg-white'}`}
                      >
                        <Play className="w-4 h-4 mt-0.5 shrink-0" style={{ color: on ? 'var(--color-gold)' : g.tint }} />
                        <span>
                          <span className="block text-sm font-bold">{t.name}</span>
                          <span className={`block text-[12.5px] ${on ? 'text-slate-300' : 'text-grey-600'}`}>
                            {t.note}, step{t.steps.length > 1 ? 's' : ''} {t.steps.length === 13 ? '1 to 13' : t.steps.join(', ')}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
