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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserFormValues,
  type UpdateUserFormValues,
} from "../schema";
import {
  USER_ROLE_LABELS,
  type CreateUserPayload,
  type DriverLicenseClass,
  type UpdateUserPayload,
  type UserDetail,
  type UserRole,
} from "../types";

const ROLES: UserRole[] = [
  "ADMIN",
  "SALES",
  "DISPATCHER",
  "ACCOUNTANT",
  "DRIVER",
];
const LICENSE_CLASSES: DriverLicenseClass[] = ["B2", "C", "D", "E", "FC"];

const selectClassName =
  "h-11 w-full cursor-pointer rounded-[10px] border border-slate-300 bg-white ps-3.5 pe-9 text-sm text-slate-800 shadow-theme-xs outline-hidden transition-colors duration-150 focus:border-slate-500 focus:ring-3 focus:ring-slate-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CreateUserPayload) => Promise<void>;
}

export function CreateUserDialog({
  open,
  onOpenChange,
  onSubmit,
}: CreateUserDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    mode: "onBlur",
    defaultValues: {
      username: "",
      email: "",
      password: "",
      fullName: "",
      phone: "",
      role: "SALES",
      includeDriverProfile: true,
      driverCode: "",
      licenseNumber: "",
      licenseClass: "C",
      licenseExpiryDate: "",
      driverNotes: "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });
  const includeDriverProfile = useWatch({
    control,
    name: "includeDriverProfile",
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitError(null);
      reset();
    }
    onOpenChange(nextOpen);
  };

  const handleFormSubmit = async (values: CreateUserFormValues) => {
    setSubmitError(null);
    try {
      const payload: CreateUserPayload = {
        username: values.username,
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        phone: values.phone || null,
        role: values.role,
        driverProfile:
          values.role === "DRIVER" && values.includeDriverProfile
            ? {
                driverCode: values.driverCode || "",
                licenseNumber: values.licenseNumber || "",
                licenseClass: values.licenseClass || "C",
                licenseExpiryDate: values.licenseExpiryDate || null,
                notes: values.driverNotes || null,
              }
            : null,
      };
      await onSubmit(payload);
      reset();
      onOpenChange(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Không thể tạo tài khoản",
      );
      queueMicrotask(() => errorRef.current?.focus());
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Tạo tài khoản người dùng mới</DialogTitle>
          <DialogDescription>
            Tạo tài khoản cho nhân viên nội bộ hoặc tài xế vận tải trong hệ
            thống CMLS.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.username}>
              <FieldLabel>Tên đăng nhập *</FieldLabel>
              <Input
                aria-invalid={!!errors.username}
                placeholder="vd: sales02"
                {...register("username")}
              />
              <FieldError>{errors.username?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.role}>
              <FieldLabel>Vai trò vận hành *</FieldLabel>
              <select className={selectClassName} {...register("role")}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {USER_ROLE_LABELS[r]} ({r})
                  </option>
                ))}
              </select>
              <FieldError>{errors.role?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.fullName}>
              <FieldLabel>Họ và tên *</FieldLabel>
              <Input
                aria-invalid={!!errors.fullName}
                placeholder="Nguyễn Văn A"
                {...register("fullName")}
              />
              <FieldError>{errors.fullName?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.phone}>
              <FieldLabel>Số điện thoại</FieldLabel>
              <Input
                aria-invalid={!!errors.phone}
                placeholder="0905123456"
                {...register("phone")}
              />
              <FieldError>{errors.phone?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.email}>
              <FieldLabel>Email *</FieldLabel>
              <Input
                type="email"
                aria-invalid={!!errors.email}
                placeholder="ten@dunghien-vlxd.vn"
                {...register("email")}
              />
              <FieldError>{errors.email?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.password}>
              <FieldLabel>Mật khẩu khởi tạo *</FieldLabel>
              <Input
                type="password"
                aria-invalid={!!errors.password}
                placeholder="Tối thiểu 8 ký tự"
                {...register("password")}
              />
              <FieldError>{errors.password?.message}</FieldError>
            </Field>
          </div>

          {selectedRole === "DRIVER" && (
            <div className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 dark:border-orange-500/30 dark:bg-orange-500/10">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-orange-900 dark:text-orange-300">
                <input
                  type="checkbox"
                  className="size-4 cursor-pointer rounded border-slate-300"
                  {...register("includeDriverProfile")}
                />
                Khởi tạo kèm hồ sơ tài xế (GPLX & mã tài xế)
              </label>

              {includeDriverProfile && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field data-invalid={!!errors.driverCode}>
                    <FieldLabel>Mã tài xế *</FieldLabel>
                    <Input
                      aria-invalid={!!errors.driverCode}
                      placeholder="TX-003"
                      {...register("driverCode")}
                    />
                    <FieldError>{errors.driverCode?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.licenseNumber}>
                    <FieldLabel>Số GPLX *</FieldLabel>
                    <Input
                      aria-invalid={!!errors.licenseNumber}
                      placeholder="430199001234"
                      {...register("licenseNumber")}
                    />
                    <FieldError>{errors.licenseNumber?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.licenseClass}>
                    <FieldLabel>Hạng GPLX *</FieldLabel>
                    <select
                      className={selectClassName}
                      {...register("licenseClass")}
                    >
                      {LICENSE_CLASSES.map((cls) => (
                        <option key={cls} value={cls}>
                          Hạng {cls}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field>
                    <FieldLabel>Ngày hết hạn GPLX</FieldLabel>
                    <Input
                      type="date"
                      className="native-date-picker cursor-pointer"
                      {...register("licenseExpiryDate")}
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field>
                      <FieldLabel>Ghi chú tài xế</FieldLabel>
                      <Textarea
                        rows={2}
                        placeholder="Tuyến đường phụ trách, kinh nghiệm..."
                        {...register("driverNotes")}
                      />
                    </Field>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={() => handleOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer bg-[#EA580C] text-white transition-colors duration-150 hover:bg-[#C2410C]"
            >
              {isSubmitting ? "Đang tạo..." : "Tạo tài khoản"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserDetail | null;
  onSubmit: (id: number, payload: UpdateUserPayload) => Promise<void>;
}

export function EditUserDialog({
  open,
  onOpenChange,
  user,
  onSubmit,
}: EditUserDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    mode: "onBlur",
    defaultValues: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      role: user?.role ?? "SALES",
      reason: "",
    },
  });

  const handleFormSubmit = async (values: UpdateUserFormValues) => {
    if (!user) return;
    setSubmitError(null);
    try {
      await onSubmit(user.id, {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || null,
        avatarUrl: user.avatarUrl,
        role: values.role,
        reason: values.reason || null,
      });
      onOpenChange(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Không thể cập nhật tài khoản",
      );
      queueMicrotask(() => errorRef.current?.focus());
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cập nhật tài khoản & phân công vai trò</DialogTitle>
          <DialogDescription>
            {user
              ? `Chỉnh sửa thông tin hoặc điều chuyển vai trò cho @${user.username}.`
              : ""}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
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

          <Field data-invalid={!!errors.fullName}>
            <FieldLabel>Họ và tên *</FieldLabel>
            <Input
              aria-invalid={!!errors.fullName}
              {...register("fullName")}
            />
            <FieldError>{errors.fullName?.message}</FieldError>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.email}>
              <FieldLabel>Email *</FieldLabel>
              <Input
                type="email"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError>{errors.email?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.phone}>
              <FieldLabel>Số điện thoại</FieldLabel>
              <Input aria-invalid={!!errors.phone} {...register("phone")} />
              <FieldError>{errors.phone?.message}</FieldError>
            </Field>
          </div>

          <Field data-invalid={!!errors.role}>
            <FieldLabel>Vai trò vận hành *</FieldLabel>
            <select className={selectClassName} {...register("role")}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {USER_ROLE_LABELS[r]} ({r})
                </option>
              ))}
            </select>
            <FieldError>{errors.role?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Lý do thay đổi (lưu vào Audit Log)</FieldLabel>
            <Textarea
              rows={2}
              placeholder="vd: Điều chuyển nhân sự sang bộ phận điều phối"
              {...register("reason")}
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
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer bg-[#EA580C] text-white transition-colors duration-150 hover:bg-[#C2410C]"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
