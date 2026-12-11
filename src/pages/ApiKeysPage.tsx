import { useState } from 'react';
import { Check, Copy, KeyRound, Plus, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { ApiKeyRecord } from '../services/fileBridgeApi';
import {
  copyTextToClipboard,
  formatNumber,
  formatRelativeTime,
  formatShortDate,
} from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { StatusIndicator } from '../components/ui/StatusIndicator';

const ALL_PERMISSIONS: Array<{
  id: ApiKeyRecord['permissions'][number];
  label: string;
}> = [
  { id: 'assets:read', label: 'assets:read — Retrieve metadata & status' },
  { id: 'assets:write', label: 'assets:write — Upload & delete assets' },
  {
    id: 'representations:create',
    label: 'representations:create — Trigger conversion jobs',
  },
  { id: 'signed_urls:issue', label: 'signed_urls:issue — Mint edge access URLs' },
];

export function ApiKeysPage() {
  const { state, api } = useFileBridge();

  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [environment, setEnvironment] = useState<'live' | 'test'>('live');
  const [selectedPerms, setSelectedPerms] = useState<ApiKeyRecord['permissions']>([
    'assets:read',
    'assets:write',
    'representations:create',
    'signed_urls:issue',
  ]);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const togglePerm = (perm: ApiKeyRecord['permissions'][number]) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreateKey = () => {
    if (!keyName.trim()) {
      toast.error('Enter a descriptive name for the API key');
      return;
    }
    if (selectedPerms.length === 0) {
      toast.error('Select at least one permission scope');
      return;
    }
    const { fullSecret } = api.createApiKey({
      name: keyName,
      environment,
      permissions: selectedPerms,
    });
    setRevealedSecret(fullSecret);
    setKeyName('');
    toast.success('Created new API key');
  };

  const handleCopySecret = async () => {
    if (!revealedSecret) return;
    await copyTextToClipboard(revealedSecret);
    setCopiedSecret(true);
    toast.success('API key copied to clipboard');
    window.setTimeout(() => setCopiedSecret(false), 1800);
  };

  const handleRevoke = (record: ApiKeyRecord) => {
    api.revokeApiKey(record.id);
    toast.info(`Revoked API key "${record.name}"`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            API Keys
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, scope, and revoke bearer API keys for server-to-server
            integrations.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setRevealedSecret(null);
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Create API Key</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-2.5">Name</th>
                <th className="px-3 py-2.5">Key Prefix</th>
                <th className="px-3 py-2.5">Permissions</th>
                <th className="px-3 py-2.5 text-right">Requests (30d)</th>
                <th className="px-3 py-2.5">Last Used</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.apiKeys.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                      <div>
                        <p className="font-medium text-[#0B172A]">{record.name}</p>
                        <p className="font-mono text-[10px] text-slate-400">
                          Created {formatShortDate(record.createdAt)} ·{' '}
                          {record.environment}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[11px] text-slate-600">
                    {record.prefix}
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="max-w-[240px] font-mono text-[11px] text-slate-500">
                      {record.permissions.join(' · ')}
                    </p>
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono tabular-nums text-slate-700">
                    {formatNumber(record.requests30d)}
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[11px] text-slate-500">
                    {record.lastUsedAt
                      ? formatRelativeTime(record.lastUsedAt)
                      : 'Never used'}
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusIndicator status={record.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {record.status === 'active' ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRevoke(record)}
                      >
                        Revoke
                      </Button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Revoked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Key Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setRevealedSecret(null);
        }}
        title={revealedSecret ? 'Save Your New Secret Key' : 'Create API Key'}
        description={
          revealedSecret
            ? 'This full token is displayed once. Store it securely in your secret manager.'
            : 'Assign minimal required scopes for your service or environment.'
        }
        footer={
          revealedSecret ? (
            <Button
              variant="navy"
              onClick={() => {
                setCreateOpen(false);
                setRevealedSecret(null);
              }}
            >
              Done
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleCreateKey}>
                Generate Key
              </Button>
            </>
          )
        }
      >
        {revealedSecret ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                You will not be able to view this token again after closing this
                dialog.
              </span>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="break-all font-mono text-xs font-medium text-[#0B172A]">
                {revealedSecret}
              </p>
            </div>
            <Button
              variant="secondary"
              className="w-full"
              onClick={handleCopySecret}
            >
              {copiedSecret ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedSecret ? 'Copied Secret Key' : 'Copy Secret Key'}</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="key-name"
                className="block text-xs font-medium text-slate-700"
              >
                Key Name
              </label>
              <input
                id="key-name"
                type="text"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g., Document Ingestion Worker"
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="key-env"
                className="block text-xs font-medium text-slate-700"
              >
                Environment
              </label>
              <select
                id="key-env"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as 'live' | 'test')}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
              >
                <option value="live">Live (dp_live_*)</option>
                <option value="test">Test / Sandbox (dp_test_*)</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-700">
                Permission Scopes
              </p>
              <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50/50 p-3">
                {ALL_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.id}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPerms.includes(perm.id)}
                      onChange={() => togglePerm(perm.id)}
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
                    />
                    <span className="font-mono text-[11px]">{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
