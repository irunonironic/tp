import { useState } from "react";
import Start from "./components/Start";
import Quiz from "./components/Quiz";
import Result from "./components/Result";

export type AnswerRecord = {
  questionIndex: number;
  questionId: string;
  title: string;
  scorable: boolean;
  correct: boolean;
  expected: string;
  got: string;
  timeMs: number;
};

export default function App() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);

  const restart = () => {
    setStep(0);
    setName("");
    setAnswers([]);
    setScore(0);
  };

  return (
    <div className="bg-black">
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {step === 1 ? (
        <Quiz
          name={name}
          onFinish={(payload) => {
            setAnswers(payload.answers);
            setScore(payload.score);
            setStep(2);
          }}
        />
      ) : (
        <div className="mx-auto max-w-xl p-6">
          {step === 0 && (
            <Start name={name} setName={setName} setStep={setStep} />
          )}

          {step === 2 && (
            <Result
              name={name}
              score={score}
              answers={answers}
              onRestart={restart}
            />
          )}
        </div>
      )}
    </div>
    </div>
  );
}
