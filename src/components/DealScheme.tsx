import type { Scheme, SchemeActor } from "@/data/schemes";

const W = 880;
const NODE_W = 190;
const NODE_H = 48;
const MARGIN = NODE_W / 2 + 15;
const TOP = NODE_H + 24; // y of the first arrow row center offset
const ROW = 56;

const toneClass: Record<NonNullable<SchemeActor["tone"]>, string> = {
  bank: "fill-accent stroke-accent",
  client: "fill-accent-soft stroke-accent",
  partner: "fill-ok-soft stroke-ok",
};

/** Sequence-style scheme: one column per actor, one row per flow, so arrows never overlap. */
export function DealScheme({ scheme }: { scheme: Scheme }) {
  const n = scheme.actors.length;
  const step = n > 1 ? (W - 2 * MARGIN) / (n - 1) : 0;
  const colX = new Map(scheme.actors.map((a, i) => [a.id, MARGIN + i * step]));
  const H = TOP + scheme.flows.length * ROW + 16;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="min-w-[620px] w-full" role="img" aria-label={`Схема сделки: ${scheme.actors.map((a) => a.label).join(", ")}. Шаги описаны в списке ниже.`}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" className="fill-ink-soft" />
          </marker>
          <marker id="arrow-err" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" className="fill-err" />
          </marker>
        </defs>

        {/* Lifelines */}
        {scheme.actors.map((a) => (
          <line
            key={a.id}
            x1={colX.get(a.id)}
            y1={NODE_H}
            x2={colX.get(a.id)}
            y2={H - 6}
            className="stroke-line"
            strokeWidth={2}
            strokeDasharray="5 5"
          />
        ))}

        {/* Flows: one row each, label sits above the arrow */}
        {scheme.flows.map((f, i) => {
          const x1 = colX.get(f.from);
          const x2 = colX.get(f.to);
          if (x1 === undefined || x2 === undefined) return null;
          const y = TOP + i * ROW + ROW / 2 - 6;
          const dir = x2 > x1 ? 1 : -1;
          const mx = (x1 + x2) / 2;
          const text = `${f.n}. ${f.label}`;
          const tw = text.length * 7.6 + 20;
          return (
            <g key={i}>
              <line
                x1={x1 + dir * 4}
                y1={y}
                x2={x2 - dir * 4}
                y2={y}
                className={f.dashed ? "stroke-err" : "stroke-ink-soft"}
                strokeWidth={1.8}
                strokeDasharray={f.dashed ? "6 5" : undefined}
                markerEnd={f.dashed ? "url(#arrow-err)" : "url(#arrow)"}
              />
              <rect x={mx - tw / 2} y={y - 31} width={tw} height={24} rx={12} className="fill-card stroke-line" />
              <text x={mx} y={y - 14.5} textAnchor="middle" fontSize={13} className={f.dashed ? "fill-err" : "fill-ink"}>
                {text}
              </text>
            </g>
          );
        })}

        {/* Actors */}
        {scheme.actors.map((a) => (
          <g key={a.id}>
            <rect
              x={(colX.get(a.id) ?? 0) - NODE_W / 2}
              y={0}
              width={NODE_W}
              height={NODE_H}
              rx={12}
              className={toneClass[a.tone ?? "client"]}
              strokeWidth={1.5}
            />
            <text
              x={colX.get(a.id)}
              y={NODE_H / 2 + 5}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              className={a.tone === "bank" ? "fill-on-accent" : "fill-ink"}
            >
              {a.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
