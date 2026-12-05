import type { MoreAnimation } from "../../../data/moreAnim";
import type { Scene } from "../sceneKit";
import { He, INK, Num, ORANGE, PINK, PURPLE, TONES, YELLOW, YELLOW_L, at, fmt, lin, m, capMarks } from "./kit";

/** Bar charts, a bag of balls (or a die), dot arrays and lengths built of cubes. */

export function chartScene(labels: string[], values: number[], ask: "value" | "diff" | "sum" | "max" | "mean" | "range" | "median", i = 0, j = 1): Scene {
  const n = values.length;
  const max = Math.max(...values, 1);
  const step = max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : Math.ceil(max / 10 / 10) * 10;
  const top = Math.ceil(max / step) * step;
  const x0 = 46, x1 = 340, y0 = 14, yb = 116;
  const bw = Math.min(34, ((x1 - x0) / n) * 0.6);
  const X = (k: number) => x0 + ((k + 0.5) * (x1 - x0)) / n;
  const Y = (v: number) => yb - ((yb - y0) * v) / top;
  const sum = values.reduce((a, b) => a + b, 0);
  const sorted = [...values].sort((a, b) => a - b);
  const mean = sum / n;
  const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const hl = ask === "value" ? [i] : ask === "diff" ? [i, j] : ask === "max" ? [values.indexOf(Math.max(...values))] : ask === "range" ? [values.indexOf(sorted[0]), values.indexOf(sorted[n - 1])] : [];
  const captions = (() => {
    switch (ask) {
      case "value": return [`קוראים את הדיאגרמה: כל עמודה היא ${labels[i] ? "קבוצה" : ""}.`, `העמודה של ${labels[i]}: עולים עד הראש שלה, וזזים שמאלה אל הציר.`, `${labels[i]}: ${m(fmt(values[i]))}.`];
      case "diff": return [`משווים שתי עמודות: ${labels[i]} ו-${labels[j]}.`, `${labels[i]}: ${m(fmt(values[i]))}. ${labels[j]}: ${m(fmt(values[j]))}.`, `ההפרש: ${m(`${fmt(Math.max(values[i], values[j]))} − ${fmt(Math.min(values[i], values[j]))} = ${fmt(Math.abs(values[i] - values[j]))}`)}.`];
      case "sum": return [`קוראים כל עמודה.`, `${m(values.map(fmt).join(" + "))}`, `ביחד: ${m(fmt(sum))}.`];
      case "max": return [`מחפשים את העמודה הגבוהה ביותר.`, `הכי גבוהה: ${labels[hl[0]]}.`, `הערך שלה: ${m(fmt(values[hl[0]]))}.`];
      case "mean": return [`ממוצע: מחברים הכול ומחלקים במספר העמודות.`, `${m(`${values.map(fmt).join(" + ")} = ${fmt(sum)}`)}`, `${m(`${fmt(sum)} ÷ ${n} = ${fmt(mean)}`)} — הקו הכתום: כאילו כל העמודות בגובה שווה.`];
      case "range": return [`טווח: מהערך הגדול ביותר מורידים את הקטן ביותר.`, `הגדול ${m(fmt(sorted[n - 1]))}, הקטן ${m(fmt(sorted[0]))}.`, `${m(`${fmt(sorted[n - 1])} − ${fmt(sorted[0])} = ${fmt(sorted[n - 1] - sorted[0])}`)}`];
      case "median": return [`חציון: מסדרים את הערכים מהקטן לגדול.`, `${m(sorted.map(fmt).join(", "))}`, n % 2 ? `האמצעי: ${m(fmt(med))}.` : `שני האמצעיים: ${m(`(${fmt(sorted[n / 2 - 1])} + ${fmt(sorted[n / 2])}) ÷ 2 = ${fmt(med)}`)}.`];
    }
  })();
  return {
    beats: 3,
    h: 150,
    captions,
    draw: (p) => {
      const grow = at(p, 0, 0.8);
      const order = ask === "median" && p >= 1 ? values.map((_, k) => sorted.indexOf(values[k]) + values.slice(0, k).filter((v) => v === values[k]).length) : values.map((_, k) => k);
      return (
        <>
          <path d={`M ${x0} ${y0 - 4} V ${yb} H ${x1}`} stroke={INK} strokeWidth={1.6} fill="none" />
          {Array.from({ length: top / step + 1 }, (_, k) => (
            <g key={k}>
              <path d={`M ${x0} ${Y(k * step)} H ${x1}`} stroke="#eadde5" strokeWidth={0.8} />
              <Num x={x0 - 6} y={Y(k * step) + 4} size={10} anchor="end" weight={600}>{k * step}</Num>
            </g>
          ))}
          {values.map((v, k) => {
            const x = X(order[k]);
            const isHl = p >= 1 && hl.includes(k);
            return (
              <g key={k}>
                <rect x={x - bw / 2} y={Y(v * grow)} width={bw} height={yb - Y(v * grow)} rx={3} fill={isHl ? ORANGE : TONES[k % 2]} opacity={0.85} />
                <He x={x} y={yb + 15} size={11}>{labels[k]}</He>
                {isHl && <path d={`M ${x - bw / 2} ${Y(v)} H ${x0}`} stroke={ORANGE} strokeWidth={1.4} strokeDasharray="4 3" />}
                {(p >= 2 || ask === "sum" && p >= 1) && <Num x={x} y={Y(v) - 5} size={12} fill={isHl ? ORANGE : INK}>{fmt(v)}</Num>}
              </g>
            );
          })}
          {ask === "mean" && p >= 2 && <path d={`M ${x0} ${Y(mean)} H ${x1}`} stroke={ORANGE} strokeWidth={2.4} strokeDasharray="6 4" opacity={lin(p, 2, 0.5)} />}
          {ask === "median" && p >= 2 && n % 2 === 1 && <rect x={X((n - 1) / 2) - bw / 2 - 4} y={y0 - 6} width={bw + 8} height={yb - y0 + 8} rx={6} fill="none" stroke={YELLOW} strokeWidth={3} />}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ probability

export function probScene(groups: { label: string; count: number; tone: number }[], want: number[], ask: "percent" | "num" | "count", den?: number, dice?: boolean): Scene {
  const total = groups.reduce((s, g) => s + g.count, 0);
  const fav = want.reduce((s, i) => s + groups[i].count, 0);
  const balls = groups.flatMap((g, gi) => Array.from({ length: g.count }, () => gi));
  const pct = (fav / total) * 100;
  const wantNames = want.map((i) => groups[i].label).join(" או ");
  // "3/6", or "3/6 = 1/2" when the question asks for another denominator.
  const fracText = !den || den === total ? `${fav}/${total}` : `${fav}/${total} = ${(fav * den) / total}/${den}`;
  const captions = [
    dice ? `לקובייה ${m(String(total))} פאות, וכל אחת יכולה לצאת באותו סיכוי.` : `בשקית ${m(String(total))} כדורים. כל כדור יכול לצאת באותו סיכוי.`,
    `${dice ? "הפאות" : "הכדורים"} המתאימים (${wantNames}): ${m(String(fav))}.`,
    ask === "count" ? `${m(String(fav))} אפשרויות מתאימות.` : ask === "percent" ? `ההסתברות: ${m(`${fav}/${total} = ${fmt(pct)}%`)}.` : `ההסתברות: ${m(fracText)}.`,
  ];
  const cols = Math.min(10, total);
  const r = Math.min(12, 150 / cols);
  const x0 = 180 - ((cols - 1) * r * 2.3) / 2;
  return {
    beats: 3,
    h: 40 + Math.ceil(total / cols) * r * 2.4 + 30,
    captions,
    draw: (p) => (
      <>
        {balls.map((g, k) => {
          const x = x0 + (k % cols) * r * 2.3, y = 30 + Math.floor(k / cols) * r * 2.4;
          const isFav = want.includes(g);
          const dim = p >= 1 && !isFav;
          return dice ? (
            <g key={k} opacity={dim ? 0.3 : 1}>
              <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={4} fill={p >= 1 && isFav ? YELLOW_L : "#fff"} stroke={INK} strokeWidth={1.4} />
              <Num x={x} y={y + 5} size={r * 1.1}>{groups[g].label}</Num>
            </g>
          ) : (
            <circle key={k} cx={x} cy={y} r={r * 0.9} fill={TONES[groups[g].tone]} stroke={p >= 1 && isFav ? ORANGE : "#fff"} strokeWidth={p >= 1 && isFav ? 3 : 1.5} opacity={dim ? 0.3 : 1} />
          );
        })}
        {p >= 2 && <Num x={180} y={40 + Math.ceil(total / cols) * r * 2.4 + 10} size={18} fill={ORANGE}>{ask === "percent" ? `${fav}/${total} = ${fmt(pct)}%` : ask === "num" ? fracText : `${fav}`}</Num>}
      </>
    ),
  };
}

// ------------------------------------------------------------------ dot arrays

export function arrayScene(total: number, cols: number, ask: "rows" | "rem" | "divisors" | "smallest"): Scene {
  if (ask === "divisors" || ask === "smallest") {
    const divs = Array.from({ length: total }, (_, i) => i + 1).filter((d) => total % d === 0);
    const pairs = divs.filter((d) => d * d <= total).map((d) => [d, total / d] as const);
    const shownPairs = ask === "smallest" ? pairs.slice(0, 2) : pairs;
    const captions = [
      `מסדרים ${m(String(total))} נקודות במלבנים — כל מלבן הוא זוג מחלקים.`,
      ...shownPairs.map(([a, b]) => `${m(`${a} × ${b} = ${total}`)}`),
      ask === "divisors" ? `המחלקים: ${m(divs.join(", "))} — ${m(String(divs.length))} מחלקים.${divs.length === 2 ? " רק שניים: מספר ראשוני." : ""}` : `המחלק הקטן ביותר שגדול מ-${m("1")}: ${m(String(divs[1]))}.`,
    ];
    const st = (k: number) => 1 + k * 0.9;
    const end = st(shownPairs.length);
    return {
      beats: end + 1,
      h: 130,
      captions,
      captionAt: capMarks(captions, [0, ...shownPairs.map((_, k) => st(k)), end]),
      draw: (p) => {
        let k = shownPairs.findIndex((_, q) => p < st(q + 1));
        if (k === -1) k = shownPairs.length - 1;
        const [r, c] = p < 1 ? [1, total] : shownPairs[Math.max(0, k)];
        const cell = Math.min(11, 300 / c, 90 / r);
        const x0 = 180 - (c * cell) / 2;
        return (
          <>
            {Array.from({ length: total }, (_, i) => (
              <circle key={i} cx={x0 + (i % c) * cell + cell / 2} cy={12 + Math.floor(i / c) * cell + cell / 2} r={cell * 0.38} fill={TONES[Math.floor(i / c) % 2]} />
            ))}
            {p >= 1 && <Num x={180} y={122} size={16} fill={ORANGE}>{`${r} × ${c}`}</Num>}
          </>
        );
      },
    };
  }
  const rows = Math.floor(total / cols), rem = total % cols;
  const cell = Math.min(20, 300 / cols, 100 / (rows + 1));
  const x0 = 180 - (cols * cell) / 2;
  const captions = [
    `${m(String(total))} נקודות. מסדרים אותן בשורות של ${m(String(cols))}.`,
    `${m(String(rows))} שורות מלאות: ${m(`${rows} × ${cols} = ${rows * cols}`)}.`,
    rem ? `נשארו ${m(String(rem))} — פחות משורה שלמה. זו השארית.` : "לא נשאר כלום.",
    ask === "rows" ? `${m(`${total} ÷ ${cols} = ${rows}`)}${rem ? `, שארית ${m(String(rem))}` : ""}` : `השארית: ${m(String(rem))}.`,
  ];
  return {
    beats: 4,
    h: 18 + (rows + 1) * cell + 18,
    captions,
    draw: (p) => {
      const shown = Math.ceil(at(p, 0.2, 1) * total);
      return (
        <>
          {Array.from({ length: shown }, (_, i) => {
            const r = Math.floor(i / cols), isRem = r >= rows;
            return <circle key={i} cx={x0 + (i % cols) * cell + cell / 2} cy={12 + r * cell + cell / 2} r={cell * 0.38} fill={isRem && p >= 2 ? YELLOW : TONES[r % 2]} stroke={isRem && p >= 2 ? ORANGE : "none"} strokeWidth={2} />;
          })}
          {p >= 1 && Array.from({ length: rows }, (_, r) => <Num key={r} x={x0 + cols * cell + 10} y={12 + r * cell + cell / 2 + 4} size={11} anchor="start" fill={PURPLE}>{(r + 1) * cols}</Num>)}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ lengths in cubes

export function lengthsScene(q: Extract<MoreAnimation, { kind: "lengths" }>): Scene {
  const { a, b, ask, names } = q;
  const unit = q.unit ?? "cube", thing = q.thing ?? "train";
  const colors = q.colors ?? [TONES[0], TONES[1]];
  const cell = Math.min(20, 240 / Math.max(a, b));
  const x0 = 70;
  const longer = a >= b ? 0 : 1;
  const unitWord = { cube: "קוביות", clip: "מהדקים", step: "צעדים" }[unit];
  const captions =
    q.captions ??
    (ask === "a"
      ? [`מודדים ב${unitWord}.`, `סופרים: ${m(String(a))} ${unitWord}.`]
      : ask === "longer"
        ? [`מניחים את שניהם אחד מתחת לשני, מאותה התחלה.`, `${names[longer]}: ${m(String(Math.max(a, b)))} ${unitWord}.`]
        : [`מניחים אחד מתחת לשני, מאותה התחלה.`, `${names[0]}: ${m(String(a))}. ${names[1]}: ${m(String(b))}.`, `החלק שבולט: ${m(`${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`)} ${unitWord}.`]);
  const ROW = unit === "cube" ? cell + 18 : cell + 34;
  return {
    beats: captions.length,
    h: ask === "a" ? 24 + ROW : 24 + 2 * ROW,
    captions,
    draw: (p) => {
      const t = at(p, 0.2, 1);
      // The object itself, in its own colour. A cube train IS its cubes; anything else is drawn
      // as the object, with the units laid out under it as they are counted.
      const object = (n: number, y: number, color: string) => {
        const w = n * cell;
        if (thing === "pencil")
          return (
            <g>
              <rect x={x0} y={y + 3} width={w - 10} height={cell - 6} rx={2} fill={color} />
              <path d={`M ${x0 + w - 10} ${y + 3} L ${x0 + w} ${y + cell / 2} L ${x0 + w - 10} ${y + cell - 3} Z`} fill="#f3d9a6" />
              <path d={`M ${x0 + w - 3} ${y + cell / 2 - 2} L ${x0 + w} ${y + cell / 2} L ${x0 + w - 3} ${y + cell / 2 + 2} Z`} fill={INK} />
            </g>
          );
        if (thing === "ribbon") return <path d={`M ${x0} ${y + cell / 2} q ${w / 8} -6 ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />;
        return <rect x={x0} y={y + 2} width={w} height={cell - 4} rx={5} fill={color} opacity={0.85} />;
      };
      const units = (n: number, y: number, len: number) =>
        Array.from({ length: Math.ceil(n * t) }, (_, i) => {
          const extra = ask === "diff" && p >= 2 && i >= Math.min(a, b);
          const x = x0 + i * cell;
          const stroke = extra ? ORANGE : "var(--text-h)";
          if (unit === "clip") return <rect key={i} x={x + 1.5} y={y + 2} width={cell - 3} height={8} rx={4} fill={extra ? YELLOW : "#fff"} stroke={stroke} strokeWidth={1.3} />;
          if (unit === "step") return <ellipse key={i} cx={x + cell / 2} cy={y + 7} rx={cell / 2 - 2} ry={5} fill={extra ? YELLOW : "#e9e1f7"} stroke={stroke} strokeWidth={1.2} />;
          // A cube keeps its train's colour; the part that sticks out gets a thick orange outline
          // (a yellow fill would vanish on a yellow train).
          return <rect key={i} x={x + 1.5} y={y + 0.5} width={cell - 3} height={cell - 3} rx={3} fill={colors[len]} stroke={extra ? ORANGE : "#fff"} strokeWidth={extra ? 2.6 : 1} />;
        });
      const row = (n: number, y: number, k: number) => (
        <g>
          <He x={x0 - 8} y={y + cell / 2 + 5} size={12} anchor="start">{names[k]}</He>
          {unit === "cube" ? units(n, y, k) : (
            <>
              {object(n, y, colors[k])}
              {units(n, y + cell + 2, k)}
            </>
          )}
          {p >= 1 && <Num x={x0 + n * cell + 10} y={y + cell / 2 + 5} size={13} anchor="start">{n}</Num>}
        </g>
      );
      return (
        <>
          {row(a, 12, 0)}
          {ask !== "a" && row(b, 12 + ROW, 1)}
          {ask !== "a" && <path d={`M ${x0} 4 V ${12 + 2 * ROW - 4}`} stroke={INK} strokeWidth={1.4} strokeDasharray="3 3" />}
        </>
      );
    },
  };
}

export { PINK, PURPLE };
