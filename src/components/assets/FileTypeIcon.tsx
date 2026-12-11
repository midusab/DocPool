import {
  BookOpen,
  FileCode2,
  FileJson2,
  FileSpreadsheet,
  FileText,
  Film,
  Music,
  Presentation,
  Radio,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import {
  SourceFileFormat,
  TargetRepresentationFormat,
} from '../../services/fileBridgeApi';

interface FileTypeIconProps {
  format: SourceFileFormat | TargetRepresentationFormat;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const FORMAT_STYLE: Record<
  TargetRepresentationFormat,
  { bg: string; text: string; border: string }
> = {
  PDF: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200/80' },
  DOCX: { bg: 'bg-blue-50', text: 'text-[#1076DB]', border: 'border-blue-200/80' },
  XLSX: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200/80' },
  PPTX: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200/80' },
  EPUB: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200/80' },
  MD: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
  CSV: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200/80' },
  JSON: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200/80' },
  HTML: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200/80' },
  TXT: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' },
  MP4: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200/80' },
  WEBM: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200/80' },
  MP3: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200/80' },
  HLS: { bg: 'bg-fuchsia-50', text: 'text-fuchsia-700', border: 'border-fuchsia-200/80' },
};

export function FileTypeIcon({
  format,
  size = 'md',
  className,
}: FileTypeIconProps) {
  const style = FORMAT_STYLE[format] ?? FORMAT_STYLE.PDF;
  const boxSize =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const iconSize =
    size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  const renderIcon = () => {
    switch (format) {
      case 'XLSX':
      case 'CSV':
        return <FileSpreadsheet className={iconSize} aria-hidden="true" />;
      case 'PPTX':
        return <Presentation className={iconSize} aria-hidden="true" />;
      case 'EPUB':
        return <BookOpen className={iconSize} aria-hidden="true" />;
      case 'JSON':
        return <FileJson2 className={iconSize} aria-hidden="true" />;
      case 'MD':
      case 'HTML':
        return <FileCode2 className={iconSize} aria-hidden="true" />;
      case 'MP4':
      case 'WEBM':
        return <Film className={iconSize} aria-hidden="true" />;
      case 'MP3':
        return <Music className={iconSize} aria-hidden="true" />;
      case 'HLS':
        return <Radio className={iconSize} aria-hidden="true" />;
      default:
        return <FileText className={iconSize} aria-hidden="true" />;
    }
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md border',
        boxSize,
        style.bg,
        style.text,
        style.border,
        className
      )}
    >
      {renderIcon()}
    </span>
  );
}
