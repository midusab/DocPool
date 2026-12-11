import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  History,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  AssetRepresentation,
  getCompatibleFormats,
  SignedUrlResult,
  TargetRepresentationFormat,
} from '../services/fileBridgeApi';
import {
  copyTextToClipboard,
  formatBytes,
  formatDateTime,
} from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

export function AssetDetailsPage() {
  const { assetId } = useParams<{ assetId: string }>();
  const navigate = useNavigate();
  const { state, api } = useFileBridge();

  const asset = useMemo(
    () => state.assets.find((a) => a.id === assetId) ?? null,
    [state.assets, assetId]
  );

  // Signed URL builder state
  const [signedFormat, setSignedFormat] = useState<TargetRepresentationFormat | ''>('');
  const [expiresSeconds, setExpiresSeconds] = useState<number>(3600);
  const [permission, setPermission] = useState<'read' | 'download' | 'embed'>('download');
  const [signedResult, setSignedResult] = useState<SignedUrlResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Modals
  const [previewRep, setPreviewRep] = useState<AssetRepresentation | null>(null);
  const [newRepOpen, setNewRepOpen] = useState(false);
  const [newRepTarget, setNewRepTarget] = useState<TargetRepresentationFormat | ''>('');
  const [inspectedVersion, setInspectedVersion] = useState<number | null>(null);

  if (!asset) {
    return (
      <div className="space-y-4">
        <Link
          to="/assets"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Assets</span>
        </Link>
        <EmptyState
          icon={<Lock className="h-5 w-5" />}
          title="Asset not found"
          description={`No canonical asset exists with ID "${assetId}". It may have been deleted or belongs to another workspace.`}
          action={
            <Button variant="primary" onClick={() => navigate('/assets')}>
              Return to Assets
            </Button>
          }
        />
      </div>
    );
  }

  const readyReps = asset.representations.filter((r) => r.status === 'ready');
  const activeSignedFormat =
    signedFormat && readyReps.some((r) => r.format === signedFormat)
      ? signedFormat
      : (readyReps[0]?.format ?? asset.format);

  const compatibleFormats = getCompatibleFormats(asset.format);
  const availableToGenerate = compatibleFormats.filter(
    (fmt) => !asset.representations.some((r) => r.format === fmt && r.status === 'ready')
  );

  const copyWithFeedback = async (value: string, key: string, label: string) => {
    await copyTextToClipboard(value);
    setCopiedKey(key);
    toast.success(`Copied ${label}`);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleGenerateSignedUrl = () => {
    const res = api.generateSignedUrl({
      assetId: asset.id,
      format: activeSignedFormat,
      expiresInSeconds: expiresSeconds,
      permission,
    });
    setSignedResult(res);
    toast.success(`Issued ${res.expiresInLabel} signed URL for ${res.format}`);
  };

  const handleDownloadRep = (rep: AssetRepresentation) => {
    const blob = new Blob([rep.previewSnippet], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stem = asset.filename.replace(/\.[^.]+$/, '');
    a.href = url;
    a.download = `${stem}.${rep.format.toLowerCase()}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloading ${stem}.${rep.format.toLowerCase()}`);
  };

  const handleStartNewRep = () => {
    const target = newRepTarget || availableToGenerate[0];
    if (!target) return;
    api.startConversionJob({
      assetId: asset.id,
      targetFormat: target,
      optionsSummary: 'Standard edge pipeline · Preserved metadata',
      onComplete: (_job, rep) => {
        toast.success(`${asset.filename} → ${rep.format} representation is ready`);
      },
    });
    toast.info(`Queued conversion job for ${target}`);
    setNewRepOpen(false);
    setNewRepTarget('');
  };

  const selectedVersionRecord =
    asset.versions.find((v) => v.version === inspectedVersion) ?? null;

  return (
    <div className="space-y-6">
      {/* Back + Title Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link
            to="/assets"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Assets</span>
          </Link>

          <div className="mt-2.5 flex items-center gap-3">
            <FileTypeIcon format={asset.format} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="truncate text-xl font-semibold tracking-tight text-[#0B172A]">
                  {asset.filename}
                </h1>
                <StatusIndicator status={asset.status} />
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => copyWithFeedback(asset.id, 'header-id', 'Asset ID')}
                  className="inline-flex items-center gap-1 font-mono text-slate-600 hover:text-[#1E90FF]"
                >
                  <span>{asset.id}</span>
                  {copiedKey === 'header-id' ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
                <span aria-hidden="true">·</span>
                <span className="font-mono">v{asset.currentVersion}</span>
                <span aria-hidden="true">·</span>
                <span>Original preserved immutably</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            onClick={() => navigate(`/conversions?asset=${asset.id}`)}
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            <span>Open in Conversion Studio</span>
          </Button>
          {availableToGenerate.length > 0 && (
            <Button
              variant="primary"
              onClick={() => {
                setNewRepTarget(availableToGenerate[0]);
                setNewRepOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Generate Representation</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 8 Cols: Available Representations + Version History */}
        <div className="space-y-6 xl:col-span-8">
          {/* Available Representations */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Available Representations</CardTitle>
                <CardDescription>
                  All stored formats derived from permanent asset{' '}
                  <span className="font-mono text-slate-700">{asset.id}</span>
                </CardDescription>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {asset.representations.length} total
              </span>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="px-5 py-2.5">Format</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">File Size</th>
                    <th className="px-3 py-2.5">Last Generated</th>
                    <th className="px-5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {asset.representations.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <FileTypeIcon format={rep.format} size="sm" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-[#0B172A]">
                                {rep.format}
                              </span>
                              {rep.isOriginal && (
                                <span className="text-[11px] font-medium text-[#1E90FF]">
                                  Original
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-[10px] text-slate-400">
                              {rep.mimeType}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <StatusIndicator status={rep.status} />
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                        {rep.sizeBytes > 0 ? formatBytes(rep.sizeBytes) : '—'}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDateTime(rep.generatedAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={rep.status !== 'ready'}
                            onClick={() => setPreviewRep(rep)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Preview</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={rep.status !== 'ready'}
                            onClick={() => handleDownloadRep(rep)}
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Version History */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Version History</CardTitle>
                <CardDescription>
                  Immutable revision ledger for canonical source updates
                </CardDescription>
              </div>
              <History className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </CardHeader>

            <ul className="divide-y divide-slate-100">
              {asset.versions.map((ver) => (
                <li
                  key={ver.version}
                  className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0B172A]">
                        v{ver.version}
                      </span>
                      {ver.version === asset.currentVersion && (
                        <span className="text-[11px] font-medium text-emerald-700">
                          Current
                        </span>
                      )}
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-600">
                        {ver.changeNote}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                      {formatDateTime(ver.uploadedAt)} · {ver.uploadedBy} ·{' '}
                      {formatBytes(ver.sizeBytes)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setInspectedVersion(ver.version)}
                  >
                    Inspect v{ver.version}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right 4 Cols: Asset Information + Asset Access (Signed URLs) */}
        <div className="space-y-6 xl:col-span-4">
          {/* Asset Access / Signed URL Generator */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Asset Access &amp; Signed URL</CardTitle>
                <KeyRound className="h-4 w-4 text-[#1E90FF]" aria-hidden="true" />
              </div>
              <CardDescription>
                Mint time-bound HMAC-signed edge delivery URLs
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <label
                  htmlFor="signed-format"
                  className="block text-xs font-medium text-slate-700"
                >
                  Representation format
                </label>
                <select
                  id="signed-format"
                  value={activeSignedFormat}
                  onChange={(e) => {
                    setSignedFormat(e.target.value as TargetRepresentationFormat);
                    setSignedResult(null);
                  }}
                  className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 font-mono text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
                >
                  {readyReps.map((r) => (
                    <option key={r.id} value={r.format}>
                      {r.format} {r.isOriginal ? '(Original)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="signed-expiry"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Expiration
                  </label>
                  <select
                    id="signed-expiry"
                    value={expiresSeconds}
                    onChange={(e) => {
                      setExpiresSeconds(Number(e.target.value));
                      setSignedResult(null);
                    }}
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
                  >
                    <option value={900}>15 minutes</option>
                    <option value={3600}>1 hour</option>
                    <option value={86400}>24 hours</option>
                    <option value={604800}>7 days</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="signed-perm"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Access permissions
                  </label>
                  <select
                    id="signed-perm"
                    value={permission}
                    onChange={(e) => {
                      setPermission(
                        e.target.value as 'read' | 'download' | 'embed'
                      );
                      setSignedResult(null);
                    }}
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
                  >
                    <option value="download">Download</option>
                    <option value="read">Read-only</option>
                    <option value="embed">Inline embed</option>
                  </select>
                </div>
              </div>

              <Button
                variant="navy"
                className="w-full"
                onClick={handleGenerateSignedUrl}
              >
                <ShieldCheck className="h-4 w-4 text-[#1E90FF]" />
                <span>Generate Signed URL</span>
              </Button>

              {signedResult && (
                <div className="rounded-md border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-emerald-700">
                      Signed ({signedResult.expiresInLabel})
                    </span>
                    <span className="font-mono text-slate-400">
                      perm:{signedResult.permission}
                    </span>
                  </div>
                  <p className="break-all font-mono text-[11px] leading-relaxed text-[#0B172A]">
                    {signedResult.url}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    onClick={() =>
                      copyWithFeedback(signedResult.url, 'signed-url', 'Signed URL')
                    }
                  >
                    {copiedKey === 'signed-url' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {copiedKey === 'signed-url' ? 'Copied URL' : 'Copy Signed URL'}
                    </span>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Asset Information Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Asset Information</CardTitle>
              <CardDescription>Immutable cryptographic metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500">Permanent ID</span>
                <button
                  type="button"
                  onClick={() => copyWithFeedback(asset.id, 'meta-id', 'Asset ID')}
                  className="inline-flex items-center gap-1 font-mono font-medium text-[#0B172A] hover:text-[#1E90FF]"
                >
                  <span>{asset.id}</span>
                  <Copy className="h-3 w-3" />
                </button>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500 shrink-0">Original Filename</span>
                <span className="truncate text-right font-mono text-[#0B172A]">
                  {asset.filename}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500 shrink-0">MIME Type</span>
                <span className="break-all text-right font-mono text-[11px] text-slate-700">
                  {asset.mimeType}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500">File Size</span>
                <span className="font-mono tabular-nums text-[#0B172A]">
                  {formatBytes(asset.sizeBytes)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500 shrink-0">Checksum</span>
                <button
                  type="button"
                  onClick={() =>
                    copyWithFeedback(asset.checksum, 'checksum', 'SHA-256 checksum')
                  }
                  className="inline-flex max-w-[190px] items-center gap-1 font-mono text-[11px] text-slate-600 hover:text-[#1E90FF]"
                >
                  <span className="truncate">{asset.checksum}</span>
                  <Copy className="h-3 w-3 shrink-0" />
                </button>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500">Uploaded</span>
                <span className="font-mono text-[11px] text-slate-700">
                  {formatDateTime(asset.uploadedAt)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-2.5">
                <span className="text-slate-500">Current Version</span>
                <span className="font-mono font-semibold text-[#0B172A]">
                  v{asset.currentVersion}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Representation Preview Dialog */}
      <Dialog
        open={Boolean(previewRep)}
        onClose={() => setPreviewRep(null)}
        title={
          previewRep
            ? `${asset.filename} (${previewRep.format} Representation)`
            : 'Preview'
        }
        description={
          previewRep
            ? `${previewRep.mimeType} · ${formatBytes(previewRep.sizeBytes)}`
            : undefined
        }
        maxWidthClassName="max-w-2xl"
        footer={
          previewRep && (
            <>
              <Button variant="secondary" onClick={() => setPreviewRep(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => handleDownloadRep(previewRep)}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download {previewRep.format}</span>
              </Button>
            </>
          )
        }
      >
        {previewRep && (
          <div className="space-y-3">
            <div className="rounded-md border border-slate-200 bg-[#0B172A] p-4 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto">
              <pre className="whitespace-pre-wrap">{previewRep.previewSnippet}</pre>
            </div>
            <p className="text-[11px] text-slate-500">
              REST fetch endpoint:{' '}
              <span className="font-mono text-[#0B172A]">
                GET /v1/assets/{asset.id}/content?format=
                {previewRep.format.toLowerCase()}
              </span>
            </p>
          </div>
        )}
      </Dialog>

      {/* Quick Generate New Representation Dialog */}
      <Dialog
        open={newRepOpen}
        onClose={() => setNewRepOpen(false)}
        title="Generate New Representation"
        description={`Select a compatible target format for ${asset.filename} (${asset.format}).`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewRepOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleStartNewRep}>
              Start Transformation
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Original canonical file remains untouched. Only compatible output
            formats are listed below.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {availableToGenerate.map((fmt) => {
              const selected = (newRepTarget || availableToGenerate[0]) === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setNewRepTarget(fmt)}
                  className={`flex items-center gap-2 rounded-md border px-3 py-2.5 text-left text-xs font-mono font-semibold transition-colors ${
                    selected
                      ? 'border-[#1E90FF] bg-blue-50/60 text-[#0B172A]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <FileTypeIcon format={fmt} size="sm" />
                  <span>{fmt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Dialog>

      {/* Version Inspection Dialog */}
      <Dialog
        open={Boolean(selectedVersionRecord)}
        onClose={() => setInspectedVersion(null)}
        title={
          selectedVersionRecord
            ? `Version v${selectedVersionRecord.version} Snapshot`
            : 'Version Snapshot'
        }
        description={asset.filename}
        footer={
          <Button
            variant="secondary"
            onClick={() => setInspectedVersion(null)}
          >
            Close
          </Button>
        }
      >
        {selectedVersionRecord && (
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Revision</dt>
              <dd className="font-mono font-semibold text-[#0B172A]">
                v{selectedVersionRecord.version}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Uploaded by</dt>
              <dd className="text-[#0B172A]">{selectedVersionRecord.uploadedBy}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Timestamp</dt>
              <dd className="font-mono text-slate-700">
                {formatDateTime(selectedVersionRecord.uploadedAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Size</dt>
              <dd className="font-mono tabular-nums text-slate-700">
                {formatBytes(selectedVersionRecord.sizeBytes)}
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">SHA-256 Checksum</dt>
              <dd className="mt-1 break-all rounded-md bg-slate-50 p-2 font-mono text-[11px] text-slate-700">
                {selectedVersionRecord.checksum}
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Change Note</dt>
              <dd className="mt-1 text-slate-700">
                {selectedVersionRecord.changeNote}
              </dd>
            </div>
          </dl>
        )}
      </Dialog>
    </div>
  );
}
