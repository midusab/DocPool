import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Copy,
  Files,
  HardDrive,
  RefreshCw,
  Upload,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import {
  copyTextToClipboard,
  formatBytes,
  formatCompactNumber,
  formatNumber,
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
import { FileTypeIcon } from '../components/assets/FileTypeIcon';

export function OverviewPage() {
  const navigate = useNavigate();
  const { state, activeWorkspace } = useFileBridge();

  const metrics = useMemo(() => {
    const totalAssets = state.assets.length;
    const totalRepresentations = state.assets.reduce(
      (sum, a) => sum + a.representations.length,
      0
    );
    const totalStorageBytes = state.assets.reduce(
      (sum, a) =>
        sum + a.representations.reduce((rSum, r) => rSum + r.sizeBytes, 0),
      0
    );
    const totalConversions = state.usageSeries.reduce(
      (sum, pt) => sum + pt.conversions,
      0
    );
    const totalApiRequests = state.usageSeries.reduce(
      (sum, pt) => sum + pt.apiRequests,
      0
    );
    const totalFailed = state.usageSeries.reduce(
      (sum, pt) => sum + pt.failedRequests,
      0
    );
    const successRate =
      totalApiRequests > 0
        ? (((totalApiRequests - totalFailed) / totalApiRequests) * 100).toFixed(2)
        : '99.90';

    return {
      totalAssets,
      totalRepresentations,
      totalStorageBytes,
      totalConversions,
      totalApiRequests,
      successRate,
    };
  }, [state.assets, state.usageSeries]);

  const storageByFormat = useMemo(() => {
    const buckets = new Map<string, number>();
    state.assets.forEach((asset) => {
      const mb = asset.sizeBytes / (1024 * 1024);
      buckets.set(asset.format, (buckets.get(asset.format) ?? 0) + mb);
    });
    return Array.from(buckets.entries())
      .map(([format, mb]) => ({
        format,
        mb: Number(mb.toFixed(1)),
      }))
      .sort((a, b) => b.mb - a.mb)
      .slice(0, 7);
  }, [state.assets]);

  const recentAssets = state.assets.slice(0, 6);
  const recentJobs = state.jobs.slice(0, 6);

  const handleCopyId = async (id: string) => {
    await copyTextToClipboard(id);
    toast.success(`Copied ${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
              Infrastructure Overview
            </h1>
            <span className="font-mono text-[11px] text-slate-400">
              · {activeWorkspace.region} · Demonstration dataset
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Monitor assets, edge transformations, and signed API delivery.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            onClick={() => navigate('/conversions')}
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            <span>Conversion Studio</span>
          </Button>
          <Button variant="primary" onClick={() => navigate('/upload')}>
            <Upload className="h-4 w-4" />
            <span>Upload Asset</span>
          </Button>
        </div>
      </div>

      {/* 4 Primary KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Assets
              </span>
              <Files className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
                {formatNumber(metrics.totalAssets)}
              </span>
              <span className="font-mono text-xs tabular-nums text-emerald-700">
                {metrics.totalRepresentations} formats
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Canonical originals preserved immutably
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Storage Used
              </span>
              <HardDrive className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
                {formatBytes(metrics.totalStorageBytes)}
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                of 500 GB
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Originals + cached representations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Conversions (14d)
              </span>
              <RefreshCw className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
                {formatNumber(metrics.totalConversions)}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#1E90FF]">
                +14.2%
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Median render latency 648ms
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                API Requests (14d)
              </span>
              <Zap className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
                {formatCompactNumber(metrics.totalApiRequests)}
              </span>
              <span className="font-mono text-xs tabular-nums text-emerald-700">
                {metrics.successRate}% ok
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Signed URL pulls &amp; REST mutations
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Main Middle Grid: Recent Assets + Processing Activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Assets Table */}
        <Card className="xl:col-span-8">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Assets</CardTitle>
              <CardDescription>
                Permanent file records with generated format representations
              </CardDescription>
            </div>
            <Link
              to="/assets"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB] whitespace-nowrap"
            >
              <span>View all assets</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                  <th className="px-5 py-2.5">File Name</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Asset ID</th>
                  <th className="px-3 py-2.5 text-right">Size</th>
                  <th className="px-3 py-2.5">Formats</th>
                  <th className="px-3 py-2.5">Uploaded</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAssets.map((asset) => (
                  <tr
                    key={asset.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3">
                      <Link
                        to={`/assets/${asset.id}`}
                        className="flex items-center gap-2.5 font-medium text-[#0B172A] hover:text-[#1E90FF]"
                      >
                        <FileTypeIcon format={asset.format} size="sm" />
                        <span className="max-w-[200px] truncate">
                          {asset.filename}
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] font-medium text-slate-600">
                      {asset.format}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => handleCopyId(asset.id)}
                        title="Copy permanent asset ID"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 hover:text-[#1E90FF]"
                      >
                        <span>{asset.id}</span>
                        <Copy className="h-3 w-3 opacity-60" />
                      </button>
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                      {formatBytes(asset.sizeBytes)}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] tabular-nums text-slate-600">
                      {asset.representations.length} available
                    </td>
                    <td className="px-3 py-3 text-slate-500 whitespace-nowrap">
                      {formatRelativeTime(asset.uploadedAt)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusIndicator status={asset.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/assets/${asset.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0B172A] hover:text-[#1E90FF]"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Processing Activity Feed */}
        <Card className="xl:col-span-4">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Processing Activity</CardTitle>
              <CardDescription>Recent format transformation jobs</CardDescription>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB] whitespace-nowrap"
            >
              <span>All jobs</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <ul className="divide-y divide-slate-100">
            {recentJobs.map((job) => (
              <li
                key={job.id}
                className="flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/assets/${job.assetId}`}
                    className="block truncate text-xs font-medium text-[#0B172A] hover:text-[#1E90FF]"
                  >
                    {job.assetFilename}
                  </Link>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                    <span>{job.sourceFormat}</span>
                    <ArrowRight className="h-3 w-3 text-slate-300" />
                    <span className="font-semibold text-[#0B172A]">
                      {job.targetFormat}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {job.durationMs
                        ? `${job.durationMs}ms`
                        : `${job.progress}%`}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <StatusIndicator status={job.status} />
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    {formatRelativeTime(job.completedAt ?? job.startedAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Bottom Analytics Row: API Activity + Storage Analytics */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* API Activity Visualization */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>API Activity</CardTitle>
              <CardDescription>
                14-day REST requests &amp; signed URL deliveries ({metrics.successRate}% success rate)
              </CardDescription>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-medium text-[#1E90FF] hover:text-[#1076DB] whitespace-nowrap"
            >
              Detailed analytics
            </Link>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={state.usageSeries}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fbApiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E90FF" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1E90FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="apiRequests"
                    name="API Requests"
                    stroke="#1E90FF"
                    strokeWidth={2}
                    fill="url(#fbApiGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Storage Analytics Visualization */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Storage Analytics</CardTitle>
              <CardDescription>Canonical source footprint by format (MB)</CardDescription>
            </div>
            <Link
              to="/storage"
              className="text-xs font-medium text-[#1E90FF] hover:text-[#1076DB] whitespace-nowrap"
            >
              Manage storage
            </Link>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={storageByFormat}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="format"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`${value} MB`, 'Source Storage']}
                  />
                  <Bar
                    dataKey="mb"
                    fill="#0B172A"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
