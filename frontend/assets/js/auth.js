import { request } from './api.js';
import { $, $$, brand, link, esc, icon, formError, toast, asset } from './common.js';

const page = document.body.dataset.page;
const register = page === 'register';
const forgot = page === 'forgot-password';
const title = register ? 'Bắt đầu hành trình của bạn.' : forgot ? 'Quên mật khẩu?' : 'Chào mừng trở lại.';
$('#app').innerHTML = `<main class="auth-layout"><section class="auth-story">${brand()}<div class="auth-story-content"><span class="overline">SÂN ĐẤU CỦA NHỮNG ĐAM MÊ</span><h1>Mỗi đường cầu.<br>Một kết nối mới.</h1><p>Đặt sân dễ dàng, chơi hết mình.<br>Trải nghiệm cầu lông theo cách của bạn.</p><img src="${asset('images/court-hero.svg')}" alt="Minh họa sân cầu lông Smash Club"><div class="auth-story-footer"><div class="avatar-stack"><span>MA</span><span>HN</span><span>TL</span><span>+</span></div><p>Cùng cộng đồng yêu cầu lông<br><strong>Sẵn sàng bước ra sân?</strong></p></div></div><small>© ${new Date().getFullYear()} Smash Club · Chạm sân, chạm đam mê.</small></section><section class="auth-panel"><a class="auth-back" href="${link('index.html')}">Về trang chủ</a><div class="auth-form-wrap"><span class="eyebrow">${register ? 'THAM GIA SMASH CLUB' : 'CÙNG NHAU RA SÂN'}</span><h2>${title}</h2><p class="muted">${register ? 'Tạo tài khoản để tìm và đặt khung giờ yêu thích.' : forgot ? 'Nhập email để mô phỏng yêu cầu đặt lại mật khẩu.' : 'Đăng nhập để quản lý và đặt sân thật dễ dàng.'}</p><form id="auth-form" class="stack-form">${register ? '<label>Họ và tên<input name="name" autocomplete="name" placeholder="Nhập họ và tên" required maxlength="80"></label><label>Số điện thoại<input name="phone" autocomplete="tel" inputmode="tel" pattern="0[0-9]{9}" placeholder="Ví dụ: 0900000001" required title="10 chữ số, bắt đầu bằng 0"></label>' : ''}<label>${page === 'login' ? 'Email hoặc tên đăng nhập' : 'Địa chỉ email'}<input name="email" type="${page === 'login' ? 'text' : 'email'}" autocomplete="username" placeholder="${page === 'login' ? 'admin@example.com' : 'ban@example.com'}" required maxlength="100"></label>${!forgot ? `<label>Mật khẩu<span class="password-field"><input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="8"' : ''} placeholder="${register ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}" required><button type="button" class="password-toggle icon-button" aria-label="Hiện mật khẩu">${icon('eye')}</button></span></label>` : ''}${register ? `<label>Xác nhận mật khẩu<span class="password-field"><input name="confirm" type="password" autocomplete="new-password" minlength="8" placeholder="Nhập lại mật khẩu" required><button type="button" class="password-toggle icon-button" aria-label="Hiện mật khẩu">${icon('eye')}</button></span></label><label class="checkbox-label"><input type="checkbox" name="terms" required> Tôi đồng ý với <button class="text-button" id="terms-button" type="button">điều khoản sử dụng</button></label>` : !forgot ? `<div class="form-inline"><label class="checkbox-label"><input type="checkbox" name="remember"> Ghi nhớ đăng nhập</label><a href="${link('forgot-password.html')}">Quên mật khẩu?</a></div>` : ''}<p class="form-error" role="alert"></p><button class="button full" type="submit">${register ? 'Tạo tài khoản' : forgot ? 'Gửi yêu cầu mô phỏng' : 'Đăng nhập'}</button></form><p class="auth-switch">${register || forgot ? `Đã có tài khoản? <a href="${link('login.html')}">Đăng nhập</a>` : `Bạn chưa có tài khoản? <a href="${link('register.html')}">Đăng ký miễn phí</a>`}</p>${page === 'login' ? `<div class="demo-accounts"><div class="demo-heading"><strong>Khám phá với tài khoản mẫu</strong><span>Chỉ dùng thử Frontend</span></div><div class="demo-buttons"><button data-demo="admin">${icon('shield')}Quản trị viên</button><button data-demo="staff">${icon('user')}Nhân viên</button><button data-demo="customer">${icon('users')}Khách hàng</button></div><p id="demo-info">Chọn vai trò để tự điền thông tin đăng nhập.</p></div>` : ''}<p class="auth-disclaimer">${icon('shield')} Dữ liệu được lưu trong trình duyệt. Chưa có xác thực hoặc email thật.</p></div></section></main>`;
$$('.password-toggle').forEach(button => { button.onclick = () => { const input = $('input', button.parentElement); input.type = input.type === 'password' ? 'text' : 'password'; button.setAttribute('aria-label', input.type === 'password' ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'); }; });
$$('[data-demo]').forEach(button => { button.onclick = () => {
  const role = button.dataset.demo;
  const password = { admin: 'Admin123', staff: 'Staff123', customer: 'Customer123' }[role];
  $('[name=email]').value = `${role}@example.com`; $('[name=password]').value = password;
  $('#demo-info').textContent = `${role}@example.com · ${password}`;
}; });
if ($('#terms-button')) $('#terms-button').onclick = async () => {
  const { modal } = await import('./common.js');
  modal('Điều khoản sử dụng mẫu', '<p>Tài khoản này chỉ dùng trải nghiệm Frontend. Không nhập mật khẩu thật hoặc thông tin nhạy cảm. Đặt sân, thanh toán và liên hệ đều được mô phỏng cục bộ.</p>');
};
$('#auth-form').onsubmit = async event => {
  event.preventDefault(); const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form));
  $('.form-error', form).textContent = '';
  if (register && payload.password !== payload.confirm) return formError(form, new Error('Mật khẩu xác nhận chưa khớp.'));
  const submit = $('[type=submit]', form); submit.disabled = true;
  try {
    if (forgot) {
      form.innerHTML = `<div class="success-panel">${icon('check')}<h3>Đã ghi nhận yêu cầu mô phỏng</h3><p>Nếu email ${esc(payload.email)} tồn tại, hệ thống thật sẽ gửi hướng dẫn. Trong bản Frontend này, không có email được gửi và mật khẩu chưa thay đổi.</p><a class="button full" href="${link('login.html')}">Quay lại đăng nhập</a></div>`;
    } else if (register) {
      await request('register', payload); toast('Đã tạo tài khoản mẫu thành công.');
      await request('login', { email: payload.email, password: payload.password });
      location.href = link('frontend/customer/courts.html');
    } else {
      const user = await request('login', { ...payload, remember: payload.remember === 'on' });
      const next = new URLSearchParams(location.search).get('next');
      const allowedPath = next?.startsWith(`${ROOT_PATH()}frontend/${user.role}/`) && !next.includes('..') && !next.includes('\\');
      location.href = allowedPath ? next : link(`frontend/${user.role}/${user.role === 'customer' ? 'courts' : 'dashboard'}.html`);
    }
  } catch (error) { formError(form, error); }
  finally { submit.disabled = false; }
};
function ROOT_PATH() { return link(''); }
