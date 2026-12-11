import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  KeyRound,
  Play,
  Terminal,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  copyTextToClipboard,
  formatCompactNumber,
  formatRelativeTime,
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

type CodeLang = 'javascript' | 'python' | 'curl';

interface EndpointSpec {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  description: string;
  getCode: (lang: CodeLang, assetId: string, jobId: string) => string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'upload_asset',
    method: 'POST',
    path: '/v1/assets',
    title: 'Upload canonical asset',
    description:
      'Store any supported source file once under an immutable permanent asset ID.',
    getCode: (lang) => {
      if (lang === 'javascript') {
        return `import { DocPool } from '@docpool/sdk';

const dp = new DocPool(process.env.DOCPOOL_API_KEY);

const asset = await dp.assets.upload({
  file: fs.createReadStream('./Enterprise_MSA_Template_2026.docx'),
  collectionId: 'col_legal',
  metadata: { department: 'legal', canonical: true },
});

console.log(asset.id); // "ast_9f3k2m8p1x"`;
      }
      if (lang === 'python') {
        return `from docpool import DocPool

dp = DocPool(api_key=os.environ["DOCPOOL_API_KEY"])

with open("Enterprise_MSA_Template_2026.docx", "rb") as f:
    asset = dp.assets.upload(
        file=f,
        collection_id="col_legal",
        metadata={"department": "legal"},
    )

print(asset.id)`;
      }
      return `curl -X POST https://api.docpool.dev/v1/assets \\
  -H "Authorization: Bearer dp_live_98a4..." \\
  -F "file=@./Enterprise_MSA_Template_2026.docx" \\
  -F "collection_id=col_legal"`;
    },
  },
  {
    id: 'get_asset',
    method: 'GET',
    path: '/v1/assets/{asset_id}',
    title: 'Retrieve asset metadata & representations',
    description:
      'Fetch permanent metadata, SHA-256 checksum, version ledger, and all ready representations.',
    getCode: (lang, assetId) => {
      if (lang === 'javascript') {
        return `const asset = await dp.assets.retrieve('${assetId}');

console.log(asset.checksum);
console.log(asset.representations.map((r) => r.format));`;
      }
      if (lang === 'python') {
        return `asset = dp.assets.retrieve("${assetId}")

print(asset.checksum)
print([r.format for r in asset.representations])`;
      }
      return `curl https://api.docpool.dev/v1/assets/${assetId} \\
  -H "Authorization: Bearer dp_live_98a4..."`;
    },
  },
  {
    id: 'create_rep',
    method: 'POST',
    path: '/v1/assets/{asset_id}/representations',
    title: 'Generate format representation',
    description:
      'Trigger an asynchronous transformation job into a compatible output format.',
    getCode: (lang, assetId) => {
      if (lang === 'javascript') {
        return `const job = await dp.assets.createRepresentation('${assetId}', {
  targetFormat: 'pdf',
  options: { profile: 'pdf-a2b', preserveMetadata: true },
});

console.log(job.id, job.status);`;
      }
      if (lang === 'python') {
        return `job = dp.assets.create_representation(
    "${assetId}",
    target_format="pdf",
    options={"profile": "pdf-a2b", "preserve_metadata": True},
)

print(job.id, job.status)`;
      }
      return `curl -X POST https://api.docpool.dev/v1/assets/${assetId}/representations \\
  -H "Authorization: Bearer dp_live_98a4..." \\
  -H "Content-Type: application/json" \\
  -d '{"target_format":"pdf","options":{"profile":"pdf-a2b"}}'`;
    },
  },
  {
    id: 'get_content',
    method: 'GET',
    path: '/v1/assets/{asset_id}/content?format=pdf',
    title: 'Fetch or sign representation content',
    description:
      'Stream any generated format directly or request a time-bound signed edge URL.',
    getCode: (lang, assetId) => {
      if (lang === 'javascript') {
        return `const signed = await dp.assets.createSignedUrl('${assetId}', {
  format: 'pdf',
  expiresIn: 3600,
  permission: 'download',
});

console.log(signed.url);`;
      }
      if (lang === 'python') {
        return `signed = dp.assets.create_signed_url(
    "${assetId}",
    format="pdf",
    expires_in=3600,
    permission="download",
)

print(signed.url)`;
      }
      return `curl -L "https://api.docpool.dev/v1/assets/${assetId}/content?format=pdf" \\
  -H "Authorization: Bearer dp_live_98a4..." \\
  -o output.pdf`;
    },
  },
  {
    id: 'get_job',
    method: 'GET',
    path: '/v1/jobs/{job_id}',
    title: 'Inspect conversion job status',
    description:
      'Poll pipeline progress, processing latency, or structured error diagnostics.',
    getCode: (lang, _assetId, jobId) => {
      if (lang === 'javascript') {
        return `const job = await dp.jobs.retrieve('${jobId}');
console.log(job.status, job.durationMs);`;
      }
      if (lang === 'python') {
        return `job = dp.jobs.retrieve("${jobId}")
print(job.status, job.duration_ms)`;
      }
      return `curl https://api.docpool.dev/v1/jobs/${jobId} \\
  -H "Authorization: Bearer dp_live_98a4..."`;
    },
  },
];

