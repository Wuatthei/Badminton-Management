import { request } from './api.js?v=staff-20261201';
import { CONFIG, STATUS_LABELS } from './config.js';
export { localDate, shiftDate } from './mock-data.js';

export const ROOT = new URL('../../../', import.meta.url).pathname;
export const AUTH_EVENT_KEY = 'smash-club-auth-event-v1';
export const link = path => `${ROOT}${path}`;
export const asset = path => link(`frontend/assets/${path}`);
export const $ = (selector, parent = document) => parent.querySelector(selector);
export const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
export const money = value => new Intl.NumberFormat(CONFIG.LOCALE, { style: 'currency', currency: CONFIG.CURRENCY, maximumFractionDigits: 0 }).format(Number(value) || 0);
export const formatDate = value => value ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value.length === 10 ? `${value}T12:00:00` : value)) : '—';
export const formatTime = value => new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value));
export const initials = value => (value || 'SC').trim().split(/\s+/).slice(-2).map(item => item[0]).join('').toUpperCase();
export const badge = status => `<span class="badge ${esc(status)}"><span class="status-dot"></span>${esc(STATUS_LABELS[status] || status)}</span>`;
export const personName = (data, id) => data.customers?.find(item => item.id === id)?.name || 'Khách hàng';
export const courtName = (data, id) => data.courts.find(item => item.id === id)?.name || 'Sân đã ngừng';
export const avatar = user => user.avatar ? `<img class="avatar" src="${esc(user.avatar)}" alt="Ảnh đại diện">` : `<span class="avatar">${esc(initials(user.name))}</span>`;

