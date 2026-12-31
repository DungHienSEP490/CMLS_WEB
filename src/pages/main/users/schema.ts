import { z } from "zod";

const driverProfileSchema = z.object({
  driverCode: z
    .string()
    .trim()
    .min(1, "Mã tài xế không được để trống")
    .max(32, "Mã tài xế tối đa 32 ký tự"),
  licenseNumber: z
    .string()
    .trim()
    .min(1, "Số GPLX không được để trống")
    .max(40, "Số GPLX tối đa 40 ký tự"),
  licenseClass: z.enum(["B2", "C", "D", "E", "FC"]),
  licenseExpiryDate: z.string().optional(),
  notes: z.string().optional(),
});

export const createUserSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Tên đăng nhập từ 3 đến 64 ký tự")
      .max(64, "Tên đăng nhập từ 3 đến 64 ký tự")
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        "Chỉ gồm chữ cái, số, dấu chấm, gạch dưới hoặc gạch ngang",
      ),
    email: z
      .string()
      .trim()
      .email("Email không đúng định dạng")
      .max(150, "Email tối đa 150 ký tự"),
    password: z
      .string()
      .min(8, "Mật khẩu tối thiểu 8 ký tự")
      .max(100, "Mật khẩu tối đa 100 ký tự"),
    fullName: z
      .string()
      .trim()
      .min(1, "Họ và tên không được để trống")
      .max(150, "Họ và tên tối đa 150 ký tự"),
    phone: z.string().trim().max(20, "Số điện thoại tối đa 20 ký tự").optional(),
    role: z.enum(["ADMIN", "SALES", "DISPATCHER", "ACCOUNTANT", "DRIVER"]),
    includeDriverProfile: z.boolean().optional(),
    driverCode: z.string().optional(),
    licenseNumber: z.string().optional(),
    licenseClass: z.enum(["B2", "C", "D", "E", "FC"]).optional(),
    licenseExpiryDate: z.string().optional(),
    driverNotes: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.role === "DRIVER" && val.includeDriverProfile) {
      const parsed = driverProfileSchema.safeParse({
        driverCode: val.driverCode ?? "",
        licenseNumber: val.licenseNumber ?? "",
        licenseClass: val.licenseClass ?? "C",
        licenseExpiryDate: val.licenseExpiryDate,
        notes: val.driverNotes,
      });
      if (!parsed.success) {
        parsed.error.issues.forEach((issue) => {
          ctx.addIssue({
            code: "custom",
            path: issue.path,
            message: issue.message,
          });
        });
      }
    }
  });

export const updateUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Họ và tên không được để trống")
    .max(150, "Họ và tên tối đa 150 ký tự"),
  email: z
    .string()
    .trim()
    .email("Email không đúng định dạng")
    .max(150, "Email tối đa 150 ký tự"),
  phone: z.string().trim().max(20, "Số điện thoại tối đa 20 ký tự").optional(),
  role: z.enum(["ADMIN", "SALES", "DISPATCHER", "ACCOUNTANT", "DRIVER"]),
  reason: z.string().trim().optional(),
});

export const lockUserSchema = z.object({
  reason: z.string().trim().min(1, "Vui lòng nhập lý do khóa tài khoản"),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
export type LockUserFormValues = z.infer<typeof lockUserSchema>;
