import { request } from './api.js?v=staff-20261201';
import { $, $$, guard, renderAdminShell, renderCustomerShell, errorState, toast, esc, icon, AUTH_EVENT_KEY } from './common.js?v=booking-auth-merge-1';
import { CONFIG } from './config.js';

async function boot() {
  const { page, role } = document.body.dataset;
  if (role === 'admin' || role === 'staff') {
    const user = await guard(role); if (!user) return;
    const data = await request('read');
    renderAdminShell(user, page, document.title.split(' · ')[0]);
    if (page === 'dashboard') { const module = await import('./admin/dashboard.js'); await module.renderDashboard(data); }
    else if (page === 'booking-calendar') { const module = await import('./admin/calendar.js'); module.renderCalendar(data); }
    else if (page === 'reports') { const module = await import('./admin/reports.js'); module.renderReports(data); }
    else if (page === 'settings') { const module = await import('./admin/settings.js'); module.renderSettings(data); }
    else if (page === 'profile') { const module = await import('./profile.js'); module.renderProfile(data); }
    else if (['check-in', 'check-out'].includes(page)) { const module = await import('./staff/workflows.js'); module.renderWorkflow(data, page); }
    else { const module = await import('./admin/management.js'); await module.renderManagement(data, page); }
    if (!data.storageAvailable) toast('Trình duyệt chặn lưu dữ liệu. Thay đổi có thể mất khi tải lại trang.', 'error');
  } else {
    const protectedPages = ['booking', 'booking-confirmation', 'my-bookings', 'booking-detail', 'profile'];
    let user = await request('session');
    if (protectedPages.includes(page)) { user = await guard('customer'); if (!user) return; }
    renderCustomerShell(user, page);
    if (page === 'booking' || page === 'booking-confirmation') {
      const module = await import('./customer/booking.js?v=booking-auth-merge-1');
      if (page === 'booking') await module.renderBooking(user);
      else await module.renderBookingConfirmation();
      return;
    }
    const data = await request('read');
    if (page === 'profile') { const module = await import('./profile.js'); module.renderProfile(data, true); }
    else { const module = await import('./customer/pages.js'); await module.renderCustomerPage(data, page); }
  }
  const data = await request('read');
  if (data.settings.logo) $$('.brand-mark').forEach(mark => { mark.innerHTML = ''; const img = document.createElement('img'); img.src = data.settings.logo; img.alt = ''; mark.append(img); });
  if (data.settings.name !== 'Smash Club') $$('.brand>span:last-child').forEach(item => { item.innerHTML = `${esc(data.settings.name)}<small>CÂU LẠC BỘ CẦU LÔNG</small>`; });
  const contact = $('.footer-grid>div:last-child');
  if (contact) contact.innerHTML = `<strong>Đến sân cùng chúng tôi</strong><p>${icon('pin')} ${esc(data.settings.address)}</p><p>${icon('phone')} ${esc(data.settings.phone)}</p><p>${icon('clock')} ${esc(data.settings.open)} – ${esc(data.settings.close)}, mỗi ngày</p>`;
  if (window.matchMedia('(max-width: 760px)').matches) $('#sidebar-toggle')?.setAttribute('aria-expanded', 'false');
}
boot().catch(errorState);
// Trang lấy lại từ Back/Forward cache phải xác thực lại, không dùng danh tính cũ.
let sessionCheckPromise = null;
function pageRequiresSession() {
  const { role, page } = document.body.dataset;
  return role === 'admin' || role === 'staff'
    || (role === 'customer' && ['booking', 'booking-confirmation', 'my-bookings', 'booking-detail', 'profile'].includes(page));
}
async function revalidatePageSession() {
  if (sessionCheckPromise) return sessionCheckPromise;
  const app = $('#app');
  if (app) app.style.visibility = 'hidden';
  sessionCheckPromise = (async () => {
    try {
      const user = await request('session');
      if (pageRequiresSession() && !user) { location.replace(link('login.html')); return; }
      if (pageRequiresSession() && user.role !== document.body.dataset.role) {
        location.replace(link(`frontend/${user.role}/${user.role === 'customer' ? 'courts' : 'dashboard'}.html`));
        return;
      }
      await boot();
      if ($('#app')) $('#app').style.visibility = '';
    } catch (error) {
      errorState(error);
      if ($('#app')) $('#app').style.visibility = '';
    }
  })();
  try { await sessionCheckPromise; } finally { sessionCheckPromise = null; }
}
window.addEventListener('pagehide', () => { if ($('#app')) $('#app').style.visibility = 'hidden'; });
window.addEventListener('pageshow', event => { if (event.persisted) revalidatePageSession(); });
window.addEventListener('storage', event => {
  if ([CONFIG.SESSION_KEY, AUTH_EVENT_KEY].includes(event.key)) revalidatePageSession();
  else if (event.key === CONFIG.STORAGE_KEY) location.reload();
});
