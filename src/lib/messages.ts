/**
 * Centralized user-facing error / status messages in Vietnamese with full
 * diacritics. Routes previously scattered identical strings across 15+
 * files in unaccented "Vietlish" ("Qua nhieu yeu cau"), so this module
 * exists to (a) make the UI consistent and (b) make a future i18n pass
 * trivial — swap this object for a `t(key)` lookup.
 *
 * Keys are stable identifiers (SCREAMING_SNAKE_CASE), values are the
 * Vietnamese text shown to end users.
 */
export const MSG = {
  // Generic
  INVALID_DATA: "Dữ liệu không hợp lệ",
  SERVER_ERROR: "Lỗi máy chủ",
  UNAUTHORIZED: "Không có quyền truy cập",
  FORBIDDEN: "Không được phép",
  TOO_MANY_REQUESTS: "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
  INVALID_ID: "ID không hợp lệ",

  // Auth — login
  LOGIN_TOO_MANY_EMAIL: "Quá nhiều lần thử. Vui lòng đợi 5 phút.",
  LOGIN_TOO_MANY_IP: "Quá nhiều lần thử từ địa chỉ này. Vui lòng đợi 5 phút.",

  // Auth — register
  REGISTER_FAILED: "Không thể đăng ký. Vui lòng thử lại sau.",
  EMAIL_IN_USE: "Email đã được sử dụng",

  // Auth — password
  EMAIL_REQUIRED: "Email là bắt buộc",
  CURRENT_PW_REQUIRED: "Vui lòng nhập mật khẩu hiện tại",
  CURRENT_PW_INVALID: "Mật khẩu hiện tại không đúng",
  PASSWORD_MIN_6: "Mật khẩu mới phải có ít nhất 6 ký tự",
  PASSWORD_MIN_8: "Mật khẩu phải có ít nhất 8 ký tự",
  PASSWORD_UPDATED: "Mật khẩu đã được cập nhật thành công",
  ACCOUNT_NOT_FOUND: "Không tìm thấy tài khoản",
  RESET_LINK_INVALID: "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn",
  /**
   * Anti-enumeration message: returned whether or not the email exists in
   * the DB. Do not branch the response shape on existence.
   */
  RESET_EMAIL_SENT:
    "Nếu email tồn tại, bạn sẽ nhận được liên kết đặt lại mật khẩu",

  // Bookings
  BOOKING_NOT_FOUND: "Không tìm thấy đơn đặt phòng",
  BOOKINGS_LOAD_FAILED: "Không thể tải danh sách đặt phòng",
  BOOKING_CREATE_FAILED: "Không thể tạo đơn đặt phòng",
  BOOKING_UPDATE_FAILED: "Không thể cập nhật đơn đặt phòng",

  // Contacts
  CONTACT_NOT_FOUND: "Không tìm thấy liên hệ",
  CONTACTS_LOAD_FAILED: "Không thể tải danh sách liên hệ",
  CONTACT_SEND_FAILED: "Không thể gửi liên hệ",
  CONTACT_UPDATE_FAILED: "Không thể cập nhật liên hệ",

  // Payments
  PAYMENT_ALREADY_PAID: "Đơn này đã được thanh toán",
  PAYMENT_INFO_INVALID: "Thông tin thanh toán không hợp lệ",
  PAYMENT_SIGNATURE_INVALID: "Chữ ký không hợp lệ",
  PAYMENT_CREATE_FAILED: "Không thể tạo thanh toán",
  PAYMENT_VERIFY_FAILED: "Không thể xác nhận thanh toán",
  PAYMENT_CONFIRMED_BY_GATEWAY:
    "Thanh toán đã được xác nhận bởi cổng thanh toán.",
  PAYMENT_AWAITING_VERIFICATION:
    "Cảm ơn bạn! Chúng tôi đã nhận được xác nhận. Đơn sẽ được kích hoạt sau khi đối soát sao kê (thường trong 1-2 giờ làm việc).",

  // Cruises (admin)
  CRUISE_NOT_FOUND: "Không tìm thấy du thuyền",
  CRUISE_READ_FAILED: "Không thể đọc danh sách du thuyền",
  CRUISE_CREATE_FAILED: "Không thể tạo du thuyền",
  CRUISE_UPDATE_FAILED: "Không thể cập nhật du thuyền",
  CRUISE_DELETE_FAILED: "Không thể xóa du thuyền",

  // Hotels (admin)
  HOTEL_NOT_FOUND: "Không tìm thấy khách sạn",
  HOTEL_READ_FAILED: "Không thể đọc danh sách khách sạn",
  HOTEL_CREATE_FAILED: "Không thể tạo khách sạn",
  HOTEL_UPDATE_FAILED: "Không thể cập nhật khách sạn",
  HOTEL_DELETE_FAILED: "Không thể xóa khách sạn",

  // Blogs (admin)
  BLOG_NOT_FOUND: "Không tìm thấy bài viết",
  BLOG_READ_FAILED: "Không thể đọc danh sách bài viết",
  BLOG_CREATE_FAILED: "Không thể tạo bài viết",
  BLOG_UPDATE_FAILED: "Không thể cập nhật bài viết",
  BLOG_DELETE_FAILED: "Không thể xóa bài viết",
} as const;

export type MsgKey = keyof typeof MSG;

/**
 * Customer-initiated "I paid" claim, recorded as a booking note so admin
 * can reconcile against bank statements. `paymentRef` is the MXV-… ref we
 * handed back to the customer when they chose bank transfer. The ISO
 * timestamp is injected by the caller so it matches the DB write clock.
 *
 * Not in `MSG` because it's a templated string, not a static key, and
 * it's stored (audit log) rather than shown as a flash message.
 */
export function paymentClaimNote(
  paymentRef: string,
  timestampIso: string
): string {
  return `[${timestampIso}] Khách hàng xác nhận đã chuyển khoản (ref: ${paymentRef}). Vui lòng kiểm tra sao kê và xác nhận.`;
}
