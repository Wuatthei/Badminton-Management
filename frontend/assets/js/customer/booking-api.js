import { CONFIG } from '../config.js';

export function bookingRequest(action, data = {}) {
  return postBooking('/customer-booking/' + action + '.php', data);
}

export function requestBookingQr(bookingId) {
  return postBooking('/payments/generate-qr.php', { booking_id: bookingId });
}

export function reportBookingTransfer(bookingId) {
  return postBooking('/payments/report-transfer.php', { booking_id: bookingId });
}

export function requestPaymentStatus(bookingId) {
  return postBooking('/payments/status.php', { booking_id: bookingId });
}

export function downloadBookingQr(bookingId) {
  return postBooking('/payments/download-qr.php', { booking_id: bookingId }, true);
}

async function postBooking(path, data, download = false) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(CONFIG.API_BASE_URL + path, {
      method: 'POST', credentials: 'same-origin', signal: controller.signal,
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    });
    if (download && response.ok) {
      const ext = response.headers.get('Content-Type')?.includes('svg') ? 'svg' : 'png';
      return { blob: await response.blob(), ext };
    }
    const result = await response.json();
    if (!response.ok || !result.success) {
      const error = new Error(result.message || 'Không thể thực hiện yêu cầu đặt sân.');
      error.code = result.error_code;
      throw error;
    }
    return result.data;
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof TypeError || error instanceof SyntaxError) {
      throw new Error('Chưa nhận được phản hồi. Vui lòng gửi lại cùng yêu cầu.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
