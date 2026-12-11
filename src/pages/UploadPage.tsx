import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  inferSourceFormatFromFilename,
  SOURCE_FORMATS,
  SourceFileFormat,
} from '../services/fileBridgeApi';
import { copyTextToClipboard, formatBytes } from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

interface QueuedUpload {
  localId: string;
  filename: string;
  sizeBytes: number;
  format: SourceFileFormat;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  generatedAssetId?: string;
  errorMessage?: string;
}

const DEMO_SAMPLE_FILES = [
  { name: 'Annual_Security_Architecture_2026.pdf', size: 8_420_000 },
  { name: 'Partner_SLA_Agreement.docx', size: 1_840_000 },
  { name: 'Customer_Cohort_Metrics.xlsx', size: 4_120_000 },
  { name: 'Product_Keynote_Demo.mp4', size: 64_200_000 },
];

export function UploadPage() {
  const navigate = useNavigate();
  const { state, api } = useFileBridge();

  const [isDragging, setIsDragging] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');
  const [queue, setQueue] = useState<QueuedUpload[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const enqueueFiles = (
    incoming: Array<{ name: string; size: number }>,
    simulateOneError = false
  ) => {
    const newEntries: QueuedUpload[] = incoming.map((f, idx) => ({
      localId: `up_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      filename: f.name,
      sizeBytes: f.size || 2_400_000,
      format: inferSourceFormatFromFilename(f.name),
      progress: 8,
      status: 'uploading',
    }));

    setQueue((prev) => [...newEntries, ...prev]);

    newEntries.forEach((entry, idx) => {
      const shouldFail = simulateOneError && idx === newEntries.length - 1 && incoming.length > 1;
      const baseDelay = idx * 180;

      window.setTimeout(() => {
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId ? { ...q, progress: 42 } : q
          )
        );
      }, baseDelay + 280);

      window.setTimeout(() => {
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId ? { ...q, progress: 78 } : q
          )
        );
      }, baseDelay + 620);

      window.setTimeout(() => {
        if (shouldFail) {
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === entry.localId
                ? {
                    ...q,
                    status: 'error',
                    progress: 78,
                    errorMessage: 'Multipart checksum mismatch — click retry to resume.',
                  }
                : q
            )
          );
          toast.error(`Upload interrupted for ${entry.filename}`);
          return;
        }

        const created = api.uploadAsset({
          filename: entry.filename,
          sizeBytes: entry.sizeBytes,
          format: entry.format,
          collectionId: selectedCollectionId || undefined,
        });

        setQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId
              ? {
                  ...q,
                  progress: 100,
                  status: 'completed',
                  generatedAssetId: created.id,
                }
              : q
          )
        );

        toast.success(`Uploaded ${entry.filename} (${created.id})`);
      }, baseDelay + 1050);
    });
  };

  const retryUpload = (localId: string) => {
    const target = queue.find((q) => q.localId === localId);
    if (!target) return;
    setQueue((prev) =>
      prev.map((q) =>
        q.localId === localId
          ? { ...q, status: 'uploading', progress: 25, errorMessage: undefined }
          : q
      )
    );
    window.setTimeout(() => {
      const created = api.uploadAsset({
        filename: target.filename,
        sizeBytes: target.sizeBytes,
        format: target.format,
        collectionId: selectedCollectionId || undefined,
      });
      setQueue((prev) =>
        prev.map((q) =>
          q.localId === localId
            ? {
                ...q,
                status: 'completed',
                progress: 100,
                generatedAssetId: created.id,
              }
            : q
        )
      );
      toast.success(`Retry succeeded: ${created.id}`);
    }, 750);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    enqueueFiles(files.map((f) => ({ name: f.name, size: f.size })));
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    enqueueFiles(files.map((f) => ({ name: f.name, size: f.size })));
    e.target.value = '';
  };

  const handleCopy = async (id: string) => {
    await copyTextToClipboard(id);
    toast.success(`Copied ${id}`);
  };

  const completedCount = queue.filter((q) => q.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Upload Files
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ingest canonical source files once to mint permanent Asset IDs ready
            for downstream transformation and signed delivery.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" onClick={() => navigate('/assets')}>
            View All Assets
          </Button>
        </div>
      </div>

      {/* Immutability Assurance Banner */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-200/80 bg-blue-50/50 px-4 py-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E90FF]" />
        <div className="text-xs leading-relaxed text-[#0B172A]">
          <span className="font-semibold">
            Original file preservation guarantee:
          </span>{' '}
          Every uploaded source file is stored immutably with SHA-256 checksum
          verification. Future format transformations are attached as separate
          representations without mutating your original asset.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dropzone Panel */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Multipart Ingestion Dropzone</CardTitle>
              <CardDescription>
                Supports {SOURCE_FORMATS.join(', ')} and compatible media
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="upload-collection"
                className="hidden text-xs text-slate-500 sm:inline"
              >
                Assign collection:
              </label>
              <select
                id="upload-collection"
                value={selectedCollectionId}
                onChange={(e) => setSelectedCollectionId(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-[#1E90FF] focus:outline-none"
              >
                <option value="">None (Workspace root)</option>
                {state.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>

          <CardContent>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors ${
                isDragging
                  ? 'border-[#1E90FF] bg-blue-50/50'
                  : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileInput}
              />

              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#1E90FF]">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[#0B172A]">
                Drag and drop files here, or browse from disk
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                Upload multiple files at once. Supported canonical formats: PDF,
                DOCX, XLSX, PPTX, EPUB, Markdown, CSV, JSON, and MP4 video.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Browse Files</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => enqueueFiles(DEMO_SAMPLE_FILES, false)}
                >
                  Simulate 4-File Batch
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => enqueueFiles(DEMO_SAMPLE_FILES.slice(0, 2), true)}
                >
                  Simulate Error &amp; Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Info Card: Ingestion Spec */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Ingestion Behavior</CardTitle>
            <CardDescription>What happens on every upload</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-slate-600">
            <div>
              <p className="font-semibold text-[#0B172A]">
                1. Permanent Asset ID
              </p>
              <p className="mt-1 leading-relaxed text-slate-500">
                DocPool mints a stable <span className="font-mono text-[#0B172A]">ast_*</span>{' '}
                identifier so your application links never break across versions.
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <p className="font-semibold text-[#0B172A]">
                2. Canonical Original Preserved
              </p>
              <p className="mt-1 leading-relaxed text-slate-500">
                Your source binary is encrypted at rest and verified via SHA-256
                before any representation pipeline runs.
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <p className="font-semibold text-[#0B172A]">
                3. REST &amp; Webhook Ready
              </p>
              <p className="mt-1 leading-relaxed text-slate-500">
                Immediately emits <span className="font-mono text-[#0B172A]">asset.uploaded</span>{' '}
                and unlocks on-demand format conversion via API or Studio.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Queue */}
      {queue.length > 0 && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>
                Upload Queue ({completedCount}/{queue.length} completed)
              </CardTitle>
              <CardDescription>
                Live multipart upload progress and generated permanent Asset IDs
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setQueue([])}
            >
              Clear queue
            </Button>
          </CardHeader>

          <ul className="divide-y divide-slate-100">
            {queue.map((item) => (
              <li
                key={item.localId}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <FileTypeIcon format={item.format} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-[#0B172A]">
                        {item.filename}
                      </p>
                      <span className="font-mono text-[11px] text-slate-400">
                        {item.format} · {formatBytes(item.sizeBytes)}
                      </span>
                    </div>

                    {item.status === 'uploading' && (
                      <div className="mt-2 flex max-w-md items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-[#1E90FF] transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          {item.progress}%
                        </span>
                      </div>
                    )}

                    {item.status === 'completed' && item.generatedAssetId && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Original preserved
                        </span>
                        <span className="text-slate-300">·</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.generatedAssetId!)}
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#0B172A] hover:text-[#1E90FF]"
                        >
                          <span>{item.generatedAssetId}</span>
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    {item.status === 'error' && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.errorMessage}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Next Actions */}
                <div className="flex shrink-0 items-center gap-2">
                  {item.status === 'completed' && item.generatedAssetId && (
                    <>
                      <Link to={`/conversions?asset=${item.generatedAssetId}`}>
                        <Button size="sm" variant="secondary">
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Transform</span>
                        </Button>
                      </Link>
                      <Link to={`/assets/${item.generatedAssetId}`}>
                        <Button size="sm" variant="navy">
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </>
                  )}
                  {item.status === 'error' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => retryUpload(item.localId)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry Upload</span>
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label={`Dismiss ${item.filename}`}
                    onClick={() =>
                      setQueue((prev) =>
                        prev.filter((q) => q.localId !== item.localId)
                      )
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-[#0B172A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
