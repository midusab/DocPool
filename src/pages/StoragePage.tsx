import { useMemo, useState } from 'react';
import { HardDrive, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { formatBytes } from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

export function StoragePage() {
  const { state, activeWorkspace } = useFileBridge();
  const [cacheTtl, setCacheTtl] = useState<'30d' | '90d' | 'never'>('90d');
  const [autoPurgeFailed, setAutoPurgeFailed] = useState(true);

  const breakdown = useMemo(() => {
    let originalBytes = 0;
    let derivedBytes = 0;
    let derivedCount = 0;
    state.assets.forEach((asset) => {
      asset.representations.forEach((rep) => {
        if (rep.isOriginal) {
          originalBytes += rep.sizeBytes;
        } else {
          derivedBytes += rep.sizeBytes;
          derivedCount += 1;
        }
      });
    });
    const totalBytes = originalBytes + derivedBytes;
    const pct = Math.min(
      100,
      Math.max(1, (totalBytes / activeWorkspace.storageQuotaBytes) * 100)
    );
    return { originalBytes, derivedBytes, derivedCount, totalBytes, pct };
  }, [state.assets, activeWorkspace.storageQuotaBytes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
          Storage Infrastructure
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect canonical vault footprint, cached representation storage, and
          lifecycle rules for {activeWorkspace.name}.
        </p>
      </div>

      {/* Quota Summary Card */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0B172A]">
                <HardDrive className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0B172A]">
                  {formatBytes(breakdown.totalBytes)} used of{' '}
                  {formatBytes(activeWorkspace.storageQuotaBytes)}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  Primary vault region: {activeWorkspace.region} · AES-256-GCM
                  encrypted
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#1E90FF]">
              {breakdown.pct.toFixed(2)}% allocated
            </span>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#1E90FF]"
              style={{ width: `${Math.max(4, breakdown.pct)}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Canonical Originals</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0B172A]">
                {formatBytes(breakdown.originalBytes)}
              </p>
              <p className="text-[11px] text-slate-400">
                {state.assets.length} immutable source files
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Derived Representations</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0B172A]">
                {formatBytes(breakdown.derivedBytes)}
              </p>
              <p className="text-[11px] text-slate-400">
                {breakdown.derivedCount} cached formats ready for edge pull
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Replication &amp; Integrity</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                <span>3-AZ Checksum Verified</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Zero bit-rot incidents detected
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lifecycle Policies */}
      <Card>
        <CardHeader>
          <CardTitle>Representation Cache &amp; Lifecycle Policy</CardTitle>
          <CardDescription>
            Original source assets are never purged automatically. Configure how
            derived formats are retained in edge storage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md">
            <label
              htmlFor="cache-ttl"
              className="block text-xs font-medium text-slate-700"
            >
              Derived representation retention window
            </label>
            <select
              id="cache-ttl"
              value={cacheTtl}
              onChange={(e) =>
                setCacheTtl(e.target.value as '30d' | '90d' | 'never')
              }
              className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
            >
              <option value="30d">Evict unused derived cache after 30 days</option>
              <option value="90d">Evict unused derived cache after 90 days</option>
              <option value="never">Keep all derived representations indefinitely</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoPurgeFailed}
              onChange={(e) => setAutoPurgeFailed(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
            />
            <span>
              Automatically clean up temporary buffers from failed conversion
              jobs after 24 hours
            </span>
          </label>

          <div className="pt-2">
            <Button
              variant="navy"
              onClick={() => toast.success('Storage lifecycle policy updated')}
            >
              Save Lifecycle Policy
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
