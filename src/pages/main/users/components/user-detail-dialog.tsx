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
import { TruckDeliveryIcon } from "@/icons";
import { getInitials } from "@/utils";
import {
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
  type UserDetail,
} from "../types";

interface UserDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserDetail | null;
  loading?: boolean;
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export function UserDetailDialog({
  open,
  onOpenChange,
  user,
  loading = false,
}: UserDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Chi tiết tài khoản người dùng</DialogTitle>
          <DialogDescription>
            Thông tin nhân sự, vai trò vận hành và hồ sơ tài xế liên kết.
          </DialogDescription>
        </DialogHeader>

        {loading || !user ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-gray-400">
            Đang tải thông tin người dùng...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-gray-800 dark:bg-gray-900/60">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-sm font-semibold text-slate-800 dark:bg-gray-800 dark:text-white">
                  {getInitials(user.fullName)}
                </span>
                <div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {user.fullName}
                  </p>
                  <p className="font-mono text-xs text-slate-500 dark:text-gray-400">
                    @{user.username} · {user.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="light" color="primary" size="sm">
                  {USER_ROLE_LABELS[user.role]}
                </Badge>
                <Badge
                  variant="light"
                  color={
                    user.status === "ACTIVE"
                      ? "success"
                      : user.status === "LOCKED"
                        ? "error"
                        : "gray"
                  }
                  size="sm"
                >
                  {USER_STATUS_LABELS[user.status]}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-2 dark:border-gray-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Số điện thoại
                </p>
                <p className="mt-0.5 font-mono font-medium text-slate-800 tabular-nums dark:text-white/90">
                  {user.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Đăng nhập gần nhất
                </p>
                <p className="mt-0.5 font-mono text-xs font-medium text-slate-800 tabular-nums dark:text-white/90">
                  {formatDateTime(user.lastLoginAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Người tạo / Ngày tạo
                </p>
                <p className="mt-0.5 font-medium text-slate-800 dark:text-white/90">
                  {user.createdByName || "Hệ thống"}
                </p>
                <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-gray-400">
                  {formatDateTime(user.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Cập nhật gần nhất
                </p>
                <p className="mt-0.5 font-medium text-slate-800 dark:text-white/90">
                  {user.updatedByName || "—"}
                </p>
                <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-gray-400">
                  {formatDateTime(user.updatedAt)}
                </p>
              </div>
            </div>

            {user.role === "DRIVER" && (
              <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-500/30 dark:bg-orange-500/10">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-orange-900 dark:text-orange-300">
                  <TruckDeliveryIcon className="size-4" aria-hidden="true" />
                  Hồ sơ tài xế
                </div>
                {user.driverProfile ? (
                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        Mã tài xế
                      </p>
                      <p className="font-mono font-semibold text-slate-900 dark:text-white">
                        {user.driverProfile.driverCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        Số GPLX / Hạng bằng
                      </p>
                      <p className="font-mono font-medium text-slate-900 tabular-nums dark:text-white">
                        {user.driverProfile.licenseNumber} (Hạng{" "}
                        {user.driverProfile.licenseClass})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        Hạn GPLX
                      </p>
                      <p className="font-mono font-medium text-slate-900 tabular-nums dark:text-white">
                        {user.driverProfile.licenseExpiryDate || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        Trạng thái sẵn sàng
                      </p>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {user.driverProfile.availabilityStatus}
                      </p>
                    </div>
                    {user.driverProfile.notes && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-slate-500 dark:text-gray-400">
                          Ghi chú
                        </p>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {user.driverProfile.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-orange-800 dark:text-orange-300">
                    Chưa liên kết hồ sơ tài xế trong phân hệ Đội xe.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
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
