import { z } from "zod";

const phoneRegex = /^0\d{9,10}$/;

export const loginSchema = z.object({
  login: z.string().min(1, "Vui lòng nhập email hoặc số điện thoại"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    display_name: z
      .string()
      .min(1, "Vui lòng nhập tên hiển thị")
      .max(100, "Tên tối đa 100 ký tự"),
    email: z.string().email("Email không hợp lệ").max(255),
    phone: z
      .string()
      .regex(phoneRegex, "Số điện thoại không hợp lệ (VD: 0901234567)"),
    role: z.enum(["customer", "booster"], {
      message: "Vui lòng chọn vai trò",
    }),
    password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
    password_confirmation: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["password_confirmation"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const otpPhoneSchema = z.object({
  phone: z
    .string()
    .regex(phoneRegex, "Số điện thoại không hợp lệ (VD: 0901234567)"),
});
export type OtpPhoneInput = z.infer<typeof otpPhoneSchema>;
