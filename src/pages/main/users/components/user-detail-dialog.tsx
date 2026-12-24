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
            Thông tin tài khoản, vai trò vận hành và hồ sơ tài xế (nếu có).
          </DialogDescription>
        </DialogHeader>

        {loading || !user ? (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Đang tải thông tin người dùng...
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
              <div>
                <p className="text-base font-semibold text-gray-900 dark:text-white">
                  {user.fullName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  @{user.username} · {user.email}
                </p>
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

            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Số điện thoại
                </p>
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {user.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Đăng nhập gần nhất
                </p>
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {formatDateTime(user.lastLoginAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Người tạo / Ngày tạo
                </p>
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {user.createdByName || "Hệ thống"} ·{" "}
                  {formatDateTime(user.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Cập nhật gần nhất
                </p>
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {user.updatedByName ? `${user.updatedByName} · ` : ""}
                  {formatDateTime(user.updatedAt)}
                </p>
              </div>
            </div>

            {user.role === "DRIVER" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                <p className="mb-3 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  Hồ sơ tài xế
                </p>
                {user.driverProfile ? (
                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Mã tài xế
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.driverProfile.driverCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Số GPLX / Hạng bằng
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.driverProfile.licenseNumber} (Hạng{" "}
                        {user.driverProfile.licenseClass})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Hạn GPLX
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.driverProfile.licenseExpiryDate || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Trạng thái sẵn sàng
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.driverProfile.availabilityStatus}
                      </p>
                    </div>
                    {user.driverProfile.notes && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Ghi chú
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.driverProfile.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Chưa liên kết hồ sơ tài xế trong phân hệ Đội xe.
                  </p>
                )}
              </div>
            )}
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
