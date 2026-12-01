import { request } from './api.js?v=staff-20261201';
import { $, esc, avatar, heading, formError, toast, readImage, icon } from './common.js?v=staff-20261201';

export function renderProfile(data, customer = false) {
  const user = data.user;
  let currentAvatar = user.avatar || '';
  $('#page-content').innerHTML = `${customer ? '<div class="container customer-page">' : ''}${heading('Thông tin cá nhân', 'Một chút thông tin để trải nghiệm của bạn trọn vẹn hơn.')}<div class="profile-grid"><section class="panel profile-summary"><div id="profile-avatar">${avatar(user)}</div><h2>${esc(user.name)}</h2><p>${user.role === 'admin' ? 'Quản trị viên' : user.role === 'staff' ? 'Nhân viên' : 'Thành viên Smash Club'}</p><span class="badge active">Tài khoản đang hoạt động</span><label class="button secondary upload-button">${icon('edit')} Đổi ảnh đại diện<input id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp" hidden></label><small>PNG, JPG hoặc WebP · Tối đa 600 KB</small></section><div class="profile-forms"><section class="panel"><div class="panel-heading"><h2>Thông tin tài khoản</h2><span>Thông tin mẫu</span></div><form id="profile-form" class="form-grid"><label>Họ và tên<input name="name" value="${esc(user.name)}" required maxlength="80"></label><label>Số điện thoại<input name="phone" value="${esc(user.phone)}" required pattern="0[0-9]{9}" title="10 chữ số, bắt đầu bằng 0"></label><label class="span-2">Email<input name="email" type="email" value="${esc(user.email)}" required></label><p class="form-error span-2" role="alert"></p><div class="span-2"><button class="button">Lưu thay đổi</button></div></form></section><section class="panel"><div class="panel-heading"><h2>Đổi mật khẩu</h2><span>Tối thiểu 8 ký tự</span></div><form id="password-form" class="form-grid"><label class="span-2">Mật khẩu hiện tại<input name="current" type="password" autocomplete="current-password" required></label><label>Mật khẩu mới<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><label>Nhập lại mật khẩu mới<input name="confirm" type="password" autocomplete="new-password" minlength="8" required></label><p class="form-error span-2" role="alert"></p><div class="span-2"><button class="button secondary">Cập nhật mật khẩu</button></div></form></section></div></div>${customer ? '</div>' : ''}`;
  $('#avatar-file').onchange = async event => {
    if (!event.target.files[0]) return;
    try { currentAvatar = await readImage(event.target.files[0]); $('#profile-avatar').innerHTML = avatar({ ...user, avatar: currentAvatar }); }
    catch (error) { toast(error.message, 'error'); }
  };
  $('#profile-form').onsubmit = async event => {
    event.preventDefault(); const form = event.currentTarget; const button = $('button', form); button.disabled = true;
    try {
      const updated = await request('profile.save', { ...Object.fromEntries(new FormData(form)), avatar: currentAvatar });
      $('.profile-summary h2').textContent = updated.name;
      document.querySelectorAll('.account-copy').forEach(item => { item.textContent = updated.name; });
      document.querySelectorAll('.account-menu summary>.avatar').forEach(item => { item.outerHTML = avatar(updated); });
      $('.form-error', form).textContent = ''; toast('Đã cập nhật thông tin cá nhân.');
    }
    catch (error) { formError(form, error); } finally { button.disabled = false; }
  };
  $('#password-form').onsubmit = async event => {
    event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
    if (values.password !== values.confirm) return formError(form, new Error('Mật khẩu xác nhận chưa khớp.'));
    try { await request('password.change', values); form.reset(); $('.form-error', form).textContent = ''; toast('Đã cập nhật mật khẩu mẫu.'); }
    catch (error) { formError(form, error); }
  };
}
