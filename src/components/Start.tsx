type Props = {
  name: string;
  setName: (name: string) => void;
  setStep: (step: number) => void;
};

export default function Start({ name, setName, setStep }: Props) {
  const canStart = name.trim().length > 0;

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">
        Attention Span Quiz
      </h1>
      <p className="mt-2 text-sm text-zinc-300">
        Three quick tasks: reaction, memory, and focus. Try not to fumble.
      </p>

      <input
        className="mt-6 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 outline-none focus:border-zinc-600"
        placeholder="Enter username"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button
        className="mt-4 w-full rounded-lg bg-white px-4 py-2 font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!canStart}
        onClick={() => setStep(1)}
      >
        Start Test
      </button>
    </>
  );
}
