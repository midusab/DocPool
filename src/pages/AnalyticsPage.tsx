import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFileBridge } from '../context/FileBridgeContext';
import { formatCompactNumber, formatNumber } from '../lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

export function AnalyticsPage() {
  const { state } = useFileBridge();
  const [range, setRange] = useState<'7d' | '14d'>('14d');

  const series = useMemo(() => {
    return range === '7d'
      ? state.usageSeries.slice(-7)
      : state.usageSeries;
  }, [state.usageSeries, range]);

  const totals = useMemo(() => {
    const apiRequests = series.reduce((s, p) => s + p.apiRequests, 0);
    const failedRequests = series.reduce((s, p) => s + p.failedRequests, 0);
    const conversions = series.reduce((s, p) => s + p.conversions, 0);
    const bandwidthGb = series.reduce((s, p) => s + p.bandwidthGb, 0);
    const latestStorageGb = series[series.length - 1]?.storageGb ?? 0;
    const avgProcessingMs = Math.round(
      series.reduce((s, p) => s + p.avgProcessingMs, 0) / Math.max(1, series.length)
    );
    return {
      apiRequests,
      failedRequests,
      successRate: (
        ((apiRequests - failedRequests) / Math.max(1, apiRequests)) *
        100
      ).toFixed(2),
      conversions,
      bandwidthGb: bandwidthGb.toFixed(1),
      latestStorageGb: latestStorageGb.toFixed(1),
      avgProcessingMs,
    };
  }, [series]);

  return (
    <div className="space-y-6">
      {/* Header + Window Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Usage &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor API throughput, error rates, transformation volume, storage
            growth, bandwidth, and pipeline latency.
          </p>
        </div>

        <div
          role="group"
          aria-label="Analytics time window"
          className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-0.5 self-start sm:self-auto"
        >
          {(['7d', '14d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-sm px-3 py-1 text-xs font-medium transition-colors ${
                range === r
                  ? 'bg-[#0B172A] text-white'
                  : 'text-slate-600 hover:text-[#0B172A]'
              }`}
            >
              Last {r === '7d' ? '7 days' : '14 days'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">API Requests</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0B172A]">
              {formatCompactNumber(totals.apiRequests)}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-emerald-700">
              {totals.successRate}% success
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Failed Requests</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-red-600">
              {formatNumber(totals.failedRequests)}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              4xx &amp; 5xx responses
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Conversions</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0B172A]">
              {formatNumber(totals.conversions)}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#1E90FF]">
              All formats
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Bandwidth</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0B172A]">
              {totals.bandwidthGb} GB
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              Edge signed egress
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Avg Processing</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0B172A]">
              {totals.avgProcessingMs}ms
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              {totals.latestStorageGb} GB stored
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* API Requests & Failures */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>API Requests &amp; Reliability</CardTitle>
            <CardDescription>
              Daily successful requests vs. failed requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={series}
                  margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="anaApiFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E90FF" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#1E90FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={{ borderColor: '#E2E8F0', borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="apiRequests" name="Successful Requests" stroke="#1E90FF" strokeWidth={2} fill="url(#anaApiFill)" />
                  <Line type="monotone" dataKey="failedRequests" name="Failed Requests" stroke="#DC2626" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Conversion Volume */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Conversion Volume</CardTitle>
            <CardDescription>Daily format transformations completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderColor: '#E2E8F0', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="conversions" name="Conversions" fill="#0B172A" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Storage & Bandwidth */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Storage &amp; Bandwidth Consumption (GB)</CardTitle>
            <CardDescription>
              Cumulative stored GB vs. daily signed CDN egress GB
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderColor: '#E2E8F0', borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="storageGb" name="Storage (GB)" stroke="#0B172A" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="bandwidthGb" name="Bandwidth (GB)" stroke="#1E90FF" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Processing Time */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Average Processing Time (ms)</CardTitle>
            <CardDescription>
              End-to-end transformation worker latency trend
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="anaLatencyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0B172A" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#0B172A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderColor: '#E2E8F0', borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="avgProcessingMs" name="Avg Latency (ms)" stroke="#0B172A" strokeWidth={2} fill="url(#anaLatencyFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
