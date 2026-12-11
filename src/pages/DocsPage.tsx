import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, KeyRound, ShieldCheck } from 'lucide-react';
import {
  getCompatibleFormats,
  SOURCE_FORMATS,
} from '../services/fileBridgeApi';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

export function DocsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
            DocPool Documentation
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Integration guides, SDK references, and format compatibility matrix.
          </p>
        </div>
        <Link to="/developers">
          <Button variant="primary">
            <Code2 className="h-4 w-4" />
            <span>Open Interactive API Portal</span>
          </Button>
        </Link>
      </div>

      {/* Quickstart Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <BookOpen className="h-4 w-4 text-[#1E90FF]" />
            <CardTitle className="mt-2">1. Install the SDK</CardTitle>
            <CardDescription>Node.js, TypeScript, and Python clients</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="rounded-md bg-[#0B172A] p-3 font-mono text-xs text-slate-100 overflow-x-auto">
              <code>npm install @docpool/sdk</code>
            </pre>
            <Link
              to="/developers"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
            >
              <span>Explore REST endpoints</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <KeyRound className="h-4 w-4 text-[#1E90FF]" />
            <CardTitle className="mt-2">2. Authenticate Requests</CardTitle>
            <CardDescription>Scoped live &amp; test bearer keys</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="rounded-md bg-[#0B172A] p-3 font-mono text-xs text-slate-100 overflow-x-auto">
              <code>Authorization: Bearer dp_live_...</code>
            </pre>
            <Link
              to="/api-keys"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
            >
              <span>Create an API key</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <ShieldCheck className="h-4 w-4 text-[#1E90FF]" />
            <CardTitle className="mt-2">3. Mint Signed URLs</CardTitle>
            <CardDescription>Time-bound HMAC edge delivery</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="rounded-md bg-[#0B172A] p-3 font-mono text-xs text-slate-100 overflow-x-auto">
              <code>GET /v1/assets/:id/content?format=pdf</code>
            </pre>
            <Link
              to="/assets"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1E90FF] hover:text-[#1076DB]"
            >
              <span>Try on a live asset</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Format Compatibility Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Format Transformation Matrix</CardTitle>
          <CardDescription>
            Canonical source formats and their supported target representations
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-2.5">Canonical Source</th>
                <th className="px-5 py-2.5">Compatible Output Representations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SOURCE_FORMATS.map((fmt) => (
                <tr key={fmt}>
                  <td className="px-5 py-3 font-mono font-semibold text-[#0B172A]">
                    {fmt}
                  </td>
                  <td className="px-5 py-3 font-mono text-slate-600">
                    {getCompatibleFormats(fmt).join('  ·  ')}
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
