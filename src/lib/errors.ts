import { isAxiosError } from "axios";
import type { ApiError } from "@/types/api";

export interface NormalizedError {
  status: number;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string>;
  retryAfter?: number;
}

const DEFAULT_MESSAGES: Record<number, string> = {
  401: "Vui lòng đăng nhập để tiếp tục.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu.",
  409: "Thao tác xung đột, vui lòng tải lại.",
  422: "Dữ liệu không hợp lệ.",
  429: "Bạn thao tác quá nhanh, vui lòng thử lại sau.",
  500: "Lỗi hệ thống, vui lòng thử lại sau.",
};

export function normalizeApiError(err: unknown): NormalizedError {
  if (isAxiosError<ApiError>(err)) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data;
    const retryAfter = Number(err.response?.headers?.["retry-after"]) || undefined;

    const fieldErrors = data?.errors
      ? Object.fromEntries(
          Object.entries(data.errors).map(([k, v]) => [k, v[0]])
        )
      : undefined;

    return {
      status,
      code: data?.error,
      message:
        data?.message ??
        DEFAULT_MESSAGES[status] ??
        "Đã có lỗi xảy ra.",
      fieldErrors,
      retryAfter,
    };
  }

  return { status: 0, message: "Không thể kết nối máy chủ." };
}
