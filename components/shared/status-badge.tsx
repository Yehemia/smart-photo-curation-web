import {
  Aperture,
  CheckCircle,
  Clock,
  UploadSimple,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import type { CurationStatus, ProcessingStatus } from "@/types/curation";
import type { ExportStatus } from "@/types/export";

const CURATION_META: Record<
  CurationStatus,
  { label: string; variant: "keep" | "reject" | "pending"; Icon: typeof CheckCircle }
> = {
  keep: { label: "Keep", variant: "keep", Icon: CheckCircle },
  reject: { label: "Reject", variant: "reject", Icon: XCircle },
  pending: { label: "Pending", variant: "pending", Icon: Clock },
};

export function CurationStatusBadge({
  status,
  className,
}: {
  status: CurationStatus;
  className?: string;
}) {
  const { label, variant, Icon } = CURATION_META[status];
  return (
    <Badge variant={variant} className={className}>
      <Icon weight="bold" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

const PROCESSING_META: Record<
  ProcessingStatus,
  {
    label: string;
    variant: "processing" | "pending" | "keep" | "reject";
    Icon: typeof Aperture;
  }
> = {
  uploading: { label: "Uploading", variant: "processing", Icon: UploadSimple },
  queued: { label: "Queued", variant: "pending", Icon: Clock },
  processing: { label: "Processing", variant: "processing", Icon: Aperture },
  completed: { label: "Completed", variant: "keep", Icon: CheckCircle },
  failed: { label: "Failed", variant: "reject", Icon: WarningCircle },
};

export function ProcessingStatusBadge({
  status,
  className,
}: {
  status: ProcessingStatus;
  className?: string;
}) {
  const { label, variant, Icon } = PROCESSING_META[status];
  return (
    <Badge variant={variant} className={className}>
      <Icon weight="bold" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

const EXPORT_META: Record<
  ExportStatus,
  {
    label: string;
    variant: "processing" | "pending" | "keep" | "reject";
    Icon: typeof Aperture;
  }
> = {
  queued: { label: "Queued", variant: "pending", Icon: Clock },
  processing: { label: "Processing", variant: "processing", Icon: Aperture },
  completed: { label: "Completed", variant: "keep", Icon: CheckCircle },
  failed: { label: "Failed", variant: "reject", Icon: WarningCircle },
};

export function ExportStatusBadge({
  status,
  className,
}: {
  status: ExportStatus;
  className?: string;
}) {
  const { label, variant, Icon } = EXPORT_META[status];
  return (
    <Badge variant={variant} className={className}>
      <Icon weight="bold" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
