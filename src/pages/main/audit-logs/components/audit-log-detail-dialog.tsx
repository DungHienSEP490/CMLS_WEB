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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Chi tiết nhật ký kiểm toán #{log?.id}</DialogTitle>
          <DialogDescription>
            Bản ghi bất biến (append-only) phục vụ kiểm toán tài chính, kho vận
            và điều phối.
          </DialogDescription>
        </DialogHeader>

        {log && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 dark:border-gray-800 dark:bg-gray-900/50">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Người thực hiện
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {log.actorFullName
                    ? `${log.actorFullName} (@${log.actorUsername})`
                    : "Hệ thống tự động"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Thời điểm / IP
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {new Date(log.createdAt).toLocaleString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}{" "}
                  · {log.ipAddress || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Phân hệ / Hành động
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="light" color="primary" size="sm">
                    {AUDIT_MODULE_LABELS[log.module]}
                  </Badge>
                  <code className="rounded bg-gray-200/70 px-1.5 py-0.5 text-xs dark:bg-gray-800">
                    {log.action}
                  </code>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Đối tượng tác động
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {log.entityType} {log.entityId ? `#${log.entityId}` : ""}
                </p>
              </div>
              {log.reason && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Lý do
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {log.reason}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-semibold text-gray-600 uppercase dark:text-gray-400">
                  Giá trị cũ (Old Values)
                </p>
                <pre className="max-h-60 overflow-auto rounded-xl border border-gray-200 bg-gray-950 p-3 text-xs text-gray-100 dark:border-gray-800">
                  {formatJson(log.oldValues)}
                </pre>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-gray-600 uppercase dark:text-gray-400">
                  Giá trị mới (New Values)
                </p>
                <pre className="max-h-60 overflow-auto rounded-xl border border-gray-200 bg-gray-950 p-3 text-xs text-emerald-300 dark:border-gray-800">
                  {formatJson(log.newValues)}
                </pre>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
