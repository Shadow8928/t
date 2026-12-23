import { useEffect, useState } from "react";
import { PageHeader } from "../../components/PageHeader";
import { db } from "../../lib/db";

type VaultFile = { id: string; name: string; updatedAt: string };

const META_KEY = "localVaultFiles";

export function FilesAppPage() {
  const [files, setFiles] = useState<VaultFile[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    void (async () => {
      const row = await db.meta.get(META_KEY);
      if (!row?.value) return;
      try {
        setFiles(JSON.parse(row.value) as VaultFile[]);
      } catch {
        setFiles([]);
      }
    })();
  }, []);

  async function persist(next: VaultFile[]) {
    setFiles(next);
    await db.meta.put({ key: META_KEY, value: JSON.stringify(next) });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Files"
        description="A simple local vault index — names only, never uploaded."
      />
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          void persist([
            { id: crypto.randomUUID(), name: name.trim(), updatedAt: new Date().toISOString() },
            ...files,
          ]);
          setName("");
        }}
      >
        <input
          className="field flex-1"
          placeholder="File or folder name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>
      <ul className="mt-6">
        {files.map((f) => (
          <li key={f.id} className="list-row text-sm">
            <span>{f.name}</span>
            <button
              type="button"
              className="text-xs text-danger"
              onClick={() => void persist(files.filter((x) => x.id !== f.id))}
            >
              Remove
            </button>
          </li>
        ))}
        {!files.length && <li className="py-4 text-text-secondary">Vault is empty.</li>}
      </ul>
    </div>
  );
}
