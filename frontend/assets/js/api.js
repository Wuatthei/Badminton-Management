import { CONFIG } from './config.js';
import { MockService } from './mock-service.js';

// One action maps to one future PHP file. Views only depend on this interface.
const endpoints = {
  read: 'system/bootstrap.php', session: 'auth/session.php', login: 'auth/login.php',
  logout: 'auth/logout.php', register: 'auth/register.php', quote: 'bookings/quote.php',
  'booking.save': 'bookings/save.php', 'booking.transition': 'bookings/change_status.php',
  'booking.services': 'bookings/update_services.php', 'invoice.create': 'invoices/create.php',
  'payment.create': 'payments/create.php', 'profile.save': 'auth/update_profile.php',
  'password.change': 'auth/change_password.php', 'settings.save': 'settings/update.php',
};
export async function request(action, payload = {}) {
  if (CONFIG.USE_MOCK_DATA) return MockService.execute(action, payload);
  const entityNames = { timeSlots: 'time_slots' };
  const entity = entityNames[payload.entity] || payload.entity;
  const endpoint = ['save', 'remove'].includes(action)
    ? `${entity}/${action === 'remove' ? 'delete' : payload.record?.id ? 'update' : 'create'}.php`
    : endpoints[action];
  if (!endpoint) throw new Error('Thao tác chưa được cấu hình API.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/${endpoint}`, {
      method: 'POST', credentials: 'same-origin', signal: controller.signal,
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok || result.success === false) throw new Error(result.message || 'Không thể xử lý yêu cầu.');
    return result.data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Yêu cầu quá thời gian chờ. Vui lòng thử lại.');
    throw error;
  } finally { clearTimeout(timeout); }
}
