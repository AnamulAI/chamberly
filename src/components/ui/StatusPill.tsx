import type { Status } from "../../domain/queue";

interface Props {
  status: Status;
  label: string;
}

const STATUS_STYLES: Record<Status, string> = {
  waiting: "bg-blue-50 text-blue-700 border border-blue-200",
  in_room: "bg-green-50 text-green-700 border border-green-200",
  done: "bg-ink-100 text-ink-500 border border-ink-200",
  absent: "bg-red-50 text-red-700 border border-red-200",
  report_only: "bg-warn-50 text-warn-700 border border-warn-200",
};

export default function StatusPill({ status, label }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-small font-medium rounded-full px-2.5 py-0.5 ${STATUS_STYLES[status]}`}
    >
      {label}
    </span>
  );
}
