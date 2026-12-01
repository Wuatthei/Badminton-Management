import { CONFIG } from './config.js';
import { MockService } from './mock-service.js?v=login-20261201';

// One action maps to one future PHP file. Views only depend on this interface.
const endpoints = {
  read: 'system/bootstrap.php', session: 'login.php', login: 'login.php',
  logout: 'logout.php', register: 'register.php', quote: 'bookings/quote.php',
  'booking.save': 'bookings/save.php', 'booking.transition': 'bookings/change_status.php',
  'booking.services': 'bookings/update_services.php', 'invoice.create': 'invoices/create.php',
  'payment.create': 'payments/create.php', 'profile.save': 'auth/update_profile.php',
  'password.change': 'auth/change_password.php', 'settings.save': 'settings/update.php',
};
export async function request(action, payload = {}) {
  // Danh tính luôn được xác thực bằng PHP, kể cả khi dữ liệu nghiệp vụ còn là mẫu.
  const isRegistration = action === 'register';
  const isAuthentication = action === 'login' || action === 'session';
  const isLogout = action === 'logout';
  if (!isRegistration && !isAuthentication && !isLogout && CONFIG.USE_MOCK_DATA) {
    return MockService.execute(action, payload, await request('session'));
  }
  const entityNames = { timeSlots: 'time_slots' };
  const entity = entityNames[payload.entity] || payload.entity;
  const endpoint = ['save', 'remove'].includes(action)
    ? `${entity}/${action === 'remove' ? 'delete' : payload.record?.id ? 'update' : 'create'}.php`
    : endpoints[action];
  if (!endpoint) throw new Error('Thao tác chưa được cấu hình API.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const url = isRegistration || isAuthentication || isLogout
      ? new URL(`../../../backend/api/${isRegistration ? 'register' : isLogout ? 'logout' : 'login'}.php`, import.meta.url).href
      : `${CONFIG.API_BASE_URL}/${endpoint}`;
    const response = await fetch(url, {
      method: 'POST', credentials: 'same-origin', signal: controller.signal,
      headers: isLogout ? { 'X-Requested-With': 'XMLHttpRequest' } : { 'Content-Type': 'application/json' },
      body: isLogout ? undefined : JSON.stringify(action === 'session' ? { action: 'session' } : payload),
    });
    let result;
    try { result = await response.json(); }
    catch { throw new Error('Máy chủ trả về phản hồi không hợp lệ. Vui lòng thử lại sau.'); }
    if (!response.ok || !result || result.success === false || ((isRegistration || isAuthentication || isLogout) && result.success !== true)) {
      throw new Error(result?.message || 'Không thể xử lý yêu cầu.');
    }
    if (isAuthentication) {
      if (action === 'session' && result.data === null) return null;
      const user = result.data;
      if (!user || !['admin', 'staff', 'customer'].includes(user.role) || !Number.isInteger(user.id) || typeof user.full_name !== 'string') {
        throw new Error('Thông tin phiên đăng nhập không hợp lệ.');
      }
      return { ...user, name: user.full_name, avatar: '', personId: null, status: 'active' };
    }
    return isRegistration || isLogout ? result : result.data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Yêu cầu quá thời gian chờ. Vui lòng thử lại.');
    if ((isRegistration || isAuthentication || isLogout) && error instanceof TypeError) throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.');
    throw error;
  } finally { clearTimeout(timeout); }
}
