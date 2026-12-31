import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { lockUserSchema, type LockUserFormValues } from "../schema";
import type { UserSummary } from "../types";

interface UserStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserSummary | null;
  mode: "lock" | "unlock";
  onConfirm: (id: number, reason: string) => Promise<void>;
}

export function UserStatusDialog({
  open,
  onOpenChange,
  user,
  mode,
  onConfirm,
}: UserStatusDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [unlockReason, setUnlockReason] = useState("");
  const [submittingUnlock, setSubmittingUnlock] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LockUserFormValues>({
    resolver: zodResolver(lockUserSchema),
    mode: "onBlur",
    defaultValues: { reason: "" },
  });

  const handleLock = async (values: LockUserFormValues) => {
    if (!user) return;
    setSubmitError(null);
    try {
      await onConfirm(user.id, values.reason);
      onOpenChange(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Không thể khóa tài khoản",
      );
      queueMicrotask(() => errorRef.current?.focus());
    }
  };

  const handleUnlock = async () => {
    if (!user) return;
    setSubmitError(null);
    setSubmittingUnlock(true);
    try {
      await onConfirm(user.id, unlockReason);
      onOpenChange(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Không thể mở khóa tài khoản",
      );
      queueMicrotask(() => errorRef.current?.focus());
    } finally {
      setSubmittingUnlock(false);
    }
  };

  const isLock = mode === "lock";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isLock ? "Khóa tài khoản người dùng" : "Mở khóa tài khoản"}
          </DialogTitle>
          <DialogDescription>
            {user
              ? isLock
                ? `Khóa tài khoản @${user.username} (${user.fullName}) sẽ thu hồi ngay toàn bộ phiên đăng nhập đang hoạt động.`
                : `Khôi phục quyền truy cập hệ thống cho tài khoản @${user.username} (${user.fullName}).`
              : ""}
          </DialogDescription>
        </DialogHeader>

        {submitError && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 outline-hidden dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
          >
            {submitError}
          </div>
        )}

        {isLock ? (
          <form onSubmit={handleSubmit(handleLock)} className="space-y-4">
            <Field data-invalid={!!errors.reason}>
              <FieldLabel>Lý do khóa tài khoản *</FieldLabel>
              <Textarea
                rows={3}
                aria-invalid={!!errors.reason}
                placeholder="Nhập lý do khóa tài khoản (lưu vào Audit Log)..."
                {...register("reason")}
              />
              <FieldError>{errors.reason?.message}</FieldError>
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={() => onOpenChange(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="destructive"
                className="cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang khóa..." : "Xác nhận khóa"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="space-y-4">
            <Field>
              <FieldLabel>Ghi chú mở khóa (tuỳ chọn)</FieldLabel>
              <Textarea
                rows={2}
                placeholder="vd: Nhân sự quay lại làm việc"
                value={unlockReason}
                onChange={(e) => setUnlockReason(e.target.value)}
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={() => onOpenChange(false)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                className="cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={submittingUnlock}
                onClick={handleUnlock}
              >
                {submittingUnlock ? "Đang mở khóa..." : "Xác nhận mở khóa"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
