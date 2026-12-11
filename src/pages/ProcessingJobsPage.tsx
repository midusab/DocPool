import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { JobStatus } from '../services/fileBridgeApi';
import { formatDateTime } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusIndicator } from '../components/ui/StatusIndicator';

export function ProcessingJobsPage() {
  const { state, api } = useFileBridge();
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.jobs.filter((job) => {
      if (statusFilter !== 'all' && job.status !== statusFilter) return false;
      if (q) {
        return (
          job.id.toLowerCase().includes(q) ||
          job.assetFilename.toLowerCase().includes(q) ||
          job.targetFormat.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.jobs, statusFilter, query]);

  const counts = useMemo(() => {
    return {
      all: state.jobs.length,
      processing: state.jobs.filter(
        (j) => j.status === 'processing' || j.status === 'queued'
      ).length,
      completed: state.jobs.filter((j) => j.status === 'completed').length,
      failed: state.jobs.filter((j) => j.status === 'failed').length,
    };
  }, [state.jobs]);

  const handleRetry = (jobId: string) => {
    const newJob = api.retryJob(jobId);
    if (newJob) {
      toast.info(`Queued retry job ${newJob.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Processing Jobs
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Asynchronous format conversion, text extraction, and video transcode
            pipeline queue.
          </p>
        </div>
        <Link to="/conversions">
          <Button variant="primary">New Conversion Job</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'processing', label: `Active (${counts.processing})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
                { id: 'failed', label: `Failed (${counts.failed})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#0B172A] shadow-2xs'
                    : 'text-slate-500 hover:text-[#0B172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search job ID or filename..."
              className="h-8.5 w-full rounded-md border border-slate-200 bg-white pl-8.5 pr-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
            />
          </div>
        </div>
      </Card>

      {/* Jobs Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-2.5">Job ID</th>
                <th className="px-3 py-2.5">Asset</th>
                <th className="px-3 py-2.5">Transformation</th>
                <th className="px-3 py-2.5">Progress</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Started</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono text-[11px] text-slate-600">
                    {job.id}
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      to={`/assets/${job.assetId}`}
                      className="block max-w-[220px] truncate font-medium text-[#0B172A] hover:text-[#1E90FF]"
                    >
                      {job.assetFilename}
                    </Link>
                    {job.errorMessage && (
                      <p className="mt-0.5 max-w-[260px] truncate text-[11px] text-red-600">
                        {job.errorMessage}
                      </p>
                    )}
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
                  <td className="w-36 px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            job.status === 'failed'
                              ? 'bg-red-500'
                              : job.status === 'completed'
                                ? 'bg-emerald-600'
                                : 'bg-[#1E90FF]'
                          }`}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] tabular-nums text-slate-500">
                        {job.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <StatusIndicator status={job.status} />
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {formatDateTime(job.startedAt)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {job.status === 'failed' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRetry(job.id)}
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Retry</span>
                      </Button>
                    ) : (
                      <Link
                        to={`/assets/${job.assetId}`}
                        className="text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
                      >
                        View asset
                      </Link>
                    )}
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