export function DevelopersPage() {
  const { state } = useFileBridge();

  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(
    ENDPOINTS[0].id
  );
  const [lang, setLang] = useState<CodeLang>('javascript');
  const [copied, setCopied] = useState(false);
  const [liveResponse, setLiveResponse] = useState<string | null>(null);

  const sampleAsset = state.assets[0];
  const sampleJob = state.jobs[0];

  const activeEndpoint =
    ENDPOINTS.find((e) => e.id === selectedEndpointId) ?? ENDPOINTS[0];

  const codeSnippet = useMemo(
    () =>
      activeEndpoint.getCode(
        lang,
        sampleAsset?.id ?? 'ast_9f3k2m8p1x',
        sampleJob?.id ?? 'job_88412f9a'
      ),
    [activeEndpoint, lang, sampleAsset, sampleJob]
  );

  const apiStats = useMemo(() => {
    const total = state.usageSeries.reduce((s, p) => s + p.apiRequests, 0);
    const failed = state.usageSeries.reduce((s, p) => s + p.failedRequests, 0);
    const avgMs = Math.round(
      state.usageSeries.reduce((s, p) => s + p.avgProcessingMs, 0) /
        Math.max(1, state.usageSeries.length)
    );
    const activeKeys = state.apiKeys.filter((k) => k.status === 'active').length;
    return {
      total,
      successRate: (((total - failed) / Math.max(1, total)) * 100).toFixed(2),
      avgMs,
      activeKeys,
    };
  }, [state.usageSeries, state.apiKeys]);

  const handleCopyCode = async () => {
    await copyTextToClipboard(codeSnippet);
    setCopied(true);
    toast.success('Copied snippet to clipboard');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleTestEndpoint = () => {
    if (!sampleAsset) return;
    let payload: unknown;
    if (activeEndpoint.id === 'upload_asset') {
      payload = {
        status: 201,
        data: {
          id: sampleAsset.id,
          filename: sampleAsset.filename,
          format: sampleAsset.format,
          size_bytes: sampleAsset.sizeBytes,
          checksum: sampleAsset.checksum,
          original_preserved: true,
        },
      };
    } else if (activeEndpoint.id === 'get_asset') {
      payload = {
        status: 200,
        data: {
          id: sampleAsset.id,
          filename: sampleAsset.filename,
          version: sampleAsset.currentVersion,
          representations: sampleAsset.representations.map((r) => ({
            format: r.format,
            status: r.status,
            size_bytes: r.sizeBytes,
          })),
        },
      };
    } else if (activeEndpoint.id === 'create_rep') {
      payload = {
        status: 202,
        data: {
          job_id: sampleJob?.id ?? 'job_88412f9a',
          asset_id: sampleAsset.id,
          target_format: 'PDF',
          status: 'queued',
        },
      };
    } else if (activeEndpoint.id === 'get_content') {
      payload = {
        status: 200,
        data: {
          asset_id: sampleAsset.id,
          format: 'PDF',
          signed_url: `https://edge.docpool.dev/v1/assets/${sampleAsset.id}/content?format=pdf&exp=1770000000&sig=dp_hmac_9a3c`,
          expires_in_seconds: 3600,
        },
      };
    } else {
      payload = {
        status: 200,
        data: sampleJob ?? { id: 'job_88412f9a', status: 'completed', duration_ms: 420 },
      };
    }

    setLiveResponse(JSON.stringify(payload, null, 2));
    toast.success(`Simulated ${activeEndpoint.method} ${activeEndpoint.path}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            API &amp; Developer Portal
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            REST v1 reference, multi-language SDK snippets, live request
            simulator, and credential overview.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/webhooks">
            <Button variant="secondary">Manage Webhooks</Button>
          </Link>
          <Link to="/api-keys">
            <Button variant="primary">
              <KeyRound className="h-3.5 w-3.5" />
              <span>Manage API Keys</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* API Stats Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Requests (14d)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
              {formatCompactNumber(apiStats.total)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Success Rate</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
              {apiStats.successRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Avg Transform Time</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
              {apiStats.avgMs}ms
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Active API Keys</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1E90FF]">
              {apiStats.activeKeys}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive REST Reference + Code Examples */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Endpoint List */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>REST API Reference</CardTitle>
            <CardDescription>
              Base URL:{' '}
              <span className="font-mono text-[#0B172A]">
                https://api.docpool.dev
              </span>
            </CardDescription>
          </CardHeader>
          <ul className="divide-y divide-slate-100">
            {ENDPOINTS.map((ep) => {
              const selected = ep.id === activeEndpoint.id;
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEndpointId(ep.id);
                      setLiveResponse(null);
                    }}
                    className={`w-full px-5 py-3.5 text-left transition-colors ${
                      selected ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          ep.method === 'POST'
                            ? 'text-[#1E90FF]'
                            : 'text-emerald-700'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="truncate font-mono text-xs font-medium text-[#0B172A]">
                        {ep.path}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {ep.description}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Right Code Example & Live Try-It */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#1E90FF]" />
                <span className="truncate">{activeEndpoint.title}</span>
              </CardTitle>
              <CardDescription className="font-mono text-[11px]">
                {activeEndpoint.method} {activeEndpoint.path}
              </CardDescription>
            </div>

            {/* Language Selector */}
            <div
              role="tablist"
              aria-label="Code example language"
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 self-start sm:self-auto"
            >
              {(
                [
                  { id: 'javascript', label: 'JavaScript' },
                  { id: 'python', label: 'Python' },
                  { id: 'curl', label: 'cURL' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={lang === item.id}
                  onClick={() => setLang(item.id)}
                  className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                    lang === item.id
                      ? 'bg-white text-[#0B172A] shadow-2xs'
                      : 'text-slate-500 hover:text-[#0B172A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="relative overflow-hidden rounded-lg bg-[#0B172A] text-slate-100">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] text-slate-400">
                <span className="font-mono uppercase">{lang}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                <code>{codeSnippet}</code>
              </pre>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Execute against your live demonstration workspace dataset
              </p>
              <Button variant="primary" size="sm" onClick={handleTestEndpoint}>
                <Play className="h-3.5 w-3.5" />
                <span>Send Test Request</span>
              </Button>
            </div>

            {liveResponse && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-700">
                    HTTP 200 OK · application/json
                  </span>
                  <span className="font-mono text-slate-400">42ms</span>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#0B172A]">
                  <code>{liveResponse}</code>
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Active Keys Summary */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Active Workspace API Keys</CardTitle>
            <CardDescription>
              Scoped bearer credentials for backend services
            </CardDescription>
          </div>
          <Link
            to="/api-keys"
            className="text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
          >
            Create or revoke keys
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-2.5">Key Name</th>
                <th className="px-3 py-2.5">Token Prefix</th>
                <th className="px-3 py-2.5">Permissions</th>
                <th className="px-3 py-2.5">Last Used</th>
                <th className="px-5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.apiKeys.map((k) => (
                <tr key={k.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-[#0B172A]">{k.name}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                    {k.prefix}
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-500">
                    {k.permissions.join(', ')}
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-500">
                    {k.lastUsedAt ? formatRelativeTime(k.lastUsedAt) : 'Never'}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <StatusIndicator status={k.status} />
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
