// Centralized FileBridge mock infrastructure service.
// Replace individual async methods with real REST API calls to api.filebridge.dev/v1
// without modifying UI components.

export type SourceFileFormat =
  | 'PDF'
  | 'DOCX'
  | 'XLSX'
  | 'PPTX'
  | 'EPUB'
  | 'MD'
  | 'CSV'
  | 'JSON'
  | 'MP4';

export type TargetRepresentationFormat =
  | 'PDF'
  | 'DOCX'
  | 'XLSX'
  | 'PPTX'
  | 'EPUB'
  | 'MD'
  | 'CSV'
  | 'JSON'
  | 'HTML'
  | 'TXT'
  | 'MP4'
  | 'WEBM'
  | 'MP3'
  | 'HLS';

export type AssetStatus = 'ready' | 'processing' | 'queued' | 'failed';
export type JobStatus = 'completed' | 'processing' | 'queued' | 'failed';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  region: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  storageQuotaBytes: number;
  apiQuotaMonthly: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
}

export interface AssetRepresentation {
  id: string;
  format: TargetRepresentationFormat;
  isOriginal: boolean;
  mimeType: string;
  sizeBytes: number;
  status: AssetStatus;
  generatedAt: string;
  durationMs?: number;
  previewSnippet: string;
}

export interface AssetVersion {
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  sizeBytes: number;
  checksum: string;
  changeNote: string;
}

export interface Asset {
  id: string;
  workspaceId: string;
  filename: string;
  format: SourceFileFormat;
  mimeType: string;
  sizeBytes: number;
  checksum: string;
  uploadedAt: string;
  uploadedBy: string;
  currentVersion: number;
  status: AssetStatus;
  collectionIds: string[];
  tags: string[];
  representations: AssetRepresentation[];
  versions: AssetVersion[];
}

export interface ConversionJob {
  id: string;
  workspaceId: string;
  assetId: string;
  assetFilename: string;
  sourceFormat: SourceFileFormat;
  targetFormat: TargetRepresentationFormat;
  status: JobStatus;
  progress: number;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  optionsSummary: string;
  errorMessage?: string;
}

export interface Collection {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface ApiKeyRecord {
  id: string;
  workspaceId: string;
  name: string;
  prefix: string;
  environment: 'live' | 'test';
  permissions: Array<'assets:read' | 'assets:write' | 'representations:create' | 'signed_urls:issue'>;
  createdAt: string;
  lastUsedAt: string | null;
  status: 'active' | 'revoked';
  requests30d: number;
}

export interface WebhookEndpoint {
  id: string;
  workspaceId: string;
  url: string;
  description: string;
  events: string[];
  signingSecret: string;
  status: 'active' | 'paused';
  successRate: number;
  lastDeliveredAt: string | null;
  recentDeliveries: Array<{
    id: string;
    event: string;
    httpStatus: number;
    latencyMs: number;
    timestamp: string;
  }>;
}

export interface UsageTimeseriesPoint {
  date: string;
  apiRequests: number;
  failedRequests: number;
  conversions: number;
  storageGb: number;
  bandwidthGb: number;
  avgProcessingMs: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
}

export interface SignedUrlResult {
  assetId: string;
  format: TargetRepresentationFormat;
  url: string;
  expiresAt: string;
  expiresInLabel: string;
  permission: 'read' | 'download' | 'embed';
  signature: string;
}

export interface FileBridgeState {
  user: UserProfile;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  assets: Asset[];
  jobs: ConversionJob[];
  collections: Collection[];
  apiKeys: ApiKeyRecord[];
  webhooks: WebhookEndpoint[];
  usageSeries: UsageTimeseriesPoint[];
  notifications: NotificationItem[];
}

export const SOURCE_FORMATS: SourceFileFormat[] = [
  'PDF',
  'DOCX',
  'XLSX',
  'PPTX',
  'EPUB',
  'MD',
  'CSV',
  'JSON',
  'MP4',
];

const COMPATIBLE_FORMATS_MAP: Record<SourceFileFormat, TargetRepresentationFormat[]> = {
  PDF: ['DOCX', 'HTML', 'TXT', 'MD', 'EPUB', 'JSON'],
  DOCX: ['PDF', 'HTML', 'TXT', 'MD', 'EPUB', 'JSON'],
  XLSX: ['PDF', 'CSV', 'JSON', 'HTML', 'TXT'],
  PPTX: ['PDF', 'HTML', 'TXT', 'JSON'],
  EPUB: ['PDF', 'HTML', 'TXT', 'MD'],
  MD: ['PDF', 'HTML', 'DOCX', 'EPUB', 'TXT'],
  CSV: ['JSON', 'XLSX', 'PDF', 'HTML'],
  JSON: ['CSV', 'XLSX', 'PDF', 'TXT', 'HTML'],
  MP4: ['WEBM', 'HLS', 'MP3', 'JSON'],
};

const FORMAT_META: Record<
  TargetRepresentationFormat,
  { ext: string; mimeType: string; label: string }
> = {
  PDF: { ext: 'pdf', mimeType: 'application/pdf', label: 'PDF Document' },
  DOCX: {
    ext: 'docx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    label: 'Word Document (DOCX)',
  },
  XLSX: {
    ext: 'xlsx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    label: 'Excel Workbook (XLSX)',
  },
  PPTX: {
    ext: 'pptx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    label: 'PowerPoint Deck (PPTX)',
  },
  EPUB: { ext: 'epub', mimeType: 'application/epub+zip', label: 'EPUB eBook' },
  MD: { ext: 'md', mimeType: 'text/markdown', label: 'Markdown' },
  CSV: { ext: 'csv', mimeType: 'text/csv', label: 'CSV Dataset' },
  JSON: { ext: 'json', mimeType: 'application/json', label: 'JSON Extraction' },
  HTML: { ext: 'html', mimeType: 'text/html', label: 'Semantic HTML' },
  TXT: { ext: 'txt', mimeType: 'text/plain', label: 'Plain Text' },
  MP4: { ext: 'mp4', mimeType: 'video/mp4', label: 'MP4 Video (H.264)' },
  WEBM: { ext: 'webm', mimeType: 'video/webm', label: 'WebM Video (VP9)' },
  MP3: { ext: 'mp3', mimeType: 'audio/mpeg', label: 'Audio Track (MP3)' },
  HLS: {
    ext: 'm3u8',
    mimeType: 'application/vnd.apple.mpegurl',
    label: 'Adaptive HLS Stream',
  },
};

export function getCompatibleFormats(
  source: SourceFileFormat
): TargetRepresentationFormat[] {
  return COMPATIBLE_FORMATS_MAP[source] ?? ['PDF', 'TXT', 'JSON'];
}

export function getFormatMeta(format: TargetRepresentationFormat) {
  return FORMAT_META[format];
}

export function inferSourceFormatFromFilename(filename: string): SourceFileFormat {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  switch (ext) {
    case 'pdf':
      return 'PDF';
    case 'doc':
    case 'docx':
      return 'DOCX';
    case 'xls':
    case 'xlsx':
      return 'XLSX';
    case 'ppt':
    case 'pptx':
      return 'PPTX';
    case 'epub':
      return 'EPUB';
    case 'md':
    case 'markdown':
      return 'MD';
    case 'csv':
    case 'tsv':
      return 'CSV';
    case 'json':
    case 'jsonl':
      return 'JSON';
    case 'mp4':
    case 'mov':
    case 'mkv':
    case 'webm':
      return 'MP4';
    default:
      return 'PDF';
  }
}

function generateId(prefix: string): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${out}`;
}

function generateSha256Mock(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `sha256:${hex}e4c9a12b8f304d7a1c92e6b0a71d4e8f3c2b1a904f8d2e11${hex.slice(0, 8)}`;
}

function buildPreviewSnippet(
  filename: string,
  format: TargetRepresentationFormat
): string {
  const stem = filename.replace(/\.[^.]+$/, '');
  switch (format) {
    case 'JSON':
      return JSON.stringify(
        {
          asset_source: filename,
          schema_version: '2026-01',
          extracted_sections: 14,
          tables_detected: 3,
          summary: `Structured JSON representation generated from ${stem}.`,
          tokens_indexed: 8420,
        },
        null,
        2
      );
    case 'HTML':
      return `<article data-asset="${stem}">\n  <h1>${stem.replace(/[_-]+/g, ' ')}</h1>\n  <p>Semantic HTML5 representation rendered by DocPool Edge Pipeline with preserved headings, tables, and accessible landmarks.</p>\n</article>`;
    case 'MD':
      return `# ${stem.replace(/[_-]+/g, ' ')}\n\n> Canonical Markdown representation generated by DocPool.\n\n## Executive Summary\n- Preserves heading hierarchy and inline tables\n- Ready for Git repositories, static doc engines, and RAG pipelines`;
    case 'CSV':
      return `record_id,region,quarter,revenue_usd,status\nREC-001,us-east,Q4,148200,verified\nREC-002,eu-central,Q4,112450,verified\nREC-003,ap-southeast,Q4,89310,verified`;
    case 'TXT':
      return `${stem.replace(/[_-]+/g, ' ').toUpperCase()}\n--------------------------------------------------\nClean UTF-8 text extraction normalized for full-text search, compliance archiving, and downstream indexing.`;
    case 'HLS':
      return `#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720\n720p/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5400000,RESOLUTION=1920x1080\n1080p/index.m3u8`;
    default:
      return `Binary ${format} representation (${FORMAT_META[format].mimeType}) compiled from canonical source "${filename}". Verified checksum & edge-cached for instant signed URL delivery.`;
  }
}

