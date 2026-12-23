import { useState } from "react";
import { PageHeader } from "../../components/PageHeader";

function safeEval(expr: string): string {
  const cleaned = expr.replace(/\s+/g, "");
  if (!/^[\d+\-*/().]+$/.test(cleaned)) return "Invalid";
  try {
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${cleaned})`)();
    if (typeof result !== "number" || !Number.isFinite(result)) return "Error";
    return String(result);
  } catch {
    return "Error";
  }
}

export function CalculatorAppPage() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Calculator" description="Runs entirely on-device." />
      <div className="rounded-lg border border-border-subtle bg-surface/50 p-4">
        <div className="mb-3 text-right font-mono text-3xl tabular-nums text-text-primary">
          {result}
        </div>
        <input
          className="field font-mono"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. 12*(3+4)"
          onKeyDown={(e) => {
            if (e.key === "Enter") setResult(safeEval(expr));
          }}
        />
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn btn-primary flex-1" onClick={() => setResult(safeEval(expr))}>
            Equals
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setExpr("");
              setResult("0");
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
