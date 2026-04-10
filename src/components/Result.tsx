import type { AnswerRecord } from "../App";

type Props = {
  name: string;
  score: number;
  answers: AnswerRecord[];
  onRestart: () => void;
};

function funMessage(score: number) {
  if (score >= 6) return "you cooked 🔥";
  if (score >= 3) return "focus kinda mid 💀";
  return "bro touch some grass 😭";
}

function formatMs(ms: number) {
  if (!Number.isFinite(ms)) return "—";
  return `${Math.round(ms)} ms`;
}

export default function Result({ name, score, answers, onRestart }: Props) {
  const totalScored = answers.filter((a) => a.scorable).length || 7;
  const avgMs =
    answers.length === 0
      ? 0
      : answers.reduce((sum, a) => sum + a.timeMs, 0) / answers.length;

  const mistakes = answers.filter((a) => a.scorable && !a.correct);

  const summaryLines = [
    "Attention Span Quiz",
    `User: ${name}`,
    `Score: ${score}/${totalScored}`,
    `Avg time (per question): ${formatMs(avgMs)}`,
    `Mistakes (scored): ${mistakes.length}`,
    ...mistakes.map(
      (m) => `- ${m.title}: expected "${m.expected}", got "${m.got}" (${formatMs(m.timeMs)})`,
    ),
    funMessage(score),
  ];

  const summary = summaryLines.join("\n");

  return (
    <div className="mt-6">
      <h2 className="text-2xl font-extrabold">Result</h2>
      <p className="mt-2 text-sm text-zinc-300">
        <span className="font-semibold text-zinc-100">{name}</span>, here’s how
        your attention held up.
      </p>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-sm text-zinc-300">Score</div>
          <div className="text-3xl font-extrabold">
            {score}
            <span className="text-sm font-semibold text-zinc-400">
              /{totalScored}
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 text-sm">
          <span className="text-zinc-400">Avg response time</span>
          <span className="font-semibold tabular-nums">{formatMs(avgMs)}</span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="text-sm text-zinc-300">Verdict</div>
        <div className="mt-1 text-xl font-extrabold">{funMessage(score)}</div>
      </div>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="text-sm font-semibold text-zinc-200">
          Mistakes (scored)
        </div>
        {mistakes.length === 0 ? (
          <div className="mt-2 text-sm text-emerald-300">
            Clean run. No scored mistakes.
          </div>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-zinc-200">
            {mistakes.map((m) => (
              <li key={`${m.questionId}-${m.questionIndex}`} className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="font-semibold">{m.title}</div>
                <div className="mt-1 text-xs text-zinc-400">
                  Expected: <span className="font-mono">{m.expected}</span> • Got:{" "}
                  <span className="font-mono">{m.got}</span> • Time:{" "}
                  <span className="font-mono">{formatMs(m.timeMs)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="w-full rounded-lg border border-zinc-700 bg-transparent px-4 py-2 font-semibold text-zinc-100"
        >
          Restart
        </button>
      </div>

      <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300">
        {summary}
      </pre>
    </div>
  );
}