const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 3_600_000).toISOString();
const daysAgo = (d: number) =>
  new Date(Date.now() - d * 86_400_000).toISOString();

function createInitialUsageSeries(): UsageTimeseriesPoint[] {
  const base = [
    { api: 48200, fail: 120, conv: 1420, storage: 118.4, bw: 41.2, ms: 840 },
    { api: 52100, fail: 98, conv: 1580, storage: 120.1, bw: 44.8, ms: 810 },
    { api: 49800, fail: 145, conv: 1390, storage: 122.6, bw: 42.1, ms: 860 },
    { api: 56400, fail: 112, conv: 1710, storage: 125.0, bw: 49.5, ms: 790 },
    { api: 61200, fail: 88, conv: 1940, storage: 128.4, bw: 54.2, ms: 760 },
    { api: 58900, fail: 134, conv: 1820, storage: 130.8, bw: 51.0, ms: 785 },
    { api: 64300, fail: 95, conv: 2110, storage: 133.2, bw: 58.6, ms: 740 },
    { api: 69100, fail: 104, conv: 2290, storage: 136.5, bw: 62.4, ms: 720 },
    { api: 71800, fail: 91, conv: 2410, storage: 139.0, bw: 65.1, ms: 710 },
    { api: 67400, fail: 118, conv: 2150, storage: 141.7, bw: 60.8, ms: 735 },
    { api: 74900, fail: 82, conv: 2580, storage: 144.2, bw: 68.3, ms: 695 },
    { api: 79200, fail: 76, conv: 2740, storage: 146.9, bw: 72.1, ms: 680 },
    { api: 83600, fail: 94, conv: 2890, storage: 149.4, bw: 76.5, ms: 670 },
    { api: 88400, fail: 71, conv: 3120, storage: 152.8, bw: 81.2, ms: 648 },
  ];

  return base.map((pt, idx) => {
    const d = new Date(Date.now() - (base.length - 1 - idx) * 86_400_000);
    const label = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(d);
    return {
      date: label,
      apiRequests: pt.api,
      failedRequests: pt.fail,
      conversions: pt.conv,
      storageGb: pt.storage,
      bandwidthGb: pt.bw,
      avgProcessingMs: pt.ms,
    };
  });
}

