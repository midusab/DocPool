import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Copy,
  Files,
  FolderPlus,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  AssetStatus,
  SOURCE_FORMATS,
  SourceFileFormat,
} from '../services/fileBridgeApi';
import {
  copyTextToClipboard,
  formatBytes,
  formatShortDate,
} from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { EmptyState } from '../components/ui/EmptyState';
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

type DateRangeFilter = 'all' | '24h' | '7d' | '30d';
type SortOption = 'newest' | 'name' | 'size' | 'representations';

export function AssetsPage() {
  const navigate = useNavigate();
  const { state, api } = useFileBridge();

  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<SourceFileFormat | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<AssetStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [collectionTarget, setCollectionTarget] = useState<string>(
    state.collections[0]?.id ?? ''
  );

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();

    const list = state.assets.filter((asset) => {
      if (formatFilter !== 'ALL' && asset.format !== formatFilter) return false;
      if (statusFilter !== 'all' && asset.status !== statusFilter) return false;

      if (dateFilter !== 'all') {
        const uploadedMs = new Date(asset.uploadedAt).getTime();
        const maxAgeMs =
          dateFilter === '24h'
            ? 86_400_000
            : dateFilter === '7d'
              ? 7 * 86_400_000
              : 30 * 86_400_000;
        if (now - uploadedMs > maxAgeMs) return false;
      }

      if (q) {
        const hit =
          asset.filename.toLowerCase().includes(q) ||
          asset.id.toLowerCase().includes(q) ||
          asset.format.toLowerCase().includes(q) ||
          asset.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.filename.localeCompare(b.filename);
      if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
      if (sortBy === 'representations') {
        return b.representations.length - a.representations.length;
      }
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
  }, [state.assets, query, formatFilter, statusFilter, dateFilter, sortBy]);

  const allVisibleSelected =
    filteredAssets.length > 0 &&
    filteredAssets.every((a) => selectedIds.includes(a.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAssets.map((a) => a.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    api.deleteAssets(selectedIds);
    toast.success(`Deleted ${selectedIds.length} asset(s)`);
    setSelectedIds([]);
  };

  const handleBulkCopyIds = async () => {
    if (selectedIds.length === 0) return;
    await copyTextToClipboard(selectedIds.join('\n'));
    toast.success(`Copied ${selectedIds.length} permanent asset ID(s)`);
  };

  const handleBulkAddCollection = () => {
    if (selectedIds.length === 0 || !collectionTarget) return;
    api.addAssetsToCollection(selectedIds, collectionTarget);
    const colName =
      state.collections.find((c) => c.id === collectionTarget)?.name ??
      'collection';
    toast.success(`Added ${selectedIds.length} asset(s) to ${colName}`);
    setSelectedIds([]);
  };

  const handleCopyId = async (id: string) => {
    await copyTextToClipboard(id);
    toast.success(`Copied ${id}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Asset Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Canonical source files stored under permanent IDs with multi-format
            representations.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" onClick={() => navigate('/conversions')}>
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            <span>Transform Asset</span>
          </Button>
          <Button variant="primary" onClick={() => navigate('/upload')}>
            <Upload className="h-4 w-4" />
            <span>Upload Files</span>
          </Button>
        </div>
      </div>

      {/* Filter & View Controls Bar */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search + Dropdown Filters */}
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by filename, asset ID, or tag..."
                aria-label="Filter assets"
                className="h-8.5 w-full rounded-md border border-slate-200 bg-white pl-8.5 pr-3 text-xs text-[#0B172A] placeholder:text-slate-400 focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
              />
            </div>

            <select
              aria-label="Filter by file type"
              value={formatFilter}
              onChange={(e) =>
                setFormatFilter(e.target.value as SourceFileFormat | 'ALL')
              }
              className="h-8.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E90FF] focus:outline-none"
            >
              <option value="ALL">All Types</option>
              {SOURCE_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by processing status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as AssetStatus | 'all')
              }
              className="h-8.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E90FF] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="ready">Ready</option>
              <option value="processing">Processing</option>
              <option value="queued">Queued</option>
              <option value="failed">Failed</option>
            </select>

            <select
              aria-label="Filter by upload date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
              className="h-8.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E90FF] focus:outline-none"
            >
              <option value="all">Any upload date</option>
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>

          {/* Sort + View Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Sort assets"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-8.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E90FF] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: Filename (A–Z)</option>
              <option value="size">Sort: File size</option>
              <option value="representations">Sort: Representations</option>
            </select>

            <div
              className="flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Switch asset view"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`flex h-7 w-7 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-[#0B172A] shadow-2xs'
                    : 'text-slate-500 hover:text-[#0B172A]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`flex h-7 w-7 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#0B172A] shadow-2xs'
                    : 'text-slate-500 hover:text-[#0B172A]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Selection Bar */}
        {selectedIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border border-blue-200 bg-blue-50/60 px-3.5 py-2">
            <span className="font-mono text-xs font-medium text-[#0B172A] tabular-nums">
              {selectedIds.length} asset(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {state.collections.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Target collection"
                    value={collectionTarget}
                    onChange={(e) => setCollectionTarget(e.target.value)}
                    className="h-7.5 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700"
                  >
                    {state.collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleBulkAddCollection}
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    <span>Assign</span>
                  </Button>
                </div>
              )}
              <Button size="sm" variant="secondary" onClick={handleBulkCopyIds}>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy IDs</span>
              </Button>
              <Button size="sm" variant="destructive" onClick={handleBulkDelete}>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Asset Table or Grid */}
      {filteredAssets.length === 0 ? (
        <EmptyState
          icon={<Files className="h-5 w-5" />}
          title="No assets match your current filters"
          description="Adjust your search query, date window, or format filter—or upload a new canonical source asset."
          action={
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setFormatFilter('ALL');
                  setStatusFilter('all');
                  setDateFilter('all');
                }}
              >
                Reset filters
              </Button>
              <Button variant="primary" onClick={() => navigate('/upload')}>
                Upload files
              </Button>
            </div>
          }
        />
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                  <th className="w-10 px-4 py-2.5">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all visible assets"
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                    />
                  </th>
                  <th className="px-3 py-2.5">Asset</th>
                  <th className="px-3 py-2.5">Permanent Asset ID</th>
                  <th className="px-3 py-2.5 text-right">Size</th>
                  <th className="px-3 py-2.5">Version</th>
                  <th className="px-3 py-2.5">Representations</th>
                  <th className="px-3 py-2.5">Uploaded</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssets.map((asset) => {
                  const checked = selectedIds.includes(asset.id);
                  return (
                    <tr
                      key={asset.id}
                      className={`transition-colors hover:bg-slate-50/80 ${
                        checked ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectOne(asset.id)}
                          aria-label={`Select ${asset.filename}`}
                          className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          to={`/assets/${asset.id}`}
                          className="flex items-center gap-2.5 group"
                        >
                          <FileTypeIcon format={asset.format} size="sm" />
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate font-medium text-[#0B172A] group-hover:text-[#1E90FF]">
                              {asset.filename}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {asset.format} · {asset.uploadedBy}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => handleCopyId(asset.id)}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 hover:text-[#1E90FF]"
                        >
                          <span>{asset.id}</span>
                          <Copy className="h-3 w-3 opacity-55" />
                        </button>
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                        {formatBytes(asset.sizeBytes)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] tabular-nums text-slate-600">
                        v{asset.currentVersion}
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-mono text-[11px] font-medium text-[#0B172A] tabular-nums">
                          {asset.representations.length}
                        </span>
                        <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                          (
                          {asset.representations
                            .slice(0, 3)
                            .map((r) => r.format)
                            .join(', ')}
                          {asset.representations.length > 3 ? '…' : ''})
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-500 whitespace-nowrap">
                        {formatShortDate(asset.uploadedAt)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusIndicator status={asset.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/conversions?asset=${asset.id}`}
                            className="text-[11px] font-medium text-slate-500 hover:text-[#1E90FF]"
                          >
                            Convert
                          </Link>
                          <span className="text-slate-200">|</span>
                          <Link
                            to={`/assets/${asset.id}`}
                            className="inline-flex items-center gap-0.5 text-xs font-medium text-[#0B172A] hover:text-[#1E90FF]"
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAssets.map((asset) => {
            const checked = selectedIds.includes(asset.id);
            return (
              <Card
                key={asset.id}
                className={`flex flex-col p-4 transition-colors hover:border-slate-300 ${
                  checked ? 'border-[#1E90FF] ring-1 ring-[#1E90FF]/20' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <FileTypeIcon format={asset.format} size="md" />
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelectOne(asset.id)}
                    aria-label={`Select ${asset.filename}`}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                  />
                </div>

                <Link
                  to={`/assets/${asset.id}`}
                  className="mt-3 block truncate text-sm font-semibold text-[#0B172A] hover:text-[#1E90FF]"
                >
                  {asset.filename}
                </Link>

                <button
                  type="button"
                  onClick={() => handleCopyId(asset.id)}
                  className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-[#1E90FF]"
                >
                  <span>{asset.id}</span>
                  <Copy className="h-3 w-3" />
                </button>

                <dl className="mt-4 grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <dt className="text-[11px] text-slate-400">Size</dt>
                    <dd className="font-mono tabular-nums text-slate-700">
                      {formatBytes(asset.sizeBytes)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-400">Formats</dt>
                    <dd className="font-mono tabular-nums text-slate-700">
                      {asset.representations.length} · v{asset.currentVersion}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <StatusIndicator status={asset.status} />
                  <Link
                    to={`/assets/${asset.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
