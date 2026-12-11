import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FolderKanban, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { formatBytes, formatShortDate } from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

export function CollectionsPage() {
  const { state, api } = useFileBridge();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      toast.error('Please enter a collection name');
      return;
    }
    api.createCollection(name, description);
    toast.success(`Created collection "${name}"`);
    setName('');
    setDescription('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Collections
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize permanent assets into logical namespaces for team access,
            compliance boundaries, and scoped API queries.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>New Collection</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {state.collections.map((col) => {
          const members = state.assets.filter((a) =>
            a.collectionIds.includes(col.id)
          );
          const totalBytes = members.reduce((s, a) => s + a.sizeBytes, 0);

          return (
            <Card key={col.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4 text-[#1E90FF]" />
                    <CardTitle>{col.name}</CardTitle>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    {col.id}
                  </span>
                </div>
                <CardDescription className="mt-1">
                  {col.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs">
                  <span className="font-mono tabular-nums text-slate-600">
                    {members.length} asset(s) · {formatBytes(totalBytes)}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {formatShortDate(col.createdAt)}
                  </span>
                </div>

                {members.length > 0 ? (
                  <ul className="space-y-2">
                    {members.slice(0, 4).map((asset) => (
                      <li key={asset.id}>
                        <Link
                          to={`/assets/${asset.id}`}
                          className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-slate-50"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileTypeIcon format={asset.format} size="sm" />
                            <span className="truncate font-medium text-[#0B172A]">
                              {asset.filename}
                            </span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-4 text-center text-xs text-slate-400">
                    No assets assigned yet. Select files in Assets or Upload to
                    assign here.
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Collection"
        description="Group related assets under a queryable collection namespace."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Create Collection
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="col-name"
              className="block text-xs font-medium text-slate-700"
            >
              Collection Name
            </label>
            <input
              id="col-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Customer Invoices 2026"
              className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="col-desc"
              className="block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="col-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe retention policies or team ownership..."
              className="mt-1 w-full rounded-md border border-slate-200 bg-white p-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
