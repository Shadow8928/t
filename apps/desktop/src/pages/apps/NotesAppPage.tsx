import { useEffect, useState } from "react";
import { PageHeader } from "../../components/PageHeader";
import { db } from "../../lib/db";

const META_KEY = "localNotes";

export function NotesAppPage() {
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const row = await db.meta.get(META_KEY);
      if (row?.value) setText(row.value);
    })();
  }, []);

  async function save() {
    await db.meta.put({ key: META_KEY, value: text });
    setSavedAt(new Date().toLocaleTimeString());
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Notes"
        description="Local scratchpad stored only in this browser/device database."
      />
      <textarea
        className="field min-h-[280px] resize-y font-mono text-sm leading-relaxed"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write something private…"
      />
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => void save()}>
          Save locally
        </button>
        {savedAt && <span className="text-xs text-text-tertiary">Saved {savedAt}</span>}
      </div>
    </div>
  );
}
