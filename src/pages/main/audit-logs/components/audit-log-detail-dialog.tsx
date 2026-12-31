import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckIcon, CopyIcon } from "@/icons";
import { useState } from "react";
import { AUDIT_MODULE_LABELS, type AuditLogItem } from "../types";

interface AuditLogDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log: AuditLogItem | null;
}

function formatJson(value: Record<string, unknown> | null) {
  if (!value) return "— (Không có dữ liệu)";
  return JSON.stringify(value, null, 2);
}

export function AuditLogDetailDialog({
  open,
  onOpenChange,
  log,
}: AuditLogDetailDialogProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!log) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(log, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in non-HTTPS contexts
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-mono tabular-nums">
            Chi tiết nhật ký kiểm toán #{log?.id}
          </DialogTitle>
          <DialogDescription>
            Bản ghi bất biến (append-only) phục vụ kiểm toán tài chính, kho vận
            và điều phối.
          </DialogDescription>
        </DialogHeader>

        {log && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-gray-800 dark:bg-gray-900/60">
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Người thực hiện
                </p>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                  {log.actorFullName
                    ? `${log.actorFullName} (@${log.actorUsername})`
                    : "Hệ thống tự động"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Thời điểm / IP
                </p>
                <p className="mt-0.5 font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-white">
                  {new Date(log.createdAt).toLocaleString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}{" "}
                  · {log.ipAddress || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Phân hệ / Hành động
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="light" color="primary" size="sm">
                    {AUDIT_MODULE_LABELS[log.module]}
                  </Badge>
                  <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs dark:bg-gray-800">
                    {log.action}
                  </code>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Đối tượng tác động
                </p>
                <p className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums dark:text-white">
                  {log.entityType} {log.entityId ? `#${log.entityId}` : ""}
                </p>
              </div>
              {log.reason && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500 dark:text-gray-400">
                    Lý do
                  </p>
                  <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                    {log.reason}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-600 uppercase dark:text-gray-400">
                  Giá trị cũ (Old Values)
                </p>
                <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-200 tabular-nums dark:border-gray-800">
                  {formatJson(log.oldValues)}
                </pre>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-600 uppercase dark:text-gray-400">
                  Giá trị mới (New Values)
                </p>
                <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-emerald-300 tabular-nums dark:border-gray-800">
                  {formatJson(log.newValues)}
                </pre>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => void handleCopy()}
          >
            {copied ? (
              <>
                <CheckIcon className="size-4 text-emerald-600" aria-hidden="true" />
                Đã sao chép JSON
              </>
            ) : (
              <>
                <CopyIcon className="size-4" aria-hidden="true" />
                Sao chép JSON
              </>
            )}
          </Button>
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
