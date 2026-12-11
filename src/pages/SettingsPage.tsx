import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, CreditCard, Settings, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { Workspace } from '../services/fileBridgeApi';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

const PLANS: Array<{
  name: Workspace['plan'];
  audience: string;
  price: string;
  storage: string;
  apiLimit: string;
  features: string[];
}> = [
  {
    name: 'Starter',
    audience: 'For early-stage teams',
    price: '$49 / mo',
    storage: '50 GB vault storage',
    apiLimit: '100,000 API requests / mo',
    features: ['All 9 canonical formats', 'Signed URL edge delivery', '2 webhook endpoints'],
  },
  {
    name: 'Growth',
    audience: 'For scaling SaaS apps',
    price: '$199 / mo',
    storage: '250 GB vault storage',
    apiLimit: '750,000 API requests / mo',
    features: ['Priority worker queues', 'Video HLS & WebM transcoding', '10 webhook endpoints'],
  },
  {
    name: 'Enterprise',
    audience: 'For mission-critical workloads',
    price: '$790 / mo',
    storage: '500 GB+ multi-region vault',
    apiLimit: '2,500,000 API requests / mo',
    features: ['Dedicated EU/US residency', 'SOC 2 & audit exports', '99.99% SLA & custom limits'],
  },
];

const INVOICES = [
  { id: 'INV-2026-12', date: 'Dec 1, 2026', amount: '$790.00', status: 'Paid' },
  { id: 'INV-2026-11', date: 'Nov 1, 2026', amount: '$790.00', status: 'Paid' },
  { id: 'INV-2026-10', date: 'Oct 1, 2026', amount: '$790.00', status: 'Paid' },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeWorkspace, api } = useFileBridge();

  const initialTab =
    searchParams.get('tab') === 'billing'
      ? 'billing'
      : searchParams.get('tab') === 'security'
        ? 'security'
        : 'general';

  const [tab, setTab] = useState<'general' | 'billing' | 'security'>(initialTab);
  const [wsName, setWsName] = useState(activeWorkspace.name);
  const [wsRegion, setWsRegion] = useState(activeWorkspace.region);
  const [defaultSignedTtl, setDefaultSignedTtl] = useState('3600');
  const [enforceHttps, setEnforceHttps] = useState(true);
  const [requireSignedUrls, setRequireSignedUrls] = useState(true);

  useEffect(() => {
    setWsName(activeWorkspace.name);
    setWsRegion(activeWorkspace.region);
  }, [activeWorkspace]);

  const switchTab = (next: 'general' | 'billing' | 'security') => {
    setTab(next);
    setSearchParams(next === 'general' ? {} : { tab: next });
  };

  const handleSaveWorkspace = () => {
    if (!wsName.trim()) {
      toast.error('Workspace name cannot be empty');
      return;
    }
    api.updateWorkspace(activeWorkspace.id, {
      name: wsName.trim(),
      region: wsRegion,
    });
    toast.success('Workspace configuration saved');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
          Settings &amp; Billing
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure workspace residency, security defaults, and subscription
          allocation for {activeWorkspace.name}.
        </p>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex items-center gap-1 border-b border-slate-200"
      >
        {(
          [
            { id: 'general', label: 'Workspace Settings', icon: Settings },
            { id: 'billing', label: 'Billing & Subscription', icon: CreditCard },
            { id: 'security', label: 'Security & Access', icon: Shield },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(item.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#1E90FF] text-[#0B172A]'
                  : 'border-transparent text-slate-500 hover:text-[#0B172A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'general' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Workspace Profile</CardTitle>
            <CardDescription>
              Primary metadata and storage region for{' '}
              <span className="font-mono">{activeWorkspace.slug}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label
                htmlFor="ws-name"
                className="block text-xs font-medium text-slate-700"
              >
                Workspace Name
              </label>
              <input
                id="ws-name"
                type="text"
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ws-region"
                className="block text-xs font-medium text-slate-700"
              >
                Default Storage Region
              </label>
              <select
                id="ws-region"
                value={wsRegion}
                onChange={(e) => setWsRegion(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
              >
                <option value="us-east-1 (Virginia)">us-east-1 (Virginia)</option>
                <option value="us-west-2 (Oregon)">us-west-2 (Oregon)</option>
                <option value="eu-central-1 (Frankfurt)">
                  eu-central-1 (Frankfurt)
                </option>
                <option value="ap-southeast-1 (Singapore)">
                  ap-southeast-1 (Singapore)
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="ws-ttl"
                className="block text-xs font-medium text-slate-700"
              >
                Default Signed URL Expiration
              </label>
              <select
                id="ws-ttl"
                value={defaultSignedTtl}
                onChange={(e) => setDefaultSignedTtl(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-[#0B172A]"
              >
                <option value="900">15 minutes</option>
                <option value="3600">1 hour</option>
                <option value="86400">24 hours</option>
              </select>
            </div>

            <div className="pt-2">
              <Button variant="primary" onClick={handleSaveWorkspace}>
                Save Workspace Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === 'billing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrent = activeWorkspace.plan === plan.name;
              return (
                <Card
                  key={plan.name}
                  className={
                    isCurrent ? 'border-[#1E90FF] ring-1 ring-[#1E90FF]/20' : ''
                  }
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{plan.name}</CardTitle>
                      {isCurrent && (
                        <span className="text-xs font-semibold text-[#1E90FF]">
                          Current plan
                        </span>
                      )}
                    </div>
                    <CardDescription>{plan.audience}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="font-mono text-2xl font-semibold tabular-nums text-[#0B172A]">
                      {plan.price}
                    </p>
                    <div className="space-y-1 border-y border-slate-100 py-3 font-mono text-xs text-slate-600">
                      <p>{plan.storage}</p>
                      <p>{plan.apiLimit}</p>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant={isCurrent ? 'secondary' : 'navy'}
                      className="w-full"
                      disabled={isCurrent}
                      onClick={() => {
                        api.updateWorkspace(activeWorkspace.id, { plan: plan.name });
                        toast.success(`Switched workspace plan to ${plan.name}`);
                      }}
                    >
                      {isCurrent ? 'Active Plan' : `Switch to ${plan.name}`}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Invoice History</CardTitle>
              <CardDescription>
                Monthly infrastructure billing statements (demonstration records)
              </CardDescription>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="px-5 py-2.5">Invoice</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {INVOICES.map((inv) => (
                    <tr key={inv.id}>
                      <td className="px-5 py-3 font-mono font-medium text-[#0B172A]">
                        {inv.id}
                      </td>
                      <td className="px-3 py-3 text-slate-500">{inv.date}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-[#0B172A]">
                        {inv.amount}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-emerald-700">
                        {inv.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'security' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Access &amp; Transport Security</CardTitle>
            <CardDescription>
              Enforce cryptographic signing and TLS delivery across all workspace
              assets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={requireSignedUrls}
                onChange={(e) => setRequireSignedUrls(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
              />
              <div>
                <p className="font-semibold text-[#0B172A]">
                  Require HMAC-signed URLs for all asset retrievals
                </p>
                <p className="mt-0.5 text-slate-500">
                  Blocks unsigned public access to canonical files and derived
                  representations.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={enforceHttps}
                onChange={(e) => setEnforceHttps(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#1E90FF]"
              />
              <div>
                <p className="font-semibold text-[#0B172A]">
                  Enforce TLS 1.3 for webhook delivery endpoints
                </p>
                <p className="mt-0.5 text-slate-500">
                  Rejects insecure HTTP webhook destinations automatically.
                </p>
              </div>
            </label>

            <div className="pt-2">
              <Button
                variant="navy"
                onClick={() => toast.success('Security policies updated')}
              >
                Save Security Controls
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
