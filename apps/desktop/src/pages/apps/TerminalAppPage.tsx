import { useState, type FormEvent } from "react";
import { PageHeader } from "../../components/PageHeader";

type Line = { id: string; input: string; output: string };

const HELP = `System local terminal (simulated)
Commands: help | date | clear | about
Nothing leaves this device.`;

export function TerminalAppPage() {
  const [lines, setLines] = useState<Line[]>([
    { id: "0", input: "help", output: HELP },
  ]);
  const [cmd, setCmd] = useState("");

  function run(e: FormEvent) {
    e.preventDefault();
    const input = cmd.trim();
    if (!input) return;
    let output = `unknown: ${input}`;
    if (input === "help") output = HELP;
    else if (input === "date")
      output = new Intl.DateTimeFormat("en-US", {
        dateStyle: "full",
        timeStyle: "medium",
        timeZone: "America/Chicago",
      }).format(new Date());
    else if (input === "about")
      output = "System desktop — privacy-first personal OS. No telemetry.";
    else if (input === "clear") {
      setLines([]);
      setCmd("");
      return;
    }
    setLines((prev) => [...prev, { id: crypto.randomUUID(), input, output }]);
    setCmd("");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Terminal"
        description="A local command log for quick utilities — not a remote shell."
      />
      <div className="rounded-lg border border-border-subtle bg-background px-4 py-3 font-mono text-sm">
        <div className="max-h-[360px] space-y-3 overflow-auto">
          {lines.map((line) => (
            <div key={line.id}>
              <div className="text-accent">$ {line.input}</div>
              <pre className="mt-1 whitespace-pre-wrap text-text-secondary">{line.output}</pre>
            </div>
          ))}
        </div>
        <form onSubmit={run} className="mt-4 flex gap-2 border-t border-border-subtle pt-3">
          <span className="text-accent">$</span>
          <input
            className="flex-1 bg-transparent outline-none"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            placeholder="help"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
}