function createSeedState(): FileBridgeState {
  const workspaces: Workspace[] = [
    {
      id: 'ws_prod',
      name: 'Acme Production',
      slug: 'acme-prod',
      region: 'us-east-1 (Virginia)',
      plan: 'Enterprise',
      storageQuotaBytes: 500 * 1024 * 1024 * 1024,
      apiQuotaMonthly: 2_500_000,
    },
    {
      id: 'ws_staging',
      name: 'Acme Staging',
      slug: 'acme-staging',
      region: 'us-west-2 (Oregon)',
      plan: 'Growth',
      storageQuotaBytes: 100 * 1024 * 1024 * 1024,
      apiQuotaMonthly: 500_000,
    },
    {
      id: 'ws_eu',
      name: 'EU-Central Vault',
      slug: 'acme-eu-vault',
      region: 'eu-central-1 (Frankfurt)',
      plan: 'Enterprise',
      storageQuotaBytes: 500 * 1024 * 1024 * 1024,
      apiQuotaMonthly: 2_500_000,
    },
  ];

  const collections: Collection[] = [
    {
      id: 'col_legal',
      workspaceId: 'ws_prod',
      name: 'Enterprise Contracts & Compliance',
      description: 'Master MSAs, SOC 2 artifacts, and signed audit statements.',
      createdAt: daysAgo(42),
    },
    {
      id: 'col_finance',
      workspaceId: 'ws_prod',
      name: 'Quarterly Financial Reporting',
      description: 'Board decks, revenue models, and investor distribution packs.',
      createdAt: daysAgo(28),
    },
    {
      id: 'col_product',
      workspaceId: 'ws_prod',
      name: 'Developer Docs & Media',
      description: 'Public handbooks, release walkthrough videos, and API schemas.',
      createdAt: daysAgo(15),
    },
  ];

  const assets: Asset[] = [
    {
      id: 'ast_9f3k2m8p1x',
      workspaceId: 'ws_prod',
      filename: 'Enterprise_MSA_Template_2026.docx',
      format: 'DOCX',
      mimeType: FORMAT_META.DOCX.mimeType,
      sizeBytes: 2_840_000,
      checksum: generateSha256Mock('Enterprise_MSA_Template_2026.docx'),
      uploadedAt: hoursAgo(2),
      uploadedBy: 'Elena Vance',
      currentVersion: 3,
      status: 'ready',
      collectionIds: ['col_legal'],
      tags: ['legal', 'msa', 'customer-facing'],
      representations: [
        {
          id: 'rep_001',
          format: 'DOCX',
          isOriginal: true,
          mimeType: FORMAT_META.DOCX.mimeType,
          sizeBytes: 2_840_000,
          status: 'ready',
          generatedAt: hoursAgo(2),
          previewSnippet: buildPreviewSnippet('Enterprise_MSA_Template_2026.docx', 'DOCX'),
        },
        {
          id: 'rep_002',
          format: 'PDF',
          isOriginal: false,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 1_920_000,
          status: 'ready',
          generatedAt: hoursAgo(2),
          durationMs: 640,
          previewSnippet: buildPreviewSnippet('Enterprise_MSA_Template_2026.docx', 'PDF'),
        },
        {
          id: 'rep_003',
          format: 'HTML',
          isOriginal: false,
          mimeType: FORMAT_META.HTML.mimeType,
          sizeBytes: 412_000,
          status: 'ready',
          generatedAt: hoursAgo(1.8),
          durationMs: 310,
          previewSnippet: buildPreviewSnippet('Enterprise_MSA_Template_2026.docx', 'HTML'),
        },
        {
          id: 'rep_004',
          format: 'TXT',
          isOriginal: false,
          mimeType: FORMAT_META.TXT.mimeType,
          sizeBytes: 148_000,
          status: 'ready',
          generatedAt: hoursAgo(1.8),
          durationMs: 180,
          previewSnippet: buildPreviewSnippet('Enterprise_MSA_Template_2026.docx', 'TXT'),
        },
        {
          id: 'rep_005',
          format: 'JSON',
          isOriginal: false,
          mimeType: FORMAT_META.JSON.mimeType,
          sizeBytes: 224_000,
          status: 'ready',
          generatedAt: hoursAgo(1.5),
          durationMs: 420,
          previewSnippet: buildPreviewSnippet('Enterprise_MSA_Template_2026.docx', 'JSON'),
        },
      ],
      versions: [
        {
          version: 3,
          uploadedAt: hoursAgo(2),
          uploadedBy: 'Elena Vance',
          sizeBytes: 2_840_000,
          checksum: generateSha256Mock('Enterprise_MSA_Template_2026.docx'),
          changeNote: 'Updated DPA clause 11.4 for EU data residency.',
        },
        {
          version: 2,
          uploadedAt: daysAgo(9),
          uploadedBy: 'Marcus Chen',
          sizeBytes: 2_710_000,
          checksum: generateSha256Mock('Enterprise_MSA_Template_2026_v2.docx'),
          changeNote: 'Added SLA uptime commitment schedule.',
        },
        {
          version: 1,
          uploadedAt: daysAgo(31),
          uploadedBy: 'Elena Vance',
          sizeBytes: 2_490_000,
          checksum: generateSha256Mock('Enterprise_MSA_Template_2026_v1.docx'),
          changeNote: 'Initial canonical upload.',
        },
      ],
    },
    {
      id: 'ast_4c7v9n2q8r',
      workspaceId: 'ws_prod',
      filename: 'Q4_Consolidated_Revenue_Model.xlsx',
      format: 'XLSX',
      mimeType: FORMAT_META.XLSX.mimeType,
      sizeBytes: 6_480_000,
      checksum: generateSha256Mock('Q4_Consolidated_Revenue_Model.xlsx'),
      uploadedAt: hoursAgo(5),
      uploadedBy: 'David Okafor',
      currentVersion: 2,
      status: 'ready',
      collectionIds: ['col_finance'],
      tags: ['finance', 'q4', 'board'],
      representations: [
        {
          id: 'rep_006',
          format: 'XLSX',
          isOriginal: true,
          mimeType: FORMAT_META.XLSX.mimeType,
          sizeBytes: 6_480_000,
          status: 'ready',
          generatedAt: hoursAgo(5),
          previewSnippet: buildPreviewSnippet('Q4_Consolidated_Revenue_Model.xlsx', 'XLSX'),
        },
        {
          id: 'rep_007',
          format: 'PDF',
          isOriginal: false,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 3_120_000,
          status: 'ready',
          generatedAt: hoursAgo(4.9),
          durationMs: 1120,
          previewSnippet: buildPreviewSnippet('Q4_Consolidated_Revenue_Model.xlsx', 'PDF'),
        },
        {
          id: 'rep_008',
          format: 'CSV',
          isOriginal: false,
          mimeType: FORMAT_META.CSV.mimeType,
          sizeBytes: 890_000,
          status: 'ready',
          generatedAt: hoursAgo(4.8),
          durationMs: 260,
          previewSnippet: buildPreviewSnippet('Q4_Consolidated_Revenue_Model.xlsx', 'CSV'),
        },
        {
          id: 'rep_009',
          format: 'JSON',
          isOriginal: false,
          mimeType: FORMAT_META.JSON.mimeType,
          sizeBytes: 1_140_000,
          status: 'ready',
          generatedAt: hoursAgo(4.8),
          durationMs: 390,
          previewSnippet: buildPreviewSnippet('Q4_Consolidated_Revenue_Model.xlsx', 'JSON'),
        },
      ],
      versions: [
        {
          version: 2,
          uploadedAt: hoursAgo(5),
          uploadedBy: 'David Okafor',
          sizeBytes: 6_480_000,
          checksum: generateSha256Mock('Q4_Consolidated_Revenue_Model.xlsx'),
          changeNote: 'Reconciled EMEA FX sensitivity tab.',
        },
        {
          version: 1,
          uploadedAt: daysAgo(6),
          uploadedBy: 'David Okafor',
          sizeBytes: 6_190_000,
          checksum: generateSha256Mock('Q4_Consolidated_Revenue_Model_v1.xlsx'),
          changeNote: 'Initial Q4 forecast upload.',
        },
      ],
    },
    {
      id: 'ast_7m2x5t9w4k',
      workspaceId: 'ws_prod',
      filename: 'Platform_Architecture_Whitepaper.pdf',
      format: 'PDF',
      mimeType: FORMAT_META.PDF.mimeType,
      sizeBytes: 14_250_000,
      checksum: generateSha256Mock('Platform_Architecture_Whitepaper.pdf'),
      uploadedAt: hoursAgo(11),
      uploadedBy: 'Marcus Chen',
      currentVersion: 1,
      status: 'ready',
      collectionIds: ['col_product'],
      tags: ['architecture', 'whitepaper', 'public'],
      representations: [
        {
          id: 'rep_010',
          format: 'PDF',
          isOriginal: true,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 14_250_000,
          status: 'ready',
          generatedAt: hoursAgo(11),
          previewSnippet: buildPreviewSnippet('Platform_Architecture_Whitepaper.pdf', 'PDF'),
        },
        {
          id: 'rep_011',
          format: 'EPUB',
          isOriginal: false,
          mimeType: FORMAT_META.EPUB.mimeType,
          sizeBytes: 4_820_000,
          status: 'ready',
          generatedAt: hoursAgo(10.8),
          durationMs: 1450,
          previewSnippet: buildPreviewSnippet('Platform_Architecture_Whitepaper.pdf', 'EPUB'),
        },
        {
          id: 'rep_012',
          format: 'MD',
          isOriginal: false,
          mimeType: FORMAT_META.MD.mimeType,
          sizeBytes: 318_000,
          status: 'ready',
          generatedAt: hoursAgo(10.7),
          durationMs: 520,
          previewSnippet: buildPreviewSnippet('Platform_Architecture_Whitepaper.pdf', 'MD'),
        },
        {
          id: 'rep_013',
          format: 'JSON',
          isOriginal: false,
          mimeType: FORMAT_META.JSON.mimeType,
          sizeBytes: 645_000,
          status: 'ready',
          generatedAt: hoursAgo(10.6),
          durationMs: 680,
          previewSnippet: buildPreviewSnippet('Platform_Architecture_Whitepaper.pdf', 'JSON'),
        },
      ],
      versions: [
        {
          version: 1,
          uploadedAt: hoursAgo(11),
          uploadedBy: 'Marcus Chen',
          sizeBytes: 14_250_000,
          checksum: generateSha256Mock('Platform_Architecture_Whitepaper.pdf'),
          changeNote: 'Published v1 architecture monograph.',
        },
      ],
    },
    {
      id: 'ast_2b8n4p6j9z',
      workspaceId: 'ws_prod',
      filename: 'Series_C_Board_Deck.pptx',
      format: 'PPTX',
      mimeType: FORMAT_META.PPTX.mimeType,
      sizeBytes: 34_600_000,
      checksum: generateSha256Mock('Series_C_Board_Deck.pptx'),
      uploadedAt: daysAgo(1),
      uploadedBy: 'Elena Vance',
      currentVersion: 4,
      status: 'processing',
      collectionIds: ['col_finance'],
      tags: ['board', 'executive', 'slides'],
      representations: [
        {
          id: 'rep_014',
          format: 'PPTX',
          isOriginal: true,
          mimeType: FORMAT_META.PPTX.mimeType,
          sizeBytes: 34_600_000,
          status: 'ready',
          generatedAt: daysAgo(1),
          previewSnippet: buildPreviewSnippet('Series_C_Board_Deck.pptx', 'PPTX'),
        },
        {
          id: 'rep_015',
          format: 'PDF',
          isOriginal: false,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 12_840_000,
          status: 'ready',
          generatedAt: daysAgo(1),
          durationMs: 1840,
          previewSnippet: buildPreviewSnippet('Series_C_Board_Deck.pptx', 'PDF'),
        },
        {
          id: 'rep_016',
          format: 'HTML',
          isOriginal: false,
          mimeType: FORMAT_META.HTML.mimeType,
          sizeBytes: 4_120_000,
          status: 'processing',
          generatedAt: hoursAgo(0.2),
          previewSnippet: buildPreviewSnippet('Series_C_Board_Deck.pptx', 'HTML'),
        },
      ],
      versions: [
        {
          version: 4,
          uploadedAt: daysAgo(1),
          uploadedBy: 'Elena Vance',
          sizeBytes: 34_600_000,
          checksum: generateSha256Mock('Series_C_Board_Deck.pptx'),
          changeNote: 'Final KPI charts before board distribution.',
        },
        {
          version: 3,
          uploadedAt: daysAgo(3),
          uploadedBy: 'David Okafor',
          sizeBytes: 32_100_000,
          checksum: generateSha256Mock('Series_C_Board_Deck_v3.pptx'),
          changeNote: 'Added enterprise net retention slide.',
        },
      ],
    },
    {
      id: 'ast_6q1w8r3v5d',
      workspaceId: 'ws_prod',
      filename: 'SDK_Onboarding_Walkthrough_1080p.mp4',
      format: 'MP4',
      mimeType: FORMAT_META.MP4.mimeType,
      sizeBytes: 186_400_000,
      checksum: generateSha256Mock('SDK_Onboarding_Walkthrough_1080p.mp4'),
      uploadedAt: daysAgo(2),
      uploadedBy: 'Priya Nair',
      currentVersion: 1,
      status: 'ready',
      collectionIds: ['col_product'],
      tags: ['video', 'onboarding', 'docs'],
      representations: [
        {
          id: 'rep_017',
          format: 'MP4',
          isOriginal: true,
          mimeType: FORMAT_META.MP4.mimeType,
          sizeBytes: 186_400_000,
          status: 'ready',
          generatedAt: daysAgo(2),
          previewSnippet: buildPreviewSnippet('SDK_Onboarding_Walkthrough_1080p.mp4', 'MP4'),
        },
        {
          id: 'rep_018',
          format: 'HLS',
          isOriginal: false,
          mimeType: FORMAT_META.HLS.mimeType,
          sizeBytes: 142_000_000,
          status: 'ready',
          generatedAt: daysAgo(2),
          durationMs: 12400,
          previewSnippet: buildPreviewSnippet('SDK_Onboarding_Walkthrough_1080p.mp4', 'HLS'),
        },
        {
          id: 'rep_019',
          format: 'WEBM',
          isOriginal: false,
          mimeType: FORMAT_META.WEBM.mimeType,
          sizeBytes: 98_600_000,
          status: 'ready',
          generatedAt: daysAgo(2),
          durationMs: 9820,
          previewSnippet: buildPreviewSnippet('SDK_Onboarding_Walkthrough_1080p.mp4', 'WEBM'),
        },
        {
          id: 'rep_020',
          format: 'MP3',
          isOriginal: false,
          mimeType: FORMAT_META.MP3.mimeType,
          sizeBytes: 11_400_000,
          status: 'ready',
          generatedAt: daysAgo(1.9),
          durationMs: 2150,
          previewSnippet: buildPreviewSnippet('SDK_Onboarding_Walkthrough_1080p.mp4', 'MP3'),
        },
      ],
      versions: [
        {
          version: 1,
          uploadedAt: daysAgo(2),
          uploadedBy: 'Priya Nair',
          sizeBytes: 186_400_000,
          checksum: generateSha256Mock('SDK_Onboarding_Walkthrough_1080p.mp4'),
          changeNote: 'Master 1080p60 ProRes-encoded H.264 upload.',
        },
      ],
    },
    {
      id: 'ast_8y4h2k7m3s',
      workspaceId: 'ws_prod',
      filename: 'Distributed_Storage_Handbook.epub',
      format: 'EPUB',
      mimeType: FORMAT_META.EPUB.mimeType,
      sizeBytes: 9_140_000,
      checksum: generateSha256Mock('Distributed_Storage_Handbook.epub'),
      uploadedAt: daysAgo(4),
      uploadedBy: 'Marcus Chen',
      currentVersion: 2,
      status: 'ready',
      collectionIds: ['col_product'],
      tags: ['ebook', 'engineering'],
      representations: [
        {
          id: 'rep_021',
          format: 'EPUB',
          isOriginal: true,
          mimeType: FORMAT_META.EPUB.mimeType,
          sizeBytes: 9_140_000,
          status: 'ready',
          generatedAt: daysAgo(4),
          previewSnippet: buildPreviewSnippet('Distributed_Storage_Handbook.epub', 'EPUB'),
        },
        {
          id: 'rep_022',
          format: 'PDF',
          isOriginal: false,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 11_800_000,
          status: 'ready',
          generatedAt: daysAgo(4),
          durationMs: 1320,
          previewSnippet: buildPreviewSnippet('Distributed_Storage_Handbook.epub', 'PDF'),
        },
        {
          id: 'rep_023',
          format: 'HTML',
          isOriginal: false,
          mimeType: FORMAT_META.HTML.mimeType,
          sizeBytes: 3_420_000,
          status: 'ready',
          generatedAt: daysAgo(3.8),
          durationMs: 490,
          previewSnippet: buildPreviewSnippet('Distributed_Storage_Handbook.epub', 'HTML'),
        },
      ],
      versions: [
        {
          version: 2,
          uploadedAt: daysAgo(4),
          uploadedBy: 'Marcus Chen',
          sizeBytes: 9_140_000,
          checksum: generateSha256Mock('Distributed_Storage_Handbook.epub'),
          changeNote: 'Second edition with edge caching chapter.',
        },
      ],
    },
    {
      id: 'ast_5t9p3c1f6n',
      workspaceId: 'ws_prod',
      filename: 'API_Webhook_Spec_v2.md',
      format: 'MD',
      mimeType: FORMAT_META.MD.mimeType,
      sizeBytes: 184_000,
      checksum: generateSha256Mock('API_Webhook_Spec_v2.md'),
      uploadedAt: daysAgo(5),
      uploadedBy: 'Priya Nair',
      currentVersion: 5,
      status: 'ready',
      collectionIds: ['col_product'],
      tags: ['rfc', 'webhooks', 'api'],
      representations: [
        {
          id: 'rep_024',
          format: 'MD',
          isOriginal: true,
          mimeType: FORMAT_META.MD.mimeType,
          sizeBytes: 184_000,
          status: 'ready',
          generatedAt: daysAgo(5),
          previewSnippet: buildPreviewSnippet('API_Webhook_Spec_v2.md', 'MD'),
        },
        {
          id: 'rep_025',
          format: 'HTML',
          isOriginal: false,
          mimeType: FORMAT_META.HTML.mimeType,
          sizeBytes: 242_000,
          status: 'ready',
          generatedAt: daysAgo(5),
          durationMs: 140,
          previewSnippet: buildPreviewSnippet('API_Webhook_Spec_v2.md', 'HTML'),
        },
        {
          id: 'rep_026',
          format: 'PDF',
          isOriginal: false,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 620_000,
          status: 'ready',
          generatedAt: daysAgo(5),
          durationMs: 410,
          previewSnippet: buildPreviewSnippet('API_Webhook_Spec_v2.md', 'PDF'),
        },
      ],
      versions: [
        {
          version: 5,
          uploadedAt: daysAgo(5),
          uploadedBy: 'Priya Nair',
          sizeBytes: 184_000,
          checksum: generateSha256Mock('API_Webhook_Spec_v2.md'),
          changeNote: 'Added exponential backoff signature examples.',
        },
      ],
    },
    {
      id: 'ast_1r6e8z4g2q',
      workspaceId: 'ws_prod',
      filename: 'Global_Customer_Telemetry_2026.csv',
      format: 'CSV',
      mimeType: FORMAT_META.CSV.mimeType,
      sizeBytes: 28_400_000,
      checksum: generateSha256Mock('Global_Customer_Telemetry_2026.csv'),
      uploadedAt: daysAgo(7),
      uploadedBy: 'David Okafor',
      currentVersion: 1,
      status: 'ready',
      collectionIds: ['col_finance'],
      tags: ['dataset', 'analytics'],
      representations: [
        {
          id: 'rep_027',
          format: 'CSV',
          isOriginal: true,
          mimeType: FORMAT_META.CSV.mimeType,
          sizeBytes: 28_400_000,
          status: 'ready',
          generatedAt: daysAgo(7),
          previewSnippet: buildPreviewSnippet('Global_Customer_Telemetry_2026.csv', 'CSV'),
        },
        {
          id: 'rep_028',
          format: 'JSON',
          isOriginal: false,
          mimeType: FORMAT_META.JSON.mimeType,
          sizeBytes: 42_100_000,
          status: 'ready',
          generatedAt: daysAgo(7),
          durationMs: 1620,
          previewSnippet: buildPreviewSnippet('Global_Customer_Telemetry_2026.csv', 'JSON'),
        },
        {
          id: 'rep_029',
          format: 'XLSX',
          isOriginal: false,
          mimeType: FORMAT_META.XLSX.mimeType,
          sizeBytes: 19_800_000,
          status: 'ready',
          generatedAt: daysAgo(6.9),
          durationMs: 2140,
          previewSnippet: buildPreviewSnippet('Global_Customer_Telemetry_2026.csv', 'XLSX'),
        },
      ],
      versions: [
        {
          version: 1,
          uploadedAt: daysAgo(7),
          uploadedBy: 'David Okafor',
          sizeBytes: 28_400_000,
          checksum: generateSha256Mock('Global_Customer_Telemetry_2026.csv'),
          changeNote: 'Exported warehouse snapshot.',
        },
      ],
    },
    {
      id: 'ast_3k5d9w2h7b',
      workspaceId: 'ws_prod',
      filename: 'Pricing_Catalog_Schema.json',
      format: 'JSON',
      mimeType: FORMAT_META.JSON.mimeType,
      sizeBytes: 940_000,
      checksum: generateSha256Mock('Pricing_Catalog_Schema.json'),
      uploadedAt: daysAgo(10),
      uploadedBy: 'Priya Nair',
      currentVersion: 3,
      status: 'ready',
      collectionIds: ['col_product'],
      tags: ['schema', 'billing'],
      representations: [
        {
          id: 'rep_030',
          format: 'JSON',
          isOriginal: true,
          mimeType: FORMAT_META.JSON.mimeType,
          sizeBytes: 940_000,
          status: 'ready',
          generatedAt: daysAgo(10),
          previewSnippet: buildPreviewSnippet('Pricing_Catalog_Schema.json', 'JSON'),
        },
        {
          id: 'rep_031',
          format: 'CSV',
          isOriginal: false,
          mimeType: FORMAT_META.CSV.mimeType,
          sizeBytes: 410_000,
          status: 'ready',
          generatedAt: daysAgo(10),
          durationMs: 210,
          previewSnippet: buildPreviewSnippet('Pricing_Catalog_Schema.json', 'CSV'),
        },
      ],
      versions: [
        {
          version: 3,
          uploadedAt: daysAgo(10),
          uploadedBy: 'Priya Nair',
          sizeBytes: 940_000,
          checksum: generateSha256Mock('Pricing_Catalog_Schema.json'),
          changeNote: 'Added regional currency multipliers.',
        },
      ],
    },
    {
      id: 'ast_0p4m7v2c8x',
      workspaceId: 'ws_prod',
      filename: 'SOC2_TypeII_Audit_Report_2026.pdf',
      format: 'PDF',
      mimeType: FORMAT_META.PDF.mimeType,
      sizeBytes: 8_760_000,
      checksum: generateSha256Mock('SOC2_TypeII_Audit_Report_2026.pdf'),
      uploadedAt: daysAgo(14),
      uploadedBy: 'Elena Vance',
      currentVersion: 1,
      status: 'failed',
      collectionIds: ['col_legal'],
      tags: ['compliance', 'soc2', 'restricted'],
      representations: [
        {
          id: 'rep_032',
          format: 'PDF',
          isOriginal: true,
          mimeType: FORMAT_META.PDF.mimeType,
          sizeBytes: 8_760_000,
          status: 'ready',
          generatedAt: daysAgo(14),
          previewSnippet: buildPreviewSnippet('SOC2_TypeII_Audit_Report_2026.pdf', 'PDF'),
        },
        {
          id: 'rep_033',
          format: 'DOCX',
          isOriginal: false,
          mimeType: FORMAT_META.DOCX.mimeType,
          sizeBytes: 0,
          status: 'failed',
          generatedAt: hoursAgo(6),
          previewSnippet: 'Extraction failed: source PDF carries owner-password print restriction.',
        },
      ],
      versions: [
        {
          version: 1,
          uploadedAt: daysAgo(14),
          uploadedBy: 'Elena Vance',
          sizeBytes: 8_760_000,
          checksum: generateSha256Mock('SOC2_TypeII_Audit_Report_2026.pdf'),
          changeNote: 'Auditor countersigned copy.',
        },
      ],
    },
  ];

  const jobs: ConversionJob[] = [
    {
      id: 'job_88412f9a',
      workspaceId: 'ws_prod',
      assetId: 'ast_2b8n4p6j9z',
      assetFilename: 'Series_C_Board_Deck.pptx',
      sourceFormat: 'PPTX',
      targetFormat: 'HTML',
      status: 'processing',
      progress: 68,
      startedAt: hoursAgo(0.15),
      optionsSummary: 'Vector SVG slides · Inline fonts',
    },
    {
      id: 'job_88409e3c',
      workspaceId: 'ws_prod',
      assetId: 'ast_9f3k2m8p1x',
      assetFilename: 'Enterprise_MSA_Template_2026.docx',
      sourceFormat: 'DOCX',
      targetFormat: 'JSON',
      status: 'completed',
      progress: 100,
      startedAt: hoursAgo(1.5),
      completedAt: hoursAgo(1.49),
      durationMs: 420,
      optionsSummary: 'Schema extraction · Clause indexing',
    },
    {
      id: 'job_88404b1d',
      workspaceId: 'ws_prod',
      assetId: 'ast_9f3k2m8p1x',
      assetFilename: 'Enterprise_MSA_Template_2026.docx',
      sourceFormat: 'DOCX',
      targetFormat: 'PDF',
      status: 'completed',
      progress: 100,
      startedAt: hoursAgo(2),
      completedAt: hoursAgo(1.99),
      durationMs: 640,
      optionsSummary: 'PDF/A-2b archival · Embedded fonts',
    },
    {
      id: 'job_88397a7e',
      workspaceId: 'ws_prod',
      assetId: 'ast_4c7v9n2q8r',
      assetFilename: 'Q4_Consolidated_Revenue_Model.xlsx',
      sourceFormat: 'XLSX',
      targetFormat: 'JSON',
      status: 'completed',
      progress: 100,
      startedAt: hoursAgo(4.8),
      completedAt: hoursAgo(4.79),
      durationMs: 390,
      optionsSummary: 'Typed cells · Preserve sheet keys',
    },
    {
      id: 'job_88392c4f',
      workspaceId: 'ws_prod',
      assetId: 'ast_0p4m7v2c8x',
      assetFilename: 'SOC2_TypeII_Audit_Report_2026.pdf',
      sourceFormat: 'PDF',
      targetFormat: 'DOCX',
      status: 'failed',
      progress: 24,
      startedAt: hoursAgo(6),
      completedAt: hoursAgo(5.99),
      durationMs: 910,
      optionsSummary: 'OCR enabled · Preserve layout',
      errorMessage: 'Source PDF is encrypted with edit restrictions (ERR_ENCRYPTED_SOURCE).',
    },
    {
      id: 'job_88385d2a',
      workspaceId: 'ws_prod',
      assetId: 'ast_7m2x5t9w4k',
      assetFilename: 'Platform_Architecture_Whitepaper.pdf',
      sourceFormat: 'PDF',
      targetFormat: 'EPUB',
      status: 'completed',
      progress: 100,
      startedAt: hoursAgo(10.8),
      completedAt: hoursAgo(10.79),
      durationMs: 1450,
      optionsSummary: 'Reflowable EPUB 3.3 · TOC synthesis',
    },
    {
      id: 'job_88371k9p',
      workspaceId: 'ws_prod',
      assetId: 'ast_6q1w8r3v5d',
      assetFilename: 'SDK_Onboarding_Walkthrough_1080p.mp4',
      sourceFormat: 'MP4',
      targetFormat: 'HLS',
      status: 'completed',
      progress: 100,
      startedAt: daysAgo(2),
      completedAt: daysAgo(1.99),
      durationMs: 12400,
      optionsSummary: 'Adaptive ladder 1080p/720p/480p · 4s segments',
    },
  ];

  const apiKeys: ApiKeyRecord[] = [
    {
      id: 'key_live_01',
      workspaceId: 'ws_prod',
      name: 'Production Backend Ingestion',
      prefix: 'dp_live_98a4...e71c',
      environment: 'live',
      permissions: ['assets:read', 'assets:write', 'representations:create', 'signed_urls:issue'],
      createdAt: daysAgo(86),
      lastUsedAt: hoursAgo(0.1),
      status: 'active',
      requests30d: 1_248_900,
    },
    {
      id: 'key_live_02',
      workspaceId: 'ws_prod',
      name: 'Customer Portal Signed Delivery',
      prefix: 'dp_live_31c9...a20f',
      environment: 'live',
      permissions: ['assets:read', 'signed_urls:issue'],
      createdAt: daysAgo(45),
      lastUsedAt: hoursAgo(0.4),
      status: 'active',
      requests30d: 614_320,
    },
    {
      id: 'key_test_03',
      workspaceId: 'ws_prod',
      name: 'CI / Automated Integration Suite',
      prefix: 'dp_test_77d2...49b1',
      environment: 'test',
      permissions: ['assets:read', 'assets:write', 'representations:create'],
      createdAt: daysAgo(19),
      lastUsedAt: hoursAgo(3.2),
      status: 'active',
      requests30d: 48_110,
    },
    {
      id: 'key_live_04',
      workspaceId: 'ws_prod',
      name: 'Legacy ETL Worker (Deprecated)',
      prefix: 'dp_live_10f5...92d8',
      environment: 'live',
      permissions: ['assets:read'],
      createdAt: daysAgo(210),
      lastUsedAt: daysAgo(34),
      status: 'revoked',
      requests30d: 0,
    },
  ];

  const webhooks: WebhookEndpoint[] = [
    {
      id: 'wh_01',
      workspaceId: 'ws_prod',
      url: 'https://api.acme-platform.io/hooks/docpool',
      description: 'Primary ingestion & representation completion listener',
      events: [
        'asset.uploaded',
        'representation.completed',
        'representation.failed',
      ],
      signingSecret: 'whsec_8f92e4a7c31b0d55e1a9f0c24b7d6e18',
      status: 'active',
      successRate: 99.84,
      lastDeliveredAt: hoursAgo(0.25),
      recentDeliveries: [
        {
          id: 'del_901',
          event: 'representation.completed',
          httpStatus: 200,
          latencyMs: 118,
          timestamp: hoursAgo(0.25),
        },
        {
          id: 'del_900',
          event: 'asset.uploaded',
          httpStatus: 200,
          latencyMs: 142,
          timestamp: hoursAgo(2),
        },
        {
          id: 'del_899',
          event: 'representation.failed',
          httpStatus: 200,
          latencyMs: 164,
          timestamp: hoursAgo(6),
        },
      ],
    },
    {
      id: 'wh_02',
      workspaceId: 'ws_prod',
      url: 'https://analytics.acme-platform.io/ingest/media-events',
      description: 'Warehouse sync for storage and conversion telemetry',
      events: ['asset.uploaded', 'asset.deleted', 'representation.completed'],
      signingSecret: 'whsec_4a10c8e2b96f3d71a5c0e8b21f4d9a33',
      status: 'active',
      successRate: 99.41,
      lastDeliveredAt: hoursAgo(1.5),
      recentDeliveries: [
        {
          id: 'del_882',
          event: 'representation.completed',
          httpStatus: 202,
          latencyMs: 204,
          timestamp: hoursAgo(1.5),
        },
      ],
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'ntf_1',
      title: 'Representation completed',
      message: 'Enterprise_MSA_Template_2026.docx → JSON finished in 420ms.',
      timestamp: hoursAgo(1.5),
      read: false,
      type: 'success',
    },
    {
      id: 'ntf_2',
      title: 'Conversion job failed',
      message: 'SOC2_TypeII_Audit_Report_2026.pdf → DOCX failed due to owner-password encryption.',
      timestamp: hoursAgo(6),
      read: false,
      type: 'warning',
    },
    {
      id: 'ntf_3',
      title: 'Workspace quota notice',
      message: 'Acme Production has reached 30.5% of its 500 GB storage allocation.',
      timestamp: daysAgo(1),
      read: true,
      type: 'info',
    },
  ];

  return {
    user: {
      id: 'usr_elena',
      name: 'Elena Vance',
      email: 'elena@acme-platform.io',
      role: 'Principal Infrastructure Engineer',
      initials: 'EV',
    },
    workspaces,
    activeWorkspaceId: 'ws_prod',
    assets,
    jobs,
    collections,
    apiKeys,
    webhooks,
    usageSeries: createInitialUsageSeries(),
    notifications,
  };
}

