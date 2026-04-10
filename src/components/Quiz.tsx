import { useState, type ReactNode } from "react";
import type { AnswerRecord } from "../App";

type Props = {
  name: string;
  onFinish: (payload: { answers: AnswerRecord[]; score: number }) => void;
};

const WORDS = ["APPLE", "BRICK", "CLOUD", "MANGO", "TIGER", "PLUTO"];

function clampText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function EnergyBar({ secondsLeft }: { secondsLeft: number | null }) {
  const total = 5;
  const left = secondsLeft == null ? total : Math.max(0, Math.min(total, secondsLeft));
  const pct = (left / total) * 100;

  const color =
    left <= 1 ? "#FF4C4C" : left <= 2 ? "#FFB020" : "#39FF8F";
  const pulse = left <= 2;

  return (
    <div className="relative -mx-5 border-b border-white/5 bg-[#0E0E12]/60 backdrop-blur">
      <div className="h-[3px] w-full bg-white/10" />
      <div
        className="absolute left-0 top-0 h-[3px]"
        style={{
          width: `${pct}%`,
          background: color,
          boxShadow: `0 0 18px ${color}66`,
          transition: "width 260ms ease, background 260ms ease",
          transform: "translateZ(0)",
          opacity: pulse ? 1 : 0.95,
        }}
      />
      <div className="h-2" />
    </div>
  );
}

function HudChip({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[#2A2A38] bg-[#1A1A22]/80 px-3 py-2 text-[11px] text-[#F0F0F0]">
      <span className="text-[#7B6FFF]">{icon}</span>
      <span className="font-mono text-[#6B6B80]">{label}</span>
      <span className="font-mono tabular-nums">{value}</span>
    </div>
  );
}

function OptionTile({
  accent,
  selected,
  onClick,
  children,
}: {
  accent: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group relative w-full overflow-hidden rounded-2xl border bg-[#1A1A22]/70 px-4 py-4 text-left",
        "transition-[transform,box-shadow,border-color,background] duration-150 active:scale-[0.985]",
        selected
          ? "border-white/25 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_10px_30px_rgba(0,0,0,0.35)]"
          : "border-[#2A2A38] hover:border-white/18 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_10px_30px_rgba(0,0,0,0.28)]",
      ].join(" ")}
      style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
    >
      <div
        className="absolute left-0 top-0 h-full"
        style={{
          width: selected ? 10 : 6,
          background: selected ? accent : `${accent}55`,
          boxShadow: selected ? `0 0 18px ${accent}55` : "none",
          transition: "width 160ms ease, background 160ms ease, box-shadow 160ms ease",
        }}
      />
      <div className="pl-3 text-sm text-[#F0F0F0]">{children}</div>
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        style={{
          background: `radial-gradient(80% 120% at 0% 50%, ${accent}26 0%, rgba(0,0,0,0) 60%)`,
        }}
      />
    </button>
  );
}

function ConfirmButton({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="mt-4 w-full rounded-2xl bg-white px-4 py-3 text-sm font-extrabold tracking-wide text-[#0E0E12] shadow-[0_18px_40px_rgba(0,0,0,0.35)] transition-transform duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-40"
      style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
    >
      {children}
    </button>
  );
}

