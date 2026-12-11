import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Loader2,
  Play,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  getCompatibleFormats,
  getFormatMeta,
  TargetRepresentationFormat,
} from '../services/fileBridgeApi';
import { formatBytes, formatRelativeTime } from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

export function ConversionsPage() {
  const [searchParams] = useSearchParams();
  const { state, api } = useFileBridge();

  const initialAssetId =
    searchParams.get('asset') &&
    state.assets.some((a) => a.id === searchParams.get('asset'))
      ? (searchParams.get('asset') as string)
      : (state.assets[0]?.id ?? '');

  const [assetQuery, setAssetQuery] = useState('');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(initialAssetId);
  const [selectedTarget, setSelectedTarget] = useState<TargetRepresentationFormat | ''>('');

  // Format-aware conversion options
  const [preserveMetadata, setPreserveMetadata] = useState(true);
  const [enableOcr, setEnableOcr] = useState(false);
  const [pdfArchival, setPdfArchival] = useState<'standard' | 'pdf-a2b'>('standard');
  const [videoPreset, setVideoPreset] = useState<'1080p' | '720p' | 'adaptive'>('adaptive');
  const [jsonSchemaMode, setJsonSchemaMode] = useState<'structured' | 'flat'>('structured');

  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const selectedAsset = useMemo(
    () => state.assets.find((a) => a.id === selectedAssetId) ?? state.assets[0] ?? null,
    [state.assets, selectedAssetId]
  );

  const compatibleFormats = useMemo(
    () => (selectedAsset ? getCompatibleFormats(selectedAsset.format) : []),
    [selectedAsset]
  );

  useEffect(() => {
    if (
      compatibleFormats.length > 0 &&
      (!selectedTarget || !compatibleFormats.includes(selectedTarget))
    ) {
      setSelectedTarget(compatibleFormats[0]);
    }
  }, [compatibleFormats, selectedTarget]);

  const filteredAssets = useMemo(() => {
    const q = assetQuery.trim().toLowerCase();
    if (!q) return state.assets;
    return state.assets.filter(
      (a) =>
        a.filename.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.format.toLowerCase().includes(q)
    );
  }, [state.assets, assetQuery]);

  const activeJob = useMemo(
    () => state.jobs.find((j) => j.id === activeJobId) ?? null,
    [state.jobs, activeJobId]
  );

  const buildOptionsSummary = (): string => {
    if (!selectedAsset || !selectedTarget) return 'Standard pipeline';
    if (selectedAsset.format === 'MP4') {
      return `${videoPreset} bitrate ladder · ${preserveMetadata ? 'Preserve EXIF/ID3' : 'Strip metadata'}`;
    }
    if (selectedTarget === 'PDF') {
      return `${pdfArchival === 'pdf-a2b' ? 'PDF/A-2b archival' : 'Standard PDF 1.7'} · ${
        preserveMetadata ? 'Embedded fonts' : 'Compact'
      }`;
    }
    if (selectedTarget === 'JSON') {
      return `${jsonSchemaMode === 'structured' ? 'Hierarchical schema' : 'Flattened rows'} · UTF-8`;
    }
    return `${enableOcr ? 'OCR enabled' : 'Native parser'} · ${
      preserveMetadata ? 'Preserve metadata' : 'Clean body'
    }`;
  };

  const handleStartConversion = () => {
    if (!selectedAsset || !selectedTarget) return;
    const job = api.startConversionJob({
      assetId: selectedAsset.id,
      targetFormat: selectedTarget,
      optionsSummary: buildOptionsSummary(),
      onComplete: (completedJob) => {
        toast.success(
          `Completed ${completedJob.sourceFormat} → ${completedJob.targetFormat} (${completedJob.durationMs}ms)`
        );
      },
    });
    if (job) {
      setActiveJobId(job.id);
      toast.info(`Started job ${job.id}`);
    }
  };

  const completedRepresentation = useMemo(() => {
    if (!activeJob || activeJob.status !== 'completed' || !selectedAsset) return null;
    return (
      selectedAsset.representations.find(
        (r) => r.format === activeJob.targetFormat && r.status === 'ready'
      ) ?? null
    );
  }, [activeJob, selectedAsset]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Conversion Studio
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate format-compatible representations from any canonical asset
            without altering the original file.
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="secondary">View All Processing Jobs</Button>
        </Link>
      </div>

      {/* 3-Column Interactive Studio */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Step 1: Select Source Asset */}
        <Card className="flex flex-col xl:col-span-4">
          <CardHeader>
            <CardTitle>1. Select Source Asset</CardTitle>
            <CardDescription>
              Choose a canonical file stored in this workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={assetQuery}
                onChange={(e) => setAssetQuery(e.target.value)}
                placeholder="Search assets..."
                aria-label="Search source assets"
                className="h-8.5 w-full rounded-md border border-slate-200 bg-white pl-8.5 pr-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
              />
            </div>

            <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {filteredAssets.map((asset) => {
                const selected = selectedAsset?.id === asset.id;
                return (
                  <li key={asset.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAssetId(asset.id);
                        setActiveJobId(null);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'border-[#1E90FF] bg-blue-50/50'
                          : 'border-slate-200/80 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <FileTypeIcon format={asset.format} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#0B172A]">
                          {asset.filename}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">
                          {asset.id} · {asset.format} · {formatBytes(asset.sizeBytes)}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Step 2 & 3: Output Format + Options */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>2. Target Format &amp; Pipeline Options</CardTitle>
            <CardDescription>
              Showing only formats compatible with{' '}
              <span className="font-mono font-semibold text-[#0B172A]">
                {selectedAsset?.format ?? '—'}
              </span>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Compatible Target Formats Grid */}
            <div>
              <p className="mb-2 text-xs font-medium text-slate-700">
                Compatible output representations
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {compatibleFormats.map((fmt) => {
                  const isSelected = selectedTarget === fmt;
                  const alreadyExists = selectedAsset?.representations.some(
                    (r) => r.format === fmt && r.status === 'ready'
                  );
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setSelectedTarget(fmt)}
                      className={`flex flex-col rounded-md border p-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#1E90FF] bg-blue-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-semibold text-[#0B172A]">
                          {fmt}
                        </span>
                        {alreadyExists && (
                          <span className="text-[10px] font-medium text-emerald-700">
                            Cached
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 truncate text-[10px] text-slate-500">
                        {getFormatMeta(fmt).label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Options based on source/target */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-700">
                Conversion configuration
              </p>

              {selectedAsset?.format === 'MP4' && (
                <div>
                  <label
                    htmlFor="video-preset"
                    className="block text-xs text-slate-600"
                  >
                    Encoding profile
                  </label>
                  <select
                    id="video-preset"
                    value={videoPreset}
                    onChange={(e) =>
                      setVideoPreset(
                        e.target.value as '1080p' | '720p' | 'adaptive'
                      )
                    }
                    className="mt-1 h-8.5 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
                  >
                    <option value="adaptive">Adaptive Bitrate (1080p / 720p / 480p)</option>
                    <option value="1080p">High Definition 1080p60</option>
                    <option value="720p">Balanced Web 720p30</option>
                  </select>
                </div>
              )}

              {selectedTarget === 'PDF' && (
                <div>
                  <label
                    htmlFor="pdf-standard"
                    className="block text-xs text-slate-600"
                  >
                    PDF compliance profile
                  </label>
                  <select
                    id="pdf-standard"
                    value={pdfArchival}
                    onChange={(e) =>
                      setPdfArchival(e.target.value as 'standard' | 'pdf-a2b')
                    }
                    className="mt-1 h-8.5 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
                  >
                    <option value="standard">PDF 1.7 (Web &amp; Print balanced)</option>
                    <option value="pdf-a2b">PDF/A-2b (Long-term legal archival)</option>
                  </select>
                </div>
              )}

              {selectedTarget === 'JSON' && (
                <div>
                  <label
                    htmlFor="json-mode"
                    className="block text-xs text-slate-600"
                  >
                    JSON extraction schema
                  </label>
                  <select
                    id="json-mode"
                    value={jsonSchemaMode}
                    onChange={(e) =>
                      setJsonSchemaMode(e.target.value as 'structured' | 'flat')
                    }
                    className="mt-1 h-8.5 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
                  >
                    <option value="structured">Structured sections &amp; tables</option>
                    <option value="flat">Flat key-value records</option>
                  </select>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveMetadata}
                    onChange={(e) => setPreserveMetadata(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                  />
                  <span>Preserve document metadata &amp; author tags</span>
                </label>
                {selectedAsset?.format === 'PDF' && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableOcr}
                      onChange={(e) => setEnableOcr(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                    />
                    <span>Enable OCR fallback for scanned pages</span>
                  </label>
                )}
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full"
              disabled={!selectedAsset || !selectedTarget || activeJob?.status === 'processing'}
              onClick={handleStartConversion}
            >
              {activeJob?.status === 'processing' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing {selectedTarget}...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>
                    Start Conversion ({selectedAsset?.format} → {selectedTarget})
                  </span>
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Step 4: Live Execution & Output Preview */}
        <Card className="flex flex-col xl:col-span-3">
          <CardHeader>
            <CardTitle>3. Live Pipeline Output</CardTitle>
            <CardDescription>Real-time job progress &amp; result</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between space-y-4">
            {activeJob ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#0B172A]">
                      {activeJob.id}
                    </span>
                    <StatusIndicator status={activeJob.status} />
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-mono font-semibold text-[#0B172A]">
                      <span>{activeJob.sourceFormat}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#1E90FF]" />
                      <span>{activeJob.targetFormat}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {activeJob.optionsSummary}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Pipeline progress</span>
                      <span className="font-mono tabular-nums">
                        {activeJob.progress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full transition-all duration-300 ${
                          activeJob.status === 'completed'
                            ? 'bg-emerald-600'
                            : 'bg-[#1E90FF]'
                        }`}
                        style={{ width: `${activeJob.progress}%` }}
                      />
                    </div>
                  </div>

                  {completedRepresentation && (
                    <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Representation attached</span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-emerald-700">
                        {formatBytes(completedRepresentation.sizeBytes)} ·{' '}
                        {activeJob.durationMs}ms
                      </p>
                    </div>
                  )}
                </div>

                {selectedAsset && completedRepresentation && (
                  <div className="space-y-2 pt-2">
                    <Link to={`/assets/${selectedAsset.id}`} className="block">
                      <Button variant="navy" className="w-full" size="sm">
                        <span>Inspect &amp; Sign URL</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      className="w-full"
                      size="sm"
                      onClick={() => {
                        const blob = new Blob(
                          [completedRepresentation.previewSnippet],
                          { type: 'text/plain' }
                        );
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${selectedAsset.filename.replace(/\.[^.]+$/, '')}.${completedRepresentation.format.toLowerCase()}`;
                        a.click();
                        URL.revokeObjectURL(url);
                        toast.success(`Downloaded ${completedRepresentation.format}`);
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download {completedRepresentation.format}</span>
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                <p className="text-xs font-medium text-[#0B172A]">
                  Ready to transform
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Select a source asset and target representation, then start
                  processing to track live execution here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Processing History Table */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Processing History</CardTitle>
            <CardDescription>
              Recent format conversions across your workspace
            </CardDescription>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {state.jobs.length} jobs
          </span>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-2.5">Job ID</th>
                <th className="px-3 py-2.5">Asset</th>
                <th className="px-3 py-2.5">Pipeline</th>
                <th className="px-3 py-2.5">Configuration</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Duration</th>
                <th className="px-5 py-2.5 text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.jobs.slice(0, 8).map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono text-[11px] text-slate-600">
                    {job.id}
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      to={`/assets/${job.assetId}`}
                      className="max-w-[210px] truncate block font-medium text-[#0B172A] hover:text-[#1E90FF]"
                    >
                      {job.assetFilename}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                      <span className="text-slate-500">{job.sourceFormat}</span>
                      <ArrowRight className="h-3 w-3 text-slate-300" />
                      <span className="font-semibold text-[#0B172A]">
                        {job.targetFormat}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-500">
                    {job.optionsSummary}
                  </td>
                  <td className="px-3 py-3">
                    <StatusIndicator status={job.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                    {job.durationMs ? `${job.durationMs}ms` : `${job.progress}%`}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(job.completedAt ?? job.startedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
