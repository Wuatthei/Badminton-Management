import { request } from './api.js?v=staff-20261201';
import { $, $$, brand, link, esc, icon, formError, toast, asset } from './common.js?v=staff-20261201';

const page = document.body.dataset.page;
const register = page === 'register';
const login = page === 'login';
const forgot = page === 'forgot-password';
const title = register ? 'Bắt đầu hành trình của bạn.' : forgot ? 'Quên mật khẩu?' : 'Chào mừng trở lại.';
$('#app').innerHTML = `<main class="auth-layout"><section class="auth-story">${brand()}<div class="auth-story-content"><span class="overline">SÂN ĐẤU CỦA NHỮNG ĐAM MÊ</span><h1>Mỗi đường cầu.<br>Một kết nối mới.</h1><p>Đặt sân dễ dàng, chơi hết mình.<br>Trải nghiệm cầu lông theo cách của bạn.</p><img src="${asset('images/court-hero.svg')}" alt="Minh họa sân cầu lông Smash Club"><div class="auth-story-footer"><div class="avatar-stack"><span>MA</span><span>HN</span><span>TL</span><span>+</span></div><p>Cùng cộng đồng yêu cầu lông<br><strong>Sẵn sàng bước ra sân?</strong></p></div></div><small>© ${new Date().getFullYear()} Smash Club · Chạm sân, chạm đam mê.</small></section><section class="auth-panel"><a class="auth-back" href="${link('index.html')}">Về trang chủ</a><div class="auth-form-wrap"><span class="eyebrow">${register ? 'THAM GIA SMASH CLUB' : 'CÙNG NHAU RA SÂN'}</span><h2>${title}</h2><p class="muted">${register ? 'Tạo tài khoản để tìm và đặt khung giờ yêu thích.' : forgot ? 'Nhập email để mô phỏng yêu cầu đặt lại mật khẩu.' : 'Đăng nhập để quản lý và đặt sân thật dễ dàng.'}</p><form id="auth-form" class="stack-form" ${register || login ? 'novalidate' : ''}>${register ? '<label>Họ và tên<input name="full_name" autocomplete="name" placeholder="Nhập họ và tên" required maxlength="100"></label><label>Số điện thoại<input name="phone" autocomplete="tel" inputmode="tel" pattern="0[0-9]{9}" placeholder="Ví dụ: 0900000001" required title="10 chữ số, bắt đầu bằng 0"></label>' : ''}<label>Địa chỉ email<input name="email" type="email" autocomplete="username" placeholder="${login ? 'Nhập địa chỉ email' : 'ban@example.com'}" required maxlength="${register || login ? 255 : 100}"></label>${!forgot ? `<label>Mật khẩu<span class="password-field"><input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="8"' : ''} placeholder="${register ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}" required><button type="button" class="password-toggle icon-button" aria-label="Hiện mật khẩu">${icon('eye')}</button></span></label>` : ''}${register ? `<label>Xác nhận mật khẩu<span class="password-field"><input name="confirm_password" type="password" autocomplete="new-password" minlength="8" placeholder="Nhập lại mật khẩu" required><button type="button" class="password-toggle icon-button" aria-label="Hiện mật khẩu">${icon('eye')}</button></span></label><label class="checkbox-label"><input type="checkbox" name="terms_accepted" required> Tôi đồng ý với <button class="text-button" id="terms-button" type="button">điều khoản sử dụng</button></label>` : !forgot ? `<div class="form-inline"><label class="checkbox-label"><input type="checkbox" name="remember" disabled title="Chưa hỗ trợ ghi nhớ đăng nhập dài hạn"> Ghi nhớ đăng nhập</label><a href="${link('forgot-password.html')}">Quên mật khẩu?</a></div>` : ''}<p class="form-error" role="alert"></p>${register ? '<p class="muted" id="register-status" role="status" hidden></p>' : ''}<button class="button full" type="submit">${register ? 'Tạo tài khoản' : forgot ? 'Gửi yêu cầu mô phỏng' : 'Đăng nhập'}</button></form><p class="auth-switch">${register || forgot ? `Đã có tài khoản? <a href="${link('login.html')}">Đăng nhập</a>` : `Bạn chưa có tài khoản? <a href="${link('register.html')}">Đăng ký miễn phí</a>`}</p><p class="auth-disclaimer">${icon('shield')} ${register ? 'Thông tin đăng ký được lưu trong hệ thống. Mật khẩu được băm trước khi lưu.' : login ? 'Phiên đăng nhập được quản lý trên máy chủ.' : 'Dữ liệu được lưu trong trình duyệt. Chưa có xác thực hoặc email thật.'}</p></div></section></main>`;
$$('.password-toggle').forEach(button => { button.onclick = () => { const input = $('input', button.parentElement); input.type = input.type === 'password' ? 'text' : 'password'; button.setAttribute('aria-label', input.type === 'password' ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'); }; });
if ($('#terms-button')) $('#terms-button').onclick = async () => {
  const { modal } = await import('./common.js?v=staff-20261201');
  modal('Điều khoản sử dụng', '<p>Thông tin đăng ký được dùng để tạo tài khoản khách hàng trong hệ thống. Vui lòng cung cấp thông tin chính xác và giữ bí mật mật khẩu. Mật khẩu được băm trước khi lưu vào cơ sở dữ liệu.</p>');
};
// Kiểm tra phía trình duyệt để phản hồi sớm; API vẫn xác thực lại toàn bộ dữ liệu.
function registrationPayload(form) {
  const payload = {
    full_name: form.elements.full_name.value.trim(),
    phone: form.elements.phone.value.trim(),
    email: form.elements.email.value.trim(),
    password: form.elements.password.value,
    confirm_password: form.elements.confirm_password.value,
    terms_accepted: form.elements.terms_accepted.checked,
  };
  if (!payload.full_name) throw new Error('Họ và tên không được để trống.');
  if ([...payload.full_name].length > 100) throw new Error('Họ và tên không được vượt quá 100 ký tự.');
  if (!/^0[0-9]{9}$/.test(payload.phone)) throw new Error('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.');
  if (payload.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) throw new Error('Email không hợp lệ hoặc vượt quá 255 ký tự.');
  if ([...payload.password].length < 8) throw new Error('Mật khẩu phải có ít nhất 8 ký tự.');
  if (payload.password.includes('\0') || new TextEncoder().encode(payload.password).length > 72) throw new Error('Mật khẩu không được chứa ký tự NUL hoặc vượt quá 72 byte UTF-8.');
  if (!payload.confirm_password || payload.password !== payload.confirm_password) throw new Error('Xác nhận mật khẩu không khớp.');
  if (!payload.terms_accepted) throw new Error('Bạn phải đồng ý với điều khoản sử dụng.');
  return payload;
}

function loginPayload(form) {
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  if (!email || !password) throw new Error('Vui lòng nhập đầy đủ email và mật khẩu.');
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Địa chỉ email không hợp lệ.');
  return { email, password };
}

$('#auth-form').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = $('[type=submit]', form);
  if (submit.disabled) return;
  $('.form-error', form).textContent = '';
  const status = $('#register-status', form);
  if (status) { status.hidden = true; status.textContent = ''; }
  let payload;
  try {
    payload = register ? registrationPayload(form) : login ? loginPayload(form) : Object.fromEntries(new FormData(form));
  } catch (error) { return formError(form, error); }
  const submitText = submit.textContent;
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  if (register || login) submit.textContent = register ? 'Đang đăng ký...' : 'Đang đăng nhập...';
  try {
    if (forgot) {
      form.innerHTML = `<div class="success-panel">${icon('check')}<h3>Đã ghi nhận yêu cầu mô phỏng</h3><p>Nếu email ${esc(payload.email)} tồn tại, hệ thống thật sẽ gửi hướng dẫn. Trong bản Frontend này, không có email được gửi và mật khẩu chưa thay đổi.</p><a class="button full" href="${link('login.html')}">Quay lại đăng nhập</a></div>`;
    } else if (register) {
      const result = await request('register', payload);
      form.reset();
      // Đăng ký không tạo phiên và không lưu mật khẩu vào bộ nhớ trình duyệt.
      $$('.password-field input', form).forEach(input => { input.type = 'password'; });
      $$('.password-toggle', form).forEach(button => button.setAttribute('aria-label', 'Hiện mật khẩu'));
      status.textContent = result.message;
      status.hidden = false;
      toast(result.message);
    } else {
      const user = await request('login', payload);
      // Chỉ dùng vai trò do PHP xác thực; bỏ qua mọi URL next hoặc role từ client.
      const destinations = {
        admin: link('frontend/admin/dashboard.html'),
        staff: link('frontend/staff/dashboard.html'),
        customer: link('frontend/customer/courts.html'),
      };
      const destination = destinations[user.role];
      if (!destination) throw new Error('Vai trò tài khoản không được hỗ trợ.');
      location.href = destination;
    }
  } catch (error) { formError(form, error); }
  finally {
    submit.disabled = false;
    submit.textContent = submitText;
    form.removeAttribute('aria-busy');
  }
};
