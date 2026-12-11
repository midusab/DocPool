import { useState } from 'react';
import { Copy, Plus, Send, Webhook } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { copyTextToClipboard, formatRelativeTime } from '../lib/utils';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { StatusIndicator } from '../components/ui/StatusIndicator';

const WEBHOOK_EVENTS = [
  'asset.uploaded',
  'asset.deleted',
  'representation.completed',
  'representation.failed',
  'signed_url.created',
];

export function WebhooksPage() {
  const { state, api } = useFileBridge();

  const [addOpen, setAddOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [events, setEvents] = useState<string[]>([
    'asset.uploaded',
    'representation.completed',
    'representation.failed',
  ]);

  const toggleEvent = (ev: string) => {
    setEvents((prev) =>
      prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev]
    );
  };

  const handleCreate = () => {
    if (!url.trim().startsWith('http')) {
      toast.error('Enter a valid HTTPS webhook endpoint URL');
      return;
    }
    if (events.length === 0) {
      toast.error('Subscribe to at least one event');
      return;
    }
    api.createWebhook({ url, description, events });
    toast.success('Webhook endpoint registered');
    setUrl('');
    setDescription('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            Webhooks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Receive HMAC-SHA256 signed event notifications when assets upload or
            representations finish processing.
          </p>
        </div>
        <Button variant="primary" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Endpoint</span>
        </Button>
      </div>

      <div className="space-y-4">
        {state.webhooks.map((wh) => (
          <Card key={wh.id}>
            <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Webhook className="h-4 w-4 shrink-0 text-[#1E90FF]" />
                  <CardTitle className="truncate font-mono text-xs sm:text-sm">
                    {wh.url}
                  </CardTitle>
                  <StatusIndicator status={wh.status} />
                </div>
                <CardDescription className="mt-1">
                  {wh.description} · Delivery success:{' '}
                  <span className="font-mono text-slate-700">
                    {wh.successRate}%
                  </span>
                </CardDescription>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    api.sendTestWebhook(wh.id);
                    toast.success(`Delivered test event to ${wh.url} (HTTP 200)`);
                  }}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Test Event</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    api.toggleWebhookStatus(wh.id);
                    toast.info(
                      wh.status === 'active'
                        ? 'Webhook paused'
                        : 'Webhook resumed'
                    );
                  }}
                >
                  {wh.status === 'active' ? 'Pause' : 'Resume'}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-500">Subscribed events:</span>
                  <span className="font-mono text-[11px] font-medium text-[#0B172A]">
                    {wh.events.join(' · ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await copyTextToClipboard(wh.signingSecret);
                    toast.success('Copied webhook signing secret');
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1E90FF] hover:text-[#1076DB]"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy signing secret</span>
                </button>
              </div>

              {wh.recentDeliveries.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] font-medium text-slate-500">
                    Recent deliveries
                  </p>
                  <div className="divide-y divide-slate-100 rounded-md border border-slate-100">
                    {wh.recentDeliveries.slice(0, 4).map((del) => (
                      <div
                        key={del.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          <span className="font-semibold text-emerald-700">
                            {del.httpStatus}
                          </span>
                          <span className="text-[#0B172A]">{del.event}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
                          <span className="tabular-nums">{del.latencyMs}ms</span>
                          <span>{formatRelativeTime(del.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Webhook Endpoint"
        description="Configure an HTTPS listener to receive signed DocPool lifecycle events."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Save Endpoint
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="wh-url"
              className="block text-xs font-medium text-slate-700"
            >
              Endpoint URL
            </label>
            <input
              id="wh-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.yourapp.com/webhooks/docpool"
              className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 font-mono text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="wh-desc"
              className="block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <input
              id="wh-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Notify document indexing service"
              className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-700">
              Events to subscribe
            </p>
            <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50/50 p-3">
              {WEBHOOK_EVENTS.map((ev) => (
                <label
                  key={ev}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={events.includes(ev)}
                    onChange={() => toggleEvent(ev)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                  />
                  <span className="font-mono text-[11px]">{ev}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