const STORAGE_KEY = 'docpool_platform_state_v1';

class FileBridgeService {
  private state: FileBridgeState;
  private listeners = new Set<() => void>();

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): FileBridgeState {
    if (typeof window === 'undefined') return createSeedState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw) as FileBridgeState;
      if (!parsed || !Array.isArray(parsed.assets) || parsed.assets.length === 0) {
        return createSeedState();
      }
      return parsed;
    } catch {
      return createSeedState();
    }
  }

  private persist() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }

  private notify() {
    this.persist();
    this.listeners.forEach((fn) => fn());
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): FileBridgeState {
    return this.state;
  }

  resetDemoData() {
    this.state = createSeedState();
    this.notify();
  }

  setActiveWorkspace(workspaceId: string) {
    if (this.state.workspaces.some((w) => w.id === workspaceId)) {
      this.state = { ...this.state, activeWorkspaceId: workspaceId };
      this.notify();
    }
  }

  updateWorkspace(workspaceId: string, updates: Partial<Pick<Workspace, 'name' | 'region' | 'plan'>>) {
    this.state = {
      ...this.state,
      workspaces: this.state.workspaces.map((w) =>
        w.id === workspaceId ? { ...w, ...updates } : w
      ),
    };
    this.notify();
  }

  uploadAsset(input: {
    filename: string;
    sizeBytes: number;
    format?: SourceFileFormat;
    collectionId?: string;
    tags?: string[];
  }): Asset {
    const format = input.format ?? inferSourceFormatFromFilename(input.filename);
    const meta = FORMAT_META[format];
    const now = new Date().toISOString();
    const id = generateId('ast');
    const checksum = generateSha256Mock(`${id}_${input.filename}_${now}`);

    const newAsset: Asset = {
      id,
      workspaceId: this.state.activeWorkspaceId,
      filename: input.filename,
      format,
      mimeType: meta.mimeType,
      sizeBytes: Math.max(input.sizeBytes, 12_400),
      checksum,
      uploadedAt: now,
      uploadedBy: this.state.user.name,
      currentVersion: 1,
      status: 'ready',
      collectionIds: input.collectionId ? [input.collectionId] : [],
      tags: input.tags ?? [format.toLowerCase(), 'uploaded'],
      representations: [
        {
          id: generateId('rep'),
          format,
          isOriginal: true,
          mimeType: meta.mimeType,
          sizeBytes: Math.max(input.sizeBytes, 12_400),
          status: 'ready',
          generatedAt: now,
          previewSnippet: buildPreviewSnippet(input.filename, format),
        },
      ],
      versions: [
        {
          version: 1,
          uploadedAt: now,
          uploadedBy: this.state.user.name,
          sizeBytes: Math.max(input.sizeBytes, 12_400),
          checksum,
          changeNote: 'Initial canonical source upload (preserved immutably).',
        },
      ],
    };

    const nextSeries = [...this.state.usageSeries];
    if (nextSeries.length > 0) {
      const last = nextSeries[nextSeries.length - 1];
      nextSeries[nextSeries.length - 1] = {
        ...last,
        apiRequests: last.apiRequests + 1,
        storageGb: Number((last.storageGb + newAsset.sizeBytes / (1024 ** 3)).toFixed(2)),
      };
    }

    this.state = {
      ...this.state,
      assets: [newAsset, ...this.state.assets],
      usageSeries: nextSeries,
      notifications: [
        {
          id: generateId('ntf'),
          title: 'Asset uploaded & preserved',
          message: `${newAsset.filename} stored under permanent ID ${newAsset.id}.`,
          timestamp: now,
          read: false,
          type: 'success',
        },
        ...this.state.notifications,
      ],
    };
    this.notify();
    return newAsset;
  }

  deleteAssets(assetIds: string[]) {
    const idSet = new Set(assetIds);
    this.state = {
      ...this.state,
      assets: this.state.assets.filter((a) => !idSet.has(a.id)),
      jobs: this.state.jobs.filter((j) => !idSet.has(j.assetId)),
    };
    this.notify();
  }

  addAssetsToCollection(assetIds: string[], collectionId: string) {
    const idSet = new Set(assetIds);
    this.state = {
      ...this.state,
      assets: this.state.assets.map((asset) => {
        if (!idSet.has(asset.id)) return asset;
        if (asset.collectionIds.includes(collectionId)) return asset;
        return { ...asset, collectionIds: [...asset.collectionIds, collectionId] };
      }),
    };
    this.notify();
  }

  createCollection(name: string, description: string): Collection {
    const created: Collection = {
      id: generateId('col'),
      workspaceId: this.state.activeWorkspaceId,
      name: name.trim(),
      description: description.trim() || 'Logical asset grouping.',
      createdAt: new Date().toISOString(),
    };
    this.state = {
      ...this.state,
      collections: [created, ...this.state.collections],
    };
    this.notify();
    return created;
  }

  startConversionJob(input: {
    assetId: string;
    targetFormat: TargetRepresentationFormat;
    optionsSummary: string;
    onProgress?: (job: ConversionJob) => void;
    onComplete?: (job: ConversionJob, rep: AssetRepresentation) => void;
  }): ConversionJob | null {
    const asset = this.state.assets.find((a) => a.id === input.assetId);
    if (!asset) return null;

    const now = new Date().toISOString();
    const jobId = generateId('job');
    const newJob: ConversionJob = {
      id: jobId,
      workspaceId: asset.workspaceId,
      assetId: asset.id,
      assetFilename: asset.filename,
      sourceFormat: asset.format,
      targetFormat: input.targetFormat,
      status: 'queued',
      progress: 8,
      startedAt: now,
      optionsSummary: input.optionsSummary,
    };

    const meta = FORMAT_META[input.targetFormat];
    const pendingRepId = generateId('rep');
    const pendingRep: AssetRepresentation = {
      id: pendingRepId,
      format: input.targetFormat,
      isOriginal: false,
      mimeType: meta.mimeType,
      sizeBytes: 0,
      status: 'processing',
      generatedAt: now,
      previewSnippet: buildPreviewSnippet(asset.filename, input.targetFormat),
    };

    this.state = {
      ...this.state,
      jobs: [newJob, ...this.state.jobs],
      assets: this.state.assets.map((a) =>
        a.id === asset.id
          ? {
              ...a,
              status: 'processing',
              representations: [
                ...a.representations.filter((r) => r.format !== input.targetFormat || r.isOriginal),
                pendingRep,
              ],
            }
          : a
      ),
    };
    this.notify();

    // Simulate realistic multi-step pipeline execution
    const stages = [
      { delay: 380, progress: 34, status: 'processing' as JobStatus },
      { delay: 820, progress: 72, status: 'processing' as JobStatus },
      { delay: 1350, progress: 100, status: 'completed' as JobStatus },
    ];

    stages.forEach((stage) => {
      window.setTimeout(() => {
        const doneAt = new Date().toISOString();
        const durationMs = 480 + Math.floor(Math.random() * 920);
        const estimatedBytes = Math.max(
          24_000,
          Math.round(asset.sizeBytes * (0.28 + Math.random() * 0.6))
        );

        let updatedJobRef: ConversionJob | null = null;
        let completedRepRef: AssetRepresentation | null = null;

        this.state = {
          ...this.state,
          jobs: this.state.jobs.map((j) => {
            if (j.id !== jobId) return j;
            updatedJobRef = {
              ...j,
              status: stage.status,
              progress: stage.progress,
              completedAt: stage.status === 'completed' ? doneAt : undefined,
              durationMs: stage.status === 'completed' ? durationMs : undefined,
            };
            return updatedJobRef;
          }),
          assets: this.state.assets.map((a) => {
            if (a.id !== asset.id) return a;
            if (stage.status !== 'completed') return a;
            const nextReps = a.representations.map((r) => {
              if (r.id !== pendingRepId) return r;
              completedRepRef = {
                ...r,
                status: 'ready',
                sizeBytes: estimatedBytes,
                generatedAt: doneAt,
                durationMs,
              };
              return completedRepRef;
            });
            return {
              ...a,
              status: 'ready',
              representations: nextReps,
            };
          }),
          usageSeries:
            stage.status === 'completed'
              ? this.state.usageSeries.map((pt, idx, arr) =>
                  idx === arr.length - 1
                    ? {
                        ...pt,
                        conversions: pt.conversions + 1,
                        apiRequests: pt.apiRequests + 2,
                      }
                    : pt
                )
              : this.state.usageSeries,
          notifications:
            stage.status === 'completed'
              ? [
                  {
                    id: generateId('ntf'),
                    title: 'Representation ready',
                    message: `${asset.filename} → ${input.targetFormat} completed in ${durationMs}ms.`,
                    timestamp: doneAt,
                    read: false,
                    type: 'success',
                  },
                  ...this.state.notifications,
                ]
              : this.state.notifications,
        };

        this.notify();

        if (updatedJobRef && input.onProgress) {
          input.onProgress(updatedJobRef);
        }
        if (
          stage.status === 'completed' &&
          updatedJobRef &&
          completedRepRef &&
          input.onComplete
        ) {
          input.onComplete(updatedJobRef, completedRepRef);
        }
      }, stage.delay);
    });

    return newJob;
  }

  retryJob(jobId: string): ConversionJob | null {
    const existing = this.state.jobs.find((j) => j.id === jobId);
    if (!existing) return null;
    return this.startConversionJob({
      assetId: existing.assetId,
      targetFormat: existing.targetFormat,
      optionsSummary: `${existing.optionsSummary} (retry)`,
    });
  }

  generateSignedUrl(input: {
    assetId: string;
    format: TargetRepresentationFormat;
    expiresInSeconds: number;
    permission: 'read' | 'download' | 'embed';
  }): SignedUrlResult {
    const expiresAt = new Date(
      Date.now() + input.expiresInSeconds * 1000
    ).toISOString();
    const expUnix = Math.floor(Date.now() / 1000) + input.expiresInSeconds;
    const signature = `sig_${Math.random().toString(36).slice(2, 14)}${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    const expiresInLabel =
      input.expiresInSeconds <= 900
        ? '15 minutes'
        : input.expiresInSeconds <= 3600
          ? '1 hour'
          : input.expiresInSeconds <= 86400
            ? '24 hours'
            : '7 days';

    const url = `https://edge.docpool.dev/v1/assets/${input.assetId}/content?format=${input.format.toLowerCase()}&perm=${input.permission}&exp=${expUnix}&sig=${signature}`;

    // Increment API counter slightly for realistic activity
    this.state = {
      ...this.state,
      usageSeries: this.state.usageSeries.map((pt, idx, arr) =>
        idx === arr.length - 1 ? { ...pt, apiRequests: pt.apiRequests + 1 } : pt
      ),
    };
    this.notify();

    return {
      assetId: input.assetId,
      format: input.format,
      url,
      expiresAt,
      expiresInLabel,
      permission: input.permission,
      signature,
    };
  }

  createApiKey(input: {
    name: string;
    environment: 'live' | 'test';
    permissions: ApiKeyRecord['permissions'];
  }): { record: ApiKeyRecord; fullSecret: string } {
    const randomBody = `${Math.random().toString(36).slice(2, 12)}${Math.random()
      .toString(36)
      .slice(2, 14)}`;
    const fullSecret = `dp_${input.environment}_${randomBody}`;
    const prefix = `dp_${input.environment}_${randomBody.slice(0, 4)}...${randomBody.slice(-4)}`;

    const record: ApiKeyRecord = {
      id: generateId('key'),
      workspaceId: this.state.activeWorkspaceId,
      name: input.name.trim(),
      prefix,
      environment: input.environment,
      permissions: input.permissions,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      status: 'active',
      requests30d: 0,
    };

    this.state = {
      ...this.state,
      apiKeys: [record, ...this.state.apiKeys],
    };
    this.notify();
    return { record, fullSecret };
  }

  revokeApiKey(keyId: string) {
    this.state = {
      ...this.state,
      apiKeys: this.state.apiKeys.map((k) =>
        k.id === keyId ? { ...k, status: 'revoked' } : k
      ),
    };
    this.notify();
  }

  createWebhook(input: {
    url: string;
    description: string;
    events: string[];
  }): WebhookEndpoint {
    const wh: WebhookEndpoint = {
      id: generateId('wh'),
      workspaceId: this.state.activeWorkspaceId,
      url: input.url.trim(),
      description: input.description.trim() || 'Custom event listener',
      events: input.events,
      signingSecret: `whsec_${Math.random().toString(36).slice(2, 16)}${Math.random()
        .toString(36)
        .slice(2, 12)}`,
      status: 'active',
      successRate: 100,
      lastDeliveredAt: null,
      recentDeliveries: [],
    };
    this.state = {
      ...this.state,
      webhooks: [wh, ...this.state.webhooks],
    };
    this.notify();
    return wh;
  }

  toggleWebhookStatus(webhookId: string) {
    this.state = {
      ...this.state,
      webhooks: this.state.webhooks.map((w) =>
        w.id === webhookId
          ? { ...w, status: w.status === 'active' ? 'paused' : 'active' }
          : w
      ),
    };
    this.notify();
  }

  sendTestWebhook(webhookId: string) {
    const now = new Date().toISOString();
    const latencyMs = 85 + Math.floor(Math.random() * 140);
    this.state = {
      ...this.state,
      webhooks: this.state.webhooks.map((w) =>
        w.id === webhookId
          ? {
              ...w,
              lastDeliveredAt: now,
              recentDeliveries: [
                {
                  id: generateId('del'),
                  event: w.events[0] ?? 'representation.completed',
                  httpStatus: 200,
                  latencyMs,
                  timestamp: now,
                },
                ...w.recentDeliveries.slice(0, 7),
              ],
            }
          : w
      ),
    };
    this.notify();
  }

  markAllNotificationsRead() {
    this.state = {
      ...this.state,
      notifications: this.state.notifications.map((n) => ({ ...n, read: true })),
    };
    this.notify();
  }
}

export const fileBridgeApi = new FileBridgeService();
