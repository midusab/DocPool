import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export type InfrastructureStatus =
  | 'ready'
  | 'completed'
  | 'active'
  | 'processing'
  | 'queued'
  | 'failed'
  | 'revoked'
  | 'paused';

const STATUS_META: Record<
  InfrastructureStatus,
  { label: string; textClass: string; icon: 'check' | 'spin' | 'clock' | 'error' | 'muted' }
> = {
  ready: { label: 'Ready', textClass: 'text-emerald-700', icon: 'check' },
  completed: { label: 'Completed', textClass: 'text-emerald-700', icon: 'check' },
  active: { label: 'Active', textClass: 'text-emerald-700', icon: 'check' },
  processing: { label: 'Processing', textClass: 'text-[#1E90FF]', icon: 'spin' },
  queued: { label: 'Queued', textClass: 'text-amber-700', icon: 'clock' },
  failed: { label: 'Failed', textClass: 'text-red-600', icon: 'error' },
  revoked: { label: 'Revoked', textClass: 'text-slate-400', icon: 'muted' },
  paused: { label: 'Paused', textClass: 'text-amber-700', icon: 'clock' },
};

interface StatusIndicatorProps {
  status: InfrastructureStatus;
  label?: string;
  className?: string;
}

export function StatusIndicator({
  status,
  label,
  className,
}: StatusIndicatorProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap',
        meta.textClass,
        className
      )}
    >
      {meta.icon === 'check' && (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {meta.icon === 'spin' && (
        <Loader2
          className="h-3.5 w-3.5 shrink-0 animate-spin"
          aria-hidden="true"
        />
      )}
      {meta.icon === 'clock' && (
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {meta.icon === 'error' && (
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {meta.icon === 'muted' && (
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{label ?? meta.label}</span>
    </span>
  );
}