const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  court: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M8 4v16M16 4v16M8 8h8M8 16h8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M15 14h2M7 17h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users: '<path d="M3 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 8M21 21v-2a5 5 0 0 0-3-4"/><circle cx="9.5" cy="7" r="4"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z M8 7h8M8 11h8M8 15h4"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M20 12h-5v5h5"/>',
  tag: '<path d="m3 12 9-9h8v8l-9 10-8-9Z"/><circle cx="16" cy="7" r="1"/>',
  chart: '<path d="M4 3v18h17M8 16v-5M13 16V7M18 16v-9"/>',
  settings: '<path d="m12 3 3 2 4 1 1 4 1 2-2 3-1 4-4 1-2 1-3-2-4-1-1-4-1-2 2-3 1-4 4-1 2-1Z"/><circle cx="12" cy="12" r="3"/>',
  logout: '<path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M9 21h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>', check: '<path d="m5 12 4 4L19 6"/>',
  edit: '<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14v6ZM12 20h9"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 16v5h16v-5"/>',
  print: '<path d="M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7v-7Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="m5 3 4 4-2 3c1 3 4 6 7 7l3-2 4 4-3 3C10 21 3 14 2 6l3-3Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  leaf: '<path d="M20 3c-1 12-4 16-10 16C0 19 5 6 20 3ZM5 21 16 9"/>',
};
export function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.court}</svg>`;
}
export function brand(settings = {}) {
  const mark = settings.logo ? `<img src="${esc(settings.logo)}" alt="">` : icon('court');
  const name = settings.name && settings.name !== 'Smash Club' ? esc(settings.name) : 'smash<span class="brand-dot">.</span>';
  return `<a class="brand" href="${link('index.html')}" aria-label="${esc(settings.name || 'Smash Club')}, trang chủ"><span class="brand-mark">${mark}</span><span>${name}<small>CÂU LẠC BỘ CẦU LÔNG</small></span></a>`;
}
export function toast(message, type = 'success', root = document.body) {
  const dialog = root !== document.body;
  let container = $(dialog ? '.dialog-toasts' : '#toasts', root);
  if (!container) { container = document.createElement('div'); if (dialog) container.className = 'dialog-toasts'; else container.id = 'toasts'; container.setAttribute('aria-live', 'polite'); root.append(container); }
  const item = document.createElement('div'); item.className = `toast ${type}`; item.textContent = message; container.append(item);
  setTimeout(() => item.remove(), 5000);
}
export function modal(title, content, options = {}) {
  const previous = document.activeElement;
  const dialog = document.createElement('dialog'); dialog.className = `modal ${options.wide ? 'wide' : ''}`;
  dialog.innerHTML = `<div class="modal-heading"><div><span class="eyebrow">SMASH CLUB</span><h2>${esc(title)}</h2></div><button type="button" class="icon-button" data-close aria-label="Đóng hộp thoại">${icon('close')}</button></div><div class="modal-content">${content}</div>`;
  document.body.append(dialog);
  dialog.addEventListener('click', event => { if (event.target === dialog || event.target.closest('[data-close]')) dialog.close(); });
  dialog.addEventListener('close', () => { dialog.remove(); previous?.focus(); }, { once: true });
  dialog.showModal(); return dialog;
}
export function confirmDialog(title, message, onConfirm, label = 'Xác nhận') {
  const dialog = modal(title, `<p class="muted">${esc(message)}</p><p class="form-error" role="alert"></p><div class="modal-actions"><button type="button" class="button secondary" data-close>Quay lại</button><button type="button" class="button danger" data-confirm>${esc(label)}</button></div>`);
  $('[data-confirm]', dialog).onclick = async event => {
    const button = event.currentTarget; button.disabled = true;
    try { await onConfirm(); dialog.close(); } catch (error) { $('.form-error', dialog).textContent = error.message; button.disabled = false; }
  };
  return dialog;
}
export function heading(title, description, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">KHÔNG GIAN QUẢN LÝ</div><h1>${esc(title)}</h1><p>${esc(description)}</p></div><div class="heading-actions">${actions}</div></div>`;
}
export function empty(message = 'Chưa có dữ liệu phù hợp.', action = '') {
  return `<div class="empty-state">${icon('search')}<h3>Chưa tìm thấy kết quả</h3><p>${esc(message)}</p>${action}</div>`;
}
export function errorState(error) {
  $('#app').innerHTML = `<div class="error-state"><h1>Chưa thể tải trang</h1><p>${esc(error.message)}</p><button class="button" id="retry-page">Thử lại</button></div>`;
  $('#retry-page').onclick = () => location.reload();
}
export function options(items, selected, placeholder = '') {
  return (placeholder ? `<option value="">${esc(placeholder)}</option>` : '') + items.map(item => {
    const value = typeof item === 'string' ? item : item.value ?? item.id;
    const text = typeof item === 'string' ? item : item.label ?? item.name;
    return `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(text)}</option>`;
  }).join('');
}
export function downloadCSV(filename, headers, rows) {
  const safe = value => {
    let text = String(value ?? '');
    if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const blob = new Blob(['\ufeff' + [headers, ...rows].map(row => row.map(safe).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function readImage(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 600000) throw new Error('Chọn ảnh PNG, JPG hoặc WebP nhỏ hơn 600 KB.');
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Không thể đọc ảnh.')); reader.readAsDataURL(file); });
}
export function imageSource(image) {
  return image?.startsWith('data:image/') ? image : asset(`images/${image || 'court-1.svg'}`);
}
export function renderAdminShell(user, page, title) {
  const role = user.role;
  const items = [
    ['dashboard', 'Tổng quan', 'grid', 'VẬN HÀNH'], ['booking-calendar', 'Lịch đặt sân', 'calendar'],
    ['bookings', 'Quản lý đặt sân', 'receipt'], ['courts', 'Sân cầu lông', 'court'], ['time-slots', 'Khung giờ & giá', 'clock'],
    ['check-in', 'Nhận sân', 'check'], ['check-out', 'Trả sân & dịch vụ', 'bag'],
    ['customers', 'Khách hàng', 'users', 'QUẢN LÝ'], ['employees', 'Nhân viên', 'user'], ['services', 'Dịch vụ', 'bag'],
    ['invoices', 'Hóa đơn', 'receipt', 'TÀI CHÍNH'], ['payments', 'Thanh toán', 'wallet'], ['promotions', 'Khuyến mãi', 'tag'], ['reports', 'Báo cáo & thống kê', 'chart'],
    ['settings', 'Cài đặt hệ thống', 'settings', 'HỆ THỐNG'],
  ];
  const staffPages = ['dashboard', 'booking-calendar', 'bookings', 'check-in', 'check-out', 'customers', 'invoices'];
  const available = items.filter(item => role === 'staff' ? staffPages.includes(item[0]) : !['check-in', 'check-out'].includes(item[0]));
  $('#app').innerHTML = `<div class="admin-layout"><button class="sidebar-shade" aria-label="Đóng điều hướng"></button><aside class="sidebar">${brand()}<div class="workspace-label"><span class="workspace-avatar">SC</span><div>Smash Club<small>${role === 'admin' ? 'Quản trị viên' : 'Nhân viên vận hành'}</small></div><span class="demo-tag">MẪU</span></div><nav aria-label="Điều hướng quản trị">${available.map(([key, label, symbol, group]) => `${group ? `<p class="nav-group">${group}</p>` : ''}<a href="${link(`frontend/${role}/${key}.html`)}" class="nav-item ${page === key ? 'active' : ''}" ${page === key ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span>${key === 'booking-calendar' ? '<span class="nav-new">Lịch</span>' : ''}</a>`).join('')}</nav><div class="sidebar-bottom"><div class="support-card">${icon('leaf')}<strong>Mỗi trận đấu, một niềm vui.</strong><span>Sẵn sàng cho một ngày năng động!</span><a href="${link('index.html')}">Xem website khách hàng</a></div><button class="nav-item logout-button">${icon('logout')}<span>Đăng xuất</span></button></div></aside><div class="admin-main"><header class="admin-header"><div class="header-start"><button class="icon-button" id="sidebar-toggle" aria-label="Thu gọn điều hướng" aria-expanded="true">${icon('menu')}</button><div class="breadcrumb"><span>${role === 'admin' ? 'Quản trị' : 'Vận hành'}</span>${icon('chevron')}<strong>${esc(title)}</strong></div></div><div class="header-end"><form class="global-search" id="global-search">${icon('search')}<input name="q" aria-label="Tìm đơn đặt sân" placeholder="Tìm mã đặt sân, khách hàng..."><kbd>↵</kbd></form><details class="notification-menu"><summary class="icon-button" aria-label="Xem thông báo">${icon('bell')}<span class="notification-dot"></span></summary><div class="dropdown"><strong>Thông báo vận hành</strong><p>Các yêu cầu mới đang chờ bạn xác nhận.</p><a href="${link(`frontend/${role}/bookings.html?status=pending`)}">Xem đặt sân chờ xác nhận</a></div></details><span class="header-divider"></span><details class="account-menu"><summary>${avatar(user)}<span class="account-copy"><strong>${esc(user.name)}</strong><small>${role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}</small></span>${icon('chevron')}</summary><div class="dropdown"><a href="${link(`frontend/${role}/profile.html`)}">Thông tin cá nhân</a><a href="${link('index.html')}">Website khách hàng</a><button class="logout-button">Đăng xuất</button></div></details></div></header><main id="page-content" class="admin-content"></main><footer class="admin-footer"><span>© ${new Date().getFullYear()} Smash Club. Cùng nhau chinh phục sân đấu.</span><span>Giao diện trải nghiệm · Dữ liệu mẫu</span></footer></div></div>`;
  $('#sidebar-toggle').onclick = () => {
    document.body.classList.toggle('sidebar-collapsed');
    const compact = window.matchMedia('(max-width: 760px)').matches;
    $('#sidebar-toggle').setAttribute('aria-expanded', String(compact === document.body.classList.contains('sidebar-collapsed')));
  };
  $('.sidebar-shade').onclick = () => { document.body.classList.remove('sidebar-collapsed'); $('#sidebar-toggle').setAttribute('aria-expanded', 'false'); };
  $('#global-search').onsubmit = event => { event.preventDefault(); location.href = link(`frontend/${role}/bookings.html?q=${encodeURIComponent(new FormData(event.currentTarget).get('q'))}`); };
  bindLogout();
}
export function renderCustomerShell(user, page) {
  const nav = [['index.html', 'Trang chủ', 'home'], ['frontend/customer/courts.html', 'Sân cầu lông', 'courts'], ['frontend/customer/services.html', 'Dịch vụ', 'services'], ['frontend/customer/contact.html', 'Liên hệ', 'contact']];
  $('#app').innerHTML = `<div class="customer-layout"><header class="site-header"><div class="container site-nav">${brand()}<button class="icon-button mobile-nav-toggle" aria-label="Mở điều hướng" aria-expanded="false">${icon('menu')}</button><nav class="public-nav" aria-label="Điều hướng chính">${nav.map(([path, label, key]) => `<a class="${page === key ? 'active' : ''}" href="${link(path)}">${label}</a>`).join('')}</nav><div class="public-actions">${user ? `<details class="account-menu"><summary>${avatar(user)}<span class="account-copy">${esc(user.name)}</span></summary><div class="dropdown">${user.role !== 'customer' ? `<a href="${link(`frontend/${user.role}/dashboard.html`)}">Trang quản lý</a>` : `<a href="${link('frontend/customer/my-bookings.html')}">Lịch đặt sân của tôi</a><a href="${link('frontend/customer/profile.html')}">Thông tin cá nhân</a>`}<button class="logout-button">Đăng xuất</button></div></details>` : `<a class="login-link" href="${link('login.html')}">Đăng nhập</a>`}<a class="button small" href="${link('frontend/customer/booking.html')}">Đặt sân ngay</a></div></div></header><main id="page-content"></main><footer class="site-footer"><div class="container footer-grid"><div>${brand()}<p>Nơi đam mê chạm sân.<br>Kết nối bạn bè qua từng đường cầu.</p><span class="footer-note">Website trải nghiệm sử dụng dữ liệu mẫu.</span></div><div><strong>Khám phá</strong><a href="${link('frontend/customer/courts.html')}">Hệ thống sân</a><a href="${link('frontend/customer/services.html')}">Dịch vụ & tiện ích</a><a href="${link('frontend/customer/my-bookings.html')}">Lịch đặt sân của tôi</a></div><div><strong>Đến sân cùng chúng tôi</strong><p>${icon('pin')} Khu thể thao mẫu, TP. Hồ Chí Minh</p><p>${icon('phone')} 0900 000 000</p><p>${icon('clock')} 06:00 – 23:00, mỗi ngày</p></div></div><div class="container footer-bottom"><span>© ${new Date().getFullYear()} Smash Club</span><span>Chơi hết mình. Kết nối đam mê.</span></div></footer></div>`;
  $('.mobile-nav-toggle').onclick = event => { const open = document.body.classList.toggle('public-nav-open'); event.currentTarget.setAttribute('aria-expanded', String(open)); };
  bindLogout();
}
// Chỉ xóa các khóa xác thực đã dùng trong dự án; giữ nguyên dữ liệu sân/đặt sân.
function clearStoredAuthentication() {
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const storage = window[name];
      storage.removeItem(CONFIG.SESSION_KEY);
      const raw = storage.getItem(CONFIG.STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : null;
      let changed = false;
      if (Array.isArray(data?.accounts)) {
        data.accounts.forEach(account => {
          if (!account || typeof account !== 'object') return;
          for (const field of ['password', 'password_hash', 'token']) {
            if (Object.hasOwn(account, field)) { delete account[field]; changed = true; }
          }
        });
      }
      if (changed) storage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
    } catch { /* Trình duyệt chặn Storage không ngăn việc hủy phiên ở máy chủ. */ }
  }
  try { window.localStorage.setItem(AUTH_EVENT_KEY, String(Date.now())); } catch { /* Không lưu danh tính vào tín hiệu này. */ }
}

let logoutDialogOpen = false;
let logoutPending = false;
function bindLogout() {
  $$('.logout-button').forEach(button => { button.onclick = () => {
    if (logoutDialogOpen || logoutPending) return;
    logoutDialogOpen = true;
    const dialog = confirmDialog('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất không?', async () => {
      logoutPending = true;
      const buttons = $$('.logout-button');
      buttons.forEach(item => { item.disabled = true; });
      try {
        await request('logout');
        clearStoredAuthentication();
        location.replace(link('login.html'));
      } finally {
        logoutPending = false;
        buttons.forEach(item => { item.disabled = false; });
      }
    }, 'Đăng xuất');
    dialog.addEventListener('close', () => { logoutDialogOpen = false; }, { once: true });
  }; });
}
export async function guard(role) {
  const user = await request('session');
  if (!user) { location.replace(link(`login.html?next=${encodeURIComponent(location.pathname + location.search)}`)); return null; }
  if (role && user.role !== role) { location.replace(link(`frontend/${user.role}/${user.role === 'customer' ? 'courts' : 'dashboard'}.html`)); return null; }
  return user;
}
export function formError(form, error) { const target = $('.form-error', form); if (target) { target.textContent = error.message; target.scrollIntoView({ block: 'nearest' }); } else toast(error.message, 'error'); }

// Native date controls follow the browser locale. Keep an explicit Vietnamese
// display layer while retaining the native picker and keyboard accessibility.
function formatDateInputs() {
  $$('input[type="date"]').forEach(input => {
    if (!input.parentElement.classList.contains('date-input-wrap')) {
      const wrapper = document.createElement('span'); wrapper.className = 'date-input-wrap';
      input.before(wrapper); wrapper.append(input);
      const display = document.createElement('span'); display.className = 'date-input-display';
      display.setAttribute('aria-hidden', 'true'); wrapper.append(display);
    }
    input.nextElementSibling.textContent = input.value ? formatDate(input.value) : 'dd/mm/yyyy';
  });
}
const dateObserver = new MutationObserver(records => {
  if (records.some(record => [...record.addedNodes].some(node => node.nodeType === 1 && (node.matches?.('input[type="date"]') || node.querySelector?.('input[type="date"]'))))) formatDateInputs();
});
dateObserver.observe(document.body, { childList: true, subtree: true });
document.addEventListener('input', event => { if (event.target.matches('input[type="date"]')) formatDateInputs(); });
document.addEventListener('change', event => { if (event.target.matches('input[type="date"]')) formatDateInputs(); });
document.addEventListener('click', () => queueMicrotask(formatDateInputs));
