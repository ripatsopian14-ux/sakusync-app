import { useSakuSync } from '../context/SakuSyncContext';
import { formatIDR, formatShortIDR } from '../utils/format';
import type { CashflowPoint, HorizonPeriod } from '../types/finance';

function buildSmoothPath(pts: { x: number; y: number }[]) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function StatistikView() {
  const { state, book, setHorizon, setSelectedPointIndex } = useSakuSync();

  const getActiveSeries = (): CashflowPoint[] => {
    if (state.horizon === '1B') return book.weeklySeries;
    if (state.horizon === '3B') return book.yearlySeries.slice(-3);
    if (state.horizon === '6B') return book.yearlySeries.slice(-6);
    return book.yearlySeries;
  };

  const series = getActiveSeries();
  const totalIn = series.reduce((sum, p) => sum + p.in, 0);
  const totalOut = series.reduce((sum, p) => sum + p.out, 0);
  const netSaved = totalIn - totalOut;
  const saveRate = totalIn > 0 ? Math.round((netSaved / totalIn) * 100) : 0;

  const activeIdx =
    state.selectedPointIndex !== null && state.selectedPointIndex < series.length
      ? state.selectedPointIndex
      : series.length - 1;
  const activePt = series[activeIdx];

  // SVG Geometry
  const W = 520;
  const H = 200;
  const padL = 44;
  const padR = 14;
  const padT = 20;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(...series.map((p) => Math.max(p.in, p.out)), 1000000) * 1.15;

  const xAt = (i: number) => (series.length === 1 ? padL + plotW / 2 : padL + (i / (series.length - 1)) * plotW);
  const yAt = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const inPts = series.map((p, i) => ({ x: xAt(i), y: yAt(p.in) }));
  const outPts = series.map((p, i) => ({ x: xAt(i), y: yAt(p.out) }));

  const inPath = buildSmoothPath(inPts);
  const outPath = buildSmoothPath(outPts);
  const inArea = `${inPath} L ${inPts[inPts.length - 1].x.toFixed(1)} ${padT + plotH} L ${inPts[0].x.toFixed(1)} ${padT + plotH} Z`;
  const outArea = `${outPath} L ${outPts[outPts.length - 1].x.toFixed(1)} ${padT + plotH} L ${outPts[0].x.toFixed(1)} ${padT + plotH} Z`;

  const score = Math.min(98, Math.max(45, 58 + Math.round(saveRate * 0.45)));
  const r = 30;
  const c = 2 * Math.PI * r;
  const dashOffset = c - (score / 100) * c;

  const sortedBudgets = [...book.budgets].sort((a, b) => b.spent - a.spent).slice(0, 4);
  const maxSpent = Math.max(...sortedBudgets.map((b) => b.spent), 1);

  return (
    <div className="view-fade space-y-4 lg:space-y-5">
      {/* Header + Horizon Switcher */}
      <div className="flex items-center justify-between px-1 flex-wrap gap-3">
        <div>
          <h2 className="font-display text-[20px] lg:text-[22px] font-bold">Analitik Arus Kas</h2>
          <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            Laporan visual pemasukan &amp; pengeluaran • {book.label}
          </p>
        </div>

        <div
          className="inline-flex items-center gap-0.5 p-1 rounded-full backdrop-blur-md border"
          style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)' }}
        >
          {(['1B', '3B', '6B', '1T'] as HorizonPeriod[]).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHorizon(h)}
              className="px-3 py-1 rounded-full text-[11px] font-bold border-0 cursor-pointer transition"
              style={{
                background: state.horizon === h ? 'var(--accent)' : 'transparent',
                color: state.horizon === h ? '#FFFFFF' : 'var(--text-muted)',
              }}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      {/* BENTO GRID: Cashflow Chart (8 cols) + Health Score & KPIs (4 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* DUAL SPLINE CHART */}
        <div className="md:col-span-8 liquid-card p-4 lg:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {activePt.full}
              </div>
              <div className="flex items-center gap-4 mt-1">
                <div>
                  <span className="text-[10px] block" style={{ color: 'var(--text-muted)' }}>Masuk</span>
                  <span className="num text-[15px] font-bold" style={{ color: 'var(--mint)' }}>
                    +{formatShortIDR(activePt.in, state.privacy)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] block" style={{ color: 'var(--text-muted)' }}>Keluar</span>
                  <span className="num text-[15px] font-bold" style={{ color: 'var(--accent-specular)' }}>
                    -{formatShortIDR(activePt.out, state.privacy)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: 'var(--mint)' }} />
                Pemasukan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent-specular)' }} />
                Pengeluaran
              </span>
            </div>
          </div>

          <div className="relative w-full select-none">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="inGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E075" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#00E075" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="outGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8538FD" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#8538FD" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((f, idx) => {
                const y = padT + plotH * (1 - f);
                const valLabel = Math.round((maxVal * f) / 1000000);
                return (
                  <g key={idx}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--chart-grid)" strokeDasharray="3 4" />
                    <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9.5" fill="var(--text-muted)" className="num">
                      {valLabel}jt
                    </text>
                  </g>
                );
              })}

              <path d={inArea} fill="url(#inGrad)" />
              <path d={outArea} fill="url(#outGrad)" />
              <path d={inPath} fill="none" stroke="var(--mint)" strokeWidth="2.2" strokeLinecap="round" />
              <path d={outPath} fill="none" stroke="var(--accent-specular)" strokeWidth="2.5" strokeLinecap="round" />

              {/* Active vertical scrub line */}
              <line
                x1={xAt(activeIdx)}
                y1={padT}
                x2={xAt(activeIdx)}
                y2={padT + plotH}
                stroke="var(--border-strong)"
                strokeDasharray="2 3"
              />

              {/* Interactive points */}
              {series.map((p, i) => (
                <g key={p.label} onClick={() => setSelectedPointIndex(i)} className="cursor-pointer">
                  <rect x={xAt(i) - 16} y={padT} width="32" height={plotH + 22} fill="transparent" />
                  <circle
                    cx={inPts[i].x}
                    cy={inPts[i].y}
                    r={i === activeIdx ? 4.5 : 2.5}
                    fill="var(--mint)"
                    stroke="var(--bg-canvas)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={outPts[i].x}
                    cy={outPts[i].y}
                    r={i === activeIdx ? 4.8 : 2.5}
                    fill="var(--accent-specular)"
                    stroke="var(--bg-canvas)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={xAt(i)}
                    y={H - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={i === activeIdx ? '700' : '500'}
                    fill={i === activeIdx ? 'var(--text-primary)' : 'var(--text-muted)'}
                  >
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* HEALTH SCORE & PERIOD KPI */}
        <div className="md:col-span-4 flex flex-col gap-4 justify-between">
          {/* Health Score */}
          <div className="liquid-card p-5 flex items-center gap-4 flex-1">
            <div className="relative w-[76px] h-[76px] flex items-center justify-center shrink-0">
              <svg className="w-[76px] h-[76px] -rotate-90" viewBox="0 0 76 76">
                <circle cx="38" cy="38" r={r} stroke="var(--glass-pill)" strokeWidth="6.5" fill="none" />
                <circle
                  cx="38"
                  cy="38"
                  r={r}
                  stroke="url(#scoreGrad)"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={c.toFixed(1)}
                  strokeDashoffset={dashOffset.toFixed(1)}
                  fill="none"
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#C490FF" />
                    <stop offset="100%" stopColor="#00E075" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center num text-[20px] font-bold">
                {score}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-specular)' }}>
                SakuSync Health Score
              </div>
              <div className="font-display text-[16px] font-bold mt-0.5">
                {score >= 80 ? 'Sangat Sehat' : 'Cukup Baik'}
              </div>
              <p className="text-[11px] mt-1 leading-snug" style={{ color: 'var(--text-muted)' }}>
                Rasio tabungan bersih {saveRate}% dari total pemasukan periode ini.
              </p>
            </div>
          </div>

          {/* 3-Card Period KPI */}
          <div className="grid grid-cols-3 md:grid-cols-1 gap-2.5">
            <div className="liquid-card p-3.5 flex md:items-center md:justify-between flex-col md:flex-row">
              <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>Total Masuk</span>
              <span className="num text-[13px] lg:text-[14px] font-bold mt-0.5 md:mt-0" style={{ color: 'var(--mint)' }}>
                {formatShortIDR(totalIn, state.privacy)}
              </span>
            </div>
            <div className="liquid-card p-3.5 flex md:items-center md:justify-between flex-col md:flex-row">
              <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>Total Keluar</span>
              <span className="num text-[13px] lg:text-[14px] font-bold mt-0.5 md:mt-0" style={{ color: 'var(--coral)' }}>
                {formatShortIDR(totalOut, state.privacy)}
              </span>
            </div>
            <div className="liquid-card p-3.5 flex md:items-center md:justify-between flex-col md:flex-row">
              <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>Surplus Bersih</span>
              <span className="num text-[13px] lg:text-[14px] font-bold mt-0.5 md:mt-0" style={{ color: 'var(--accent-specular)' }}>
                {formatShortIDR(netSaved, state.privacy)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TOP CATEGORIES HATCHED BARS */}
      <div className="liquid-card p-5">
        <h3 className="font-display text-[15px] font-bold mb-4">Pengeluaran Terbesar per Kategori</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedBudgets.map((b) => {
            const pct = Math.round((b.spent / maxSpent) * 100);
            return (
              <div key={b.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{b.name}</span>
                  <span className="num font-bold">{formatIDR(b.spent, state.privacy)}</span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'var(--glass-pill)' }}>
                  <div className="h-full rounded-full bar-hatched transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
