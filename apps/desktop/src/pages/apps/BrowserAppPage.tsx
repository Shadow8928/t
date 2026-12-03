import { useEffect, useState } from "react";
import { PageHeader } from "../../components/PageHeader";
import { db } from "../../lib/db";

type Bookmark = { id: string; title: string; url: string };

const META_KEY = "localBookmarks";

export function BrowserAppPage() {
  const [items, setItems] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    void (async () => {
      const row = await db.meta.get(META_KEY);
      if (!row?.value) return;
      try {
        setItems(JSON.parse(row.value) as Bookmark[]);
      } catch {
        setItems([]);
      }
    })();
  }, []);

  async function persist(next: Bookmark[]) {
    setItems(next);
    await db.meta.put({ key: META_KEY, value: JSON.stringify(next) });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Browser"
        description="Local bookmarks only — System never opens remote pages inside a tracked shell."
      />
      <form
        className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim() || !url.trim()) return;
          void persist([
            { id: crypto.randomUUID(), title: title.trim(), url: url.trim() },
            ...items,
          ]);
          setTitle("");
          setUrl("");
        }}
      >
        <input
          className="field"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="field"
          placeholder="https://…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary">
          Save
        </button>
      </form>
      <ul className="mt-6">
        {items.map((b) => (
          <li key={b.id} className="list-row text-sm">
            <div className="min-w-0">
              <div className="font-medium">{b.title}</div>
              <a
                className="truncate text-xs text-accent hover:text-accent-strong"
                href={b.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                {b.url}
              </a>
            </div>
            <button
              type="button"
              className="text-xs text-danger"
              onClick={() => void persist(items.filter((x) => x.id !== b.id))}
            >
              Remove
            </button>
          </li>
        ))}
        {!items.length && <li className="py-4 text-text-secondary">No bookmarks yet.</li>}
      </ul>
    </div>
  );
}