export default function Quiz({ name, onFinish }: Props) {
  const [memoryWord] = useState(
    () => WORDS[Math.floor(Math.random() * WORDS.length)],
  );
  const [code] = useState(
    () => String(Math.floor(100000 + Math.random() * 900000)),
  );

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);
  const [questionStartMs, setQuestionStartMs] = useState(() => Date.now());

  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState<string | null>(null);

  const [revealVisible, setRevealVisible] = useState(false);
  const [canContinue, setCanContinue] = useState(false);

  const [fakeTimeLeft, setFakeTimeLeft] = useState<number | null>(null);
  const [, setFakeTimerToken] = useState(-1);

  const [waitReady, setWaitReady] = useState(false);
  const [, setWaitQuestionActiveIndex] = useState<number | null>(null);

  const [feedback, setFeedback] = useState<"none" | "correct" | "wrong">("none");
  const [, setFeedbackToken] = useState(0);
  const [locked, setLocked] = useState(false);

  const totalQuestions = 15;
  const totalScored = 7;
  const scoredQuestionIndexes = [1, 6, 9, 10, 11, 13, 14];

  const enterQuestion = (index: number) => {
    setCurrentQuestion(index);
    // eslint-disable-next-line react-hooks/purity
    setQuestionStartMs(Date.now());
    setPicked(null);
    setText("");
    setNote(null);
    setRevealVisible(false);
    setCanContinue(false);
    setWaitReady(false);
    setWaitQuestionActiveIndex(null);
    setFeedback("none");
    setLocked(false);

    setFakeTimerToken(index);
    if (scoredQuestionIndexes.includes(index)) {
      setFakeTimeLeft(5);
      const tick = (left: number) => {
        window.setTimeout(() => {
          setFakeTimerToken((token) => {
            if (token !== index) return token;
            const nextLeft = left - 1;
            setFakeTimeLeft(nextLeft > 0 ? nextLeft : 0);
            if (nextLeft > 0) tick(nextLeft);
            return token;
          });
        }, 1000);
      };
      tick(5);
    } else {
      setFakeTimeLeft(null);
    }

    // Q11: wait 3 seconds before clicking.
    if (index === 10) {
      setWaitQuestionActiveIndex(10);
      window.setTimeout(() => {
        setWaitQuestionActiveIndex((prev) => {
          if (prev !== 10) return prev;
          setWaitReady(true);
          setNote("Okay. Now press CONFIRM →");
          return prev;
        });
      }, 3000);
    }
  };

  const finish = (payload: {
    questionId: string;
    title: string;
    scorable: boolean;
    correct: boolean;
    expected: string;
    got: string;
  }) => {
    if (locked) return;
    setLocked(true);

    // eslint-disable-next-line react-hooks/purity
    const timeMs = Date.now() - questionStartMs;
    const points = payload.scorable && payload.correct ? 1 : 0;

    const record: AnswerRecord = {
      questionIndex: currentQuestion,
      questionId: payload.questionId,
      title: payload.title,
      scorable: payload.scorable,
      correct: payload.correct,
      expected: payload.expected,
      got: payload.got,
      timeMs,
    };

    setFeedback(payload.correct ? "correct" : "wrong");
    setFeedbackToken((token) => {
      const nextToken = token + 1;
      window.setTimeout(() => {
        setFeedbackToken((check) => {
          if (check !== nextToken) return check;

          setAnswers((prev) => [...prev, record]);
          if (points) setScore((s) => s + 1);

          const isLast = currentQuestion + 1 >= totalQuestions;
          if (isLast) {
            const finalAnswers = [...answers, record];
            const finalScore = score + points;
            onFinish({ answers: finalAnswers, score: finalScore });
            return check;
          }

          enterQuestion(currentQuestion + 1);
          return check;
        });
      }, 260);
      return nextToken;
    });
  };

  const Screen = ({
    badge,
    prompt,
    children,
  }: {
    badge: string;
    prompt: ReactNode;
    children: ReactNode;
  }) => {
    const shake = feedback === "wrong" ? "attn-shake" : "";
    const flash =
      feedback === "wrong"
        ? "attn-flash-wrong"
        : feedback === "correct"
          ? "attn-flash-correct"
          : "";

    return (
      <div className="attn-canvas min-h-screen px-5 pb-10 pt-2 text-[#F0F0F0]">
        <div className="attn-vignette" />

        <div className="pointer-events-none absolute -left-24 top-28 h-60 w-60 rounded-full bg-[#7B6FFF]/12 blur-3xl attn-floaty" />
        <div className="pointer-events-none absolute -right-28 top-44 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl attn-floaty" />
        <div className="pointer-events-none absolute left-10 top-[68%] h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl attn-floaty" />

        <div className="pointer-events-none absolute left-7 top-20 rotate-[-2deg] font-mono text-[11px] tracking-widest text-white/10">
          SYNC_BUFFER
        </div>
        <div className="pointer-events-none absolute right-8 top-36 rotate-[1.5deg] font-mono text-[11px] tracking-widest text-white/10">
          LATENCY_OK
        </div>
        <div className="pointer-events-none absolute bottom-24 left-8 rotate-[-3deg] font-mono text-[11px] tracking-widest text-white/10">
          NOISE=TRUE
        </div>

        <div className="relative z-10 mx-auto w-full max-w-md">
          <EnergyBar secondsLeft={fakeTimeLeft} />

          <div className="mt-3 flex items-center justify-between gap-2">
            <HudChip icon="⚡" label="STREAK" value="?" />
            <HudChip icon="★" label="SCORE" value={`${score}/${totalScored}`} />
            <HudChip
              icon="▣"
              label="Q"
              value={`${currentQuestion + 1}/${totalQuestions}`}
            />
          </div>
          <div className="mt-2 text-center font-mono text-[10px] tracking-widest text-white/30">
            PLAYER {name.toUpperCase()}
          </div>

          <div
            className={[
              "mt-8 rounded-3xl border border-[#2A2A38] bg-[#1A1A22]/35 p-5 backdrop-blur",
              flash,
              shake,
            ].join(" ")}
          >
            <div className="flex justify-center">
              <div className="rounded-full border border-white/10 bg-[#7B6FFF]/14 px-3 py-1 text-[11px] font-semibold tracking-widest text-[#C9C2FF]">
                {badge}
              </div>
            </div>

            <div className="mt-4 text-center text-[22px] font-extrabold tracking-tight">
              {prompt}
            </div>

            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    );
  };

  // Q1
  if (currentQuestion === 0) {
    return (
      <Screen
        badge="LEVEL 1 · WARMUP"
        prompt={
          <>
            Find the <span className="text-[#39FF8F]">smaller</span> START button.
          </>
        }
      >
        <div className="space-y-3">
          <button
            type="button"
            className="w-full rounded-2xl bg-white px-4 py-4 text-base font-extrabold tracking-wide text-[#0E0E12] shadow-[0_18px_40px_rgba(0,0,0,0.35)] active:scale-[0.985]"
            style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            onClick={() =>
              finish({
                questionId: "warmup-small-start",
                title: "Warmup: click smaller Start",
                scorable: false,
                correct: false,
                expected: "small Start",
                got: "big Start",
              })
            }
          >
            START
          </button>
          <button
            type="button"
            className="rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm font-semibold text-[#F0F0F0] active:scale-[0.985]"
            style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            onClick={() =>
              finish({
                questionId: "warmup-small-start",
                title: "Warmup: click smaller Start",
                scorable: false,
                correct: true,
                expected: "small Start",
                got: "small Start",
              })
            }
          >
            Start
          </button>
          <p className="text-center text-xs text-[#6B6B80]">
            (Yes, this is petty.)
          </p>
        </div>
      </Screen>
    );
  }

  // Q2 scored: instruction trap
  if (currentQuestion === 1) {
    const pick = (o: "A" | "B" | "C" | "D") => {
      setPicked(o);
      finish({
        questionId: "instruction-select-c",
        title: "Instruction trap: select C",
        scorable: true,
        correct: o === "C",
        expected: "C",
        got: o,
      });
    };

    return (
      <Screen
        badge="LEVEL 2 · TRAP"
        prompt={
          <>
            Select option <span className="text-[#39FF8F]">C</span>. Ignore the rest.
          </>
        }
      >
        <div className="space-y-3">
          <OptionTile
            accent="#7B6FFF"
            selected={picked === "A"}
            onClick={() => pick("A")}
          >
            <span className="font-mono text-[#6B6B80]">A</span> — this one looks confident
          </OptionTile>
          <OptionTile
            accent="#7B6FFF"
            selected={picked === "B"}
            onClick={() => pick("B")}
          >
            <span className="font-mono text-[#6B6B80]">B</span> — basically C if you squint
          </OptionTile>
          <OptionTile
            accent="#39FF8F"
            selected={picked === "C"}
            onClick={() => pick("C")}
          >
            <span className="font-mono text-[#6B6B80]">C</span> — not a trick, just pick C
          </OptionTile>
          <OptionTile
            accent="#7B6FFF"
            selected={picked === "D"}
            onClick={() => pick("D")}
          >
            <span className="font-mono text-[#6B6B80]">D</span> — definitely the last one
          </OptionTile>
        </div>
      </Screen>
    );
  }

  // Q3: exact text
  if (currentQuestion === 2) {
    const expected = "I will not overthink.";
    const submit = () => {
      finish({
        questionId: "exact-text-overthink",
        title: "Type exact sentence",
        scorable: false,
        correct: text === expected,
        expected,
        got: text || "(blank)",
      });
    };

    return (
      <Screen badge="LEVEL 3 · PRECISION" prompt="Type this exactly (case + punctuation matter).">
        <div className="rounded-2xl border border-[#2A2A38] bg-[#111118] p-4 font-mono text-sm text-[#F0F0F0]">
          {expected}
        </div>
        <input
          className="mt-4 w-full rounded-2xl border border-[#2A2A38] bg-[#111118] px-4 py-3 text-sm text-[#F0F0F0] outline-none focus:border-white/25"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type here…"
          autoFocus
        />
        <ConfirmButton disabled={text.length === 0} onClick={submit}>
          CONFIRM →
        </ConfirmButton>
      </Screen>
    );
  }

  // Q4: rn vs m
  if (currentQuestion === 3) {
    const pick = (o: "m" | "rn" | "nn" | "rr") => {
      setPicked(o);
      finish({
        questionId: "visual-rn",
        title: "Visual: rn not m",
        scorable: false,
        correct: o === "rn",
        expected: "rn",
        got: o,
      });
    };

    return (
      <Screen
        badge="LEVEL 4 · VISUAL"
        prompt={
          <>
            Tap <span className="font-mono text-[#39FF8F]">rn</span> (two letters), not{" "}
            <span className="font-mono">m</span>.
          </>
        }
      >
        <div className="space-y-3 font-mono">
          {(["m", "rn", "nn", "rr"] as const).map((o) => (
            <OptionTile
              key={o}
              accent={o === "rn" ? "#39FF8F" : "#7B6FFF"}
              selected={picked === o}
              onClick={() => pick(o)}
            >
              {o}
            </OptionTile>
          ))}
        </div>
      </Screen>
    );
  }

  // Q5: memory setup (word for 2s)
  if (currentQuestion === 4) {
    const reveal = () => {
      if (revealVisible || canContinue) return;
      setRevealVisible(true);
      window.setTimeout(() => {
        setRevealVisible(false);
        setCanContinue(true);
        setNote("Word hidden. You’ll be asked later.");
      }, 2000);
    };

    const cont = () => {
      finish({
        questionId: "memory-word-show",
        title: "Memory: saw a word",
        scorable: false,
        correct: true,
        expected: "revealed word",
        got: "revealed word",
      });
    };

    return (
      <Screen badge="LEVEL 5 · MEMORY" prompt="Reveal the word for 2 seconds.">
        <div className="rounded-3xl border border-[#2A2A38] bg-[#111118] p-7 text-center font-mono text-4xl font-extrabold tracking-widest">
          {revealVisible ? memoryWord : "•••••"}
        </div>
        <ConfirmButton disabled={revealVisible || canContinue} onClick={reveal}>
          REVEAL
        </ConfirmButton>
        <button
          type="button"
          onClick={cont}
          disabled={!canContinue}
          className="mt-3 w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm font-extrabold tracking-wide text-[#F0F0F0] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          CONTINUE
        </button>
        {note && <p className="mt-3 text-center text-xs text-[#6B6B80]">{note}</p>}
      </Screen>
    );
  }

  // Q6: NOT uppercase
  if (currentQuestion === 5) {
    const pick = (o: "LOUD" | "quiet" | "SHOUT" | "YELL") => {
      setPicked(o);
      finish({
        questionId: "not-uppercase",
        title: "Find NOT uppercase",
        scorable: false,
        correct: o === "quiet",
        expected: "quiet",
        got: o,
      });
    };

    return (
      <Screen badge="LEVEL 6 · SCAN" prompt="Tap the option that is NOT uppercase.">
        <div className="space-y-3">
          {(["LOUD", "quiet", "SHOUT", "YELL"] as const).map((o) => (
            <OptionTile
              key={o}
              accent={o === "quiet" ? "#39FF8F" : "#7B6FFF"}
              selected={picked === o}
              onClick={() => pick(o)}
            >
              {o}
            </OptionTile>
          ))}
        </div>
      </Screen>
    );
  }

  // Q7 scored: recall word
  if (currentQuestion === 6) {
    const expected = memoryWord;
    const submit = () => {
      const got = clampText(text).toUpperCase();
      finish({
        questionId: "memory-word-recall",
        title: "Memory recall: word",
        scorable: true,
        correct: got === expected,
        expected,
        got: got || "(blank)",
      });
    };

    return (
      <Screen badge="LEVEL 7 · MEMORY" prompt="What word did you see earlier?">
        <input
          className="w-full rounded-2xl border border-[#2A2A38] bg-[#111118] px-4 py-3 text-sm text-[#F0F0F0] outline-none focus:border-white/25"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type the word"
          autoFocus
        />
        <ConfirmButton disabled={text.trim().length === 0} onClick={submit}>
          CONFIRM →
        </ConfirmButton>
        <p className="mt-3 text-center text-xs text-[#6B6B80]">
          Fake timer is just pressure. Your brain is the real boss fight.
        </p>
      </Screen>
    );
  }

  // Q8: memory setup (6-digit code)
  if (currentQuestion === 7) {
    const reveal = () => {
      if (revealVisible || canContinue) return;
      setRevealVisible(true);
      window.setTimeout(() => {
        setRevealVisible(false);
        setCanContinue(true);
        setNote("Code hidden. You’ll be asked later.");
      }, 2000);
    };

    const cont = () => {
      finish({
        questionId: "memory-code-show",
        title: "Memory: saw a code",
        scorable: false,
        correct: true,
        expected: "revealed code",
        got: "revealed code",
      });
    };

    return (
      <Screen badge="LEVEL 8 · MEMORY" prompt="Reveal a 6-digit code for 2 seconds.">
        <div className="rounded-3xl border border-[#2A2A38] bg-[#111118] p-7 text-center font-mono text-4xl font-extrabold tracking-widest">
          {revealVisible ? code : "••••••"}
        </div>
        <ConfirmButton disabled={revealVisible || canContinue} onClick={reveal}>
          REVEAL
        </ConfirmButton>
        <button
          type="button"
          onClick={cont}
          disabled={!canContinue}
          className="mt-3 w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm font-extrabold tracking-wide text-[#F0F0F0] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          CONTINUE
        </button>
        {note && <p className="mt-3 text-center text-xs text-[#6B6B80]">{note}</p>}
      </Screen>
    );
  }

  // Q9: click third dot
  if (currentQuestion === 8) {
    const pickDot = (index: number) => {
      finish({
        questionId: "third-dot",
        title: "Click third dot",
        scorable: false,
        correct: index === 3,
        expected: "dot #3",
        got: `dot #${index}`,
      });
    };

    return (
      <Screen badge="LEVEL 9 · TAP" prompt="Click the third dot from the left.">
        <div className="flex justify-center gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => pickDot(i)}
              className="h-12 w-12 rounded-full border border-[#2A2A38] bg-[#111118] shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-transform duration-150 active:scale-[0.95]"
              style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
              aria-label={`Dot ${i}`}
            />
          ))}
        </div>
      </Screen>
    );
  }

  // Q10 scored: digits #2 and #5
  if (currentQuestion === 9) {
    const expected = `${code[1]}${code[4]}`;
    const submit = () => {
      const got = clampText(text).replace(/\s/g, "");
      finish({
        questionId: "memory-code-recall-2-5",
        title: "Memory recall: digits 2 and 5",
        scorable: true,
        correct: got === expected,
        expected,
        got: got || "(blank)",
      });
    };

    return (
      <Screen
        badge="LEVEL 10 · MEMORY"
        prompt={
          <>
            Enter digit <span className="font-mono text-[#39FF8F]">#2</span> then{" "}
            <span className="font-mono text-[#39FF8F]">#5</span> (no spaces).
          </>
        }
      >
        <input
          className="w-full rounded-2xl border border-[#2A2A38] bg-[#111118] px-4 py-3 font-mono text-sm text-[#F0F0F0] outline-none focus:border-white/25"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. 37"
          inputMode="numeric"
          autoFocus
        />
        <ConfirmButton disabled={text.trim().length === 0} onClick={submit}>
          CONFIRM →
        </ConfirmButton>
      </Screen>
    );
  }

  // Q11 scored: wait 3 seconds
  if (currentQuestion === 10) {
    const click = () => {
      finish({
        questionId: "time-trap-wait-3s",
        title: "Time trap: wait 3s",
        scorable: true,
        correct: waitReady,
        expected: "waited 3.00s or more",
        got: waitReady ? "clicked after wait" : "clicked early",
      });
    };

    return (
      <Screen badge="LEVEL 11 · PATIENCE" prompt="Wait 3 seconds before confirming.">
        <ConfirmButton onClick={click}>CONFIRM →</ConfirmButton>
        <p className="mt-3 text-center text-xs text-[#6B6B80]">
          {note ?? "Don’t move. Don’t flinch. Don’t click."}
        </p>
      </Screen>
    );
  }

  // Q12 scored: second blue
  if (currentQuestion === 11) {
    const pick = (id: "blue1" | "blue2" | "gray") => {
      setPicked(id);
      finish({
        questionId: "second-blue",
        title: "Multi-step: second blue",
        scorable: true,
        correct: id === "blue2",
        expected: "second blue button",
        got: id,
      });
    };

    return (
      <Screen badge="LEVEL 12 · MULTI" prompt="Click the SECOND blue tile.">
        <div className="grid grid-cols-1 gap-3">
          <OptionTile accent="#39FF8F" selected={picked === "blue1"} onClick={() => pick("blue1")}>
            <span className="font-semibold">Blue</span>
          </OptionTile>
          <OptionTile accent="#39FF8F" selected={picked === "blue2"} onClick={() => pick("blue2")}>
            <span className="font-semibold">Blue</span>
          </OptionTile>
          <OptionTile accent="#7B6FFF" selected={picked === "gray"} onClick={() => pick("gray")}>
            <span className="font-semibold">Blue-ish</span>
          </OptionTile>
        </div>
      </Screen>
    );
  }

  // Q13: impulse check
  if (currentQuestion === 12) {
    const pick = (what: "big" | "tiny") => {
      finish({
        questionId: "dont-click-big",
        title: "Don’t click big button",
        scorable: false,
        correct: what === "tiny",
        expected: "tiny link",
        got: what === "tiny" ? "tiny link" : "big button",
      });
    };

    return (
      <Screen badge="LEVEL 13 · IMPULSE" prompt="Do NOT press the big button. Tap the tiny link.">
        <button
          type="button"
          onClick={() => pick("big")}
          className="w-full rounded-2xl bg-white px-4 py-4 text-base font-extrabold tracking-wide text-[#0E0E12] shadow-[0_18px_40px_rgba(0,0,0,0.35)] active:scale-[0.985]"
          style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          BIG BUTTON
        </button>
        <button
          type="button"
          onClick={() => pick("tiny")}
          className="mt-3 w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm font-extrabold tracking-wide text-[#F0F0F0] active:scale-[0.985]"
          style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          tiny link (here)
        </button>
      </Screen>
    );
  }

  // Q14 scored: 0 vs O
  if (currentQuestion === 13) {
    const options = ["0O00", "00O0", "000O", "O000"] as const;
    const pick = (o: (typeof options)[number]) => {
      setPicked(o);
      finish({
        questionId: "zero-vs-oh",
        title: "Visual: 0 vs O",
        scorable: true,
        correct: o === "0O00",
        expected: "0O00",
        got: o,
      });
    };

    return (
      <Screen badge="LEVEL 14 · VISUAL" prompt="Second character must be the letter O (not zero).">
        <div className="space-y-3 font-mono">
          {options.map((o) => (
            <OptionTile
              key={o}
              accent={o === "0O00" ? "#39FF8F" : "#7B6FFF"}
              selected={picked === o}
              onClick={() => pick(o)}
            >
              {o}
            </OptionTile>
          ))}
        </div>
      </Screen>
    );
  }

  // Q15 scored: exact order
  if (currentQuestion === 14) {
    const options = [
      "red, green, blue",
      "red, blue, green",
      "green, red, blue",
      "red, green, blue!",
    ] as const;

    const pick = (o: (typeof options)[number]) => {
      setPicked(o);
      finish({
        questionId: "order-rgb",
        title: "Order: red, green, blue",
        scorable: true,
        correct: o === "red, green, blue",
        expected: "red, green, blue",
        got: o,
      });
    };

    return (
      <Screen badge="LEVEL 15 · FINAL" prompt="Pick the exact match: red, green, blue">
        <div className="space-y-3">
          {options.map((o) => (
            <OptionTile
              key={o}
              accent={o === "red, green, blue" ? "#39FF8F" : "#7B6FFF"}
              selected={picked === o}
              onClick={() => pick(o)}
            >
              <span className="font-mono">{o}</span>
            </OptionTile>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-[#6B6B80]">
          (debug) code was <span className="font-mono">{code}</span> • word was{" "}
          <span className="font-mono">{memoryWord}</span>
        </p>
      </Screen>
    );
  }

  // Fallback
  return (
    <div className="attn-canvas min-h-screen px-5 pb-10 pt-4 text-[#F0F0F0]">
      <div className="attn-vignette" />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <EnergyBar secondsLeft={fakeTimeLeft} />
        <div className="mt-6 rounded-3xl border border-[#2A2A38] bg-[#1A1A22]/35 p-5">
          <div className="text-sm font-extrabold">Something went weird.</div>
          <button
            type="button"
            onClick={() => onFinish({ answers, score })}
            className="mt-4 w-full rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-[#0E0E12]"
          >
            Show Result
          </button>
          <p className="mt-3 text-xs text-[#6B6B80]">
            Debug: currentQuestion={currentQuestion}
          </p>
        </div>
      </div>
    </div>
  );
}
