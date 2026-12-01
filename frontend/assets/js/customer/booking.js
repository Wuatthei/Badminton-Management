import { request } from '../api.js?v=staff-20261201';
import { $, $$, esc, icon, link, money, formatDate, imageSource, options, heading, localDate, shiftDate, formError, toast, empty, courtName } from '../common.js?v=staff-20261201';
import { hours, serviceInputs, getServiceValues } from '../admin/booking-actions.js';

export function renderBooking(data) {
  const params = new URLSearchParams(location.search);
  const selectedCourt = data.courts.find(item => item.id === params.get('court') && item.status === 'active') || data.courts.find(item => item.status === 'active');
  if (!selectedCourt) { $('#page-content').innerHTML = `<div class="container customer-page">${empty('Hiện chưa có sân đang hoạt động để đặt.')}</div>`; return; }
  const start = hours(6, 22).includes(params.get('start')) ? params.get('start') : '18:00';
  const model = { courtId: selectedCourt.id, date: /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') && params.get('date') >= localDate() ? params.get('date') : shiftDate(localDate(), 1), start, end: `${String(Number(start.slice(0, 2)) + 1).padStart(2, '0')}:00`, services: [], promoCode: '', method: 'cash', note: '' };
  let step = 0, pricing = null, pricingError = '', generation = 0, submitting = false;
  const names = ['Chọn sân', 'Chọn ngày', 'Khung giờ', 'Dịch vụ', 'Kiểm tra', 'Thanh toán', 'Xác nhận'];
  $('#page-content').innerHTML = `<div class="container customer-page">${heading('Sắp có một buổi chơi thật vui.', 'Chọn sân, chọn giờ. Phần còn lại để Smash Club chuẩn bị.')}<div class="booking-progress" id="booking-progress"></div><div class="booking-layout"><section class="panel booking-stage" id="booking-stage"></section><aside class="panel booking-summary" id="booking-summary" aria-live="polite"></aside></div></div>`;
  const serviceName = id => data.services.find(item => item.id === id)?.name || id;
  async function updateSummary() {
    const current = ++generation;
    try { const price = await request('quote', model); if (current !== generation) return; pricing = price; pricingError = ''; }
    catch (error) { if (current !== generation) return; pricing = null; pricingError = error.message; }
    const court = data.courts.find(item => item.id === model.courtId);
    $('#booking-summary').innerHTML = `<span class="eyebrow">BUỔI CHƠI CỦA BẠN</span><h3>${esc(court?.name)}</h3><img src="${imageSource(court?.image)}" alt="${esc(court?.name)}"><div class="summary-meta"><span>${icon('calendar')} ${formatDate(model.date)}</span><span>${icon('clock')} ${model.start} – ${model.end}</span><span>${icon('court')} ${esc(court?.type)}</span></div>${pricing ? `<div class="summary-line"><span>Tiền thuê sân</span><strong>${money(pricing.courtFee)}</strong></div><div class="summary-line"><span>Dịch vụ đi kèm</span><strong>${money(pricing.serviceFee)}</strong></div><div class="summary-line"><span>Giảm giá</span><strong>−${money(pricing.discount)}</strong></div><div class="summary-line total"><span>Tổng tạm tính</span><strong>${money(pricing.total)}</strong></div>` : `<p class="form-error">${esc(pricingError)}</p>`}<p class="hint">Giá cập nhật theo từng giờ. Giảm phần trăm áp dụng trên tiền sân. Chưa thực hiện thanh toán.</p>`;
  }
  function review() {
    return `<div class="detail-grid"><div><span>Người đặt</span><strong>${esc(data.user.name)}</strong></div><div><span>Điện thoại</span><strong>${esc(data.user.phone)}</strong></div><div><span>Sân cầu lông</span><strong>${esc(courtName(data, model.courtId))}</strong></div><div><span>Ngày chơi</span><strong>${formatDate(model.date)}</strong></div><div><span>Khung giờ</span><strong>${model.start} – ${model.end}</strong></div><div><span>Phương thức</span><strong>${model.method === 'cash' ? 'Tiền mặt tại quầy' : 'Chuyển khoản mô phỏng'}</strong></div><div class="description"><span>Dịch vụ đi kèm</span><strong>${model.services.length ? model.services.map(item => `${esc(serviceName(item.serviceId))} × ${item.quantity}`).join(' · ') : 'Không chọn dịch vụ'}</strong></div></div>`;
  }
  function draw() {
    $('#booking-progress').innerHTML = names.map((name, index) => `<div class="booking-step ${index === step ? 'active' : index < step ? 'done' : ''}" ${index === step ? 'aria-current="step"' : ''}><span>${index < step ? icon('check') : index + 1}</span>${name}</div>`).join('');
    let content;
    if (step === 0) content = `<h2>Chọn không gian của bạn</h2><p class="muted">Sân tiêu chuẩn hay cao cấp? Trận đấu hay bắt đầu từ đây.</p><div class="court-choices">${data.courts.filter(item => item.status === 'active').map(court => `<label class="court-choice"><input type="radio" name="courtId" value="${court.id}" ${court.id === model.courtId ? 'checked' : ''}><img src="${imageSource(court.image)}" alt="${esc(court.name)}"><div><strong>${esc(court.name)} · ${esc(court.type)}</strong><small>Từ ${money(court.price)} / giờ</small></div></label>`).join('')}</div>`;
    if (step === 1) content = `<h2>Hẹn nhau ngày nào?</h2><p class="muted">Chọn ngày để kiểm tra khung giờ còn trống.</p><label class="stack-form">Ngày sử dụng<input id="booking-date" type="date" value="${model.date}" min="${localDate()}" required></label><div class="modal-actions" style="justify-content:flex-start">${[0, 1, 2].map(offset => `<button type="button" class="button secondary" data-quick-date="${shiftDate(localDate(), offset)}">${offset === 0 ? 'Hôm nay' : offset === 1 ? 'Ngày mai' : formatDate(shiftDate(localDate(), offset))}</button>`).join('')}</div>`;
    if (step === 2) content = `<h2>Chọn giờ ra sân</h2><p class="muted">${esc(courtName(data, model.courtId))} · ${formatDate(model.date)}. Mỗi lượt đặt tối thiểu 1 giờ.</p><div class="form-grid"><label>Giờ bắt đầu<select id="booking-start">${options(hours(6, 22), model.start)}</select></label><label>Giờ kết thúc<select id="booking-end">${options(hours(7, 23), model.end)}</select></label></div><h3 class="section-gap">Lịch trống theo giờ</h3><div class="availability">${hours(6, 22).map(start => {
      const end = `${String(Number(start.slice(0, 2)) + 1).padStart(2, '0')}:00`;
      const busy = data.bookings.some(item => item.status !== 'cancelled' && item.courtId === model.courtId && item.date === model.date && start < item.end && end > item.start) || start < data.settings.open || end > data.settings.close;
      return busy ? `<span title="Không khả dụng">${start}</span>` : `<button class="button light small" type="button" data-start="${start}">${start}</button>`;
    }).join('')}</div><p class="hint section-gap">Ô xanh còn trống. Ô gạch ngang đã được đặt hoặc ngoài giờ hoạt động.</p>`;
    if (step === 3) content = `<h2>Thêm một chút tiện nghi</h2><p class="muted">Chọn dịch vụ đi kèm, hoặc tiếp tục nếu bạn đã sẵn sàng.</p>${serviceInputs(data, model.services)}`;
    if (step === 4) content = `<h2>Kiểm tra buổi chơi của bạn</h2><p class="muted">Thông tin tài khoản được dùng để liên hệ xác nhận.</p>${review()}<div class="stack-form section-gap"><label>Mã khuyến mãi<input id="promo-code" value="${esc(model.promoCode)}" placeholder="Thử CHAO10" maxlength="30"></label><label>Ghi chú cho nhân viên<textarea id="booking-note" rows="3" maxlength="500" placeholder="Ví dụ: cần hỗ trợ thuê vợt...">${esc(model.note)}</textarea></label></div>`;
    if (step === 5) content = `<h2>Chọn cách thanh toán</h2><p class="muted">Bạn sẽ thanh toán tại cơ sở. Lựa chọn này chưa tạo giao dịch.</p><label class="payment-choice"><input type="radio" name="method" value="cash" ${model.method === 'cash' ? 'checked' : ''}>${icon('wallet')}<span><strong>Tiền mặt tại quầy</strong><small>Nhân viên ghi nhận sau khi thu tiền</small></span></label><label class="payment-choice"><input type="radio" name="method" value="bank" ${model.method === 'bank' ? 'checked' : ''}>${icon('receipt')}<span><strong>Chuyển khoản ngân hàng</strong><small>Giao diện mô phỏng, không chuyển tiền thật</small></span></label><div class="notice section-gap">${icon('shield')} ${esc(data.settings.bankInfo)}</div>`;
    if (step === 6) content = `<h2>Sẵn sàng cho trận cầu hay?</h2><p class="muted">Kiểm tra lần cuối trước khi gửi yêu cầu đặt sân.</p>${review()}<div class="notice section-gap">${icon('clock')} ${esc(data.settings.bookingPolicy)}</div><p class="hint section-gap">${esc(data.settings.cancellationPolicy)}</p><label class="checkbox-label section-gap"><input type="checkbox" id="agree-policy" required> Tôi đồng ý với thông tin và chính sách đặt sân.</label>`;
    $('#booking-stage').innerHTML = `<form id="step-form">${content}<p class="form-error section-gap" role="alert"></p><div class="booking-controls">${step > 0 ? '<button class="button secondary" type="button" id="previous-step">Quay lại</button>' : ''}<button class="button" type="submit" id="next-step">${step === 6 ? 'Xác nhận đặt sân' : 'Tiếp tục'}</button></div></form>`;
    $('#booking-progress').scrollLeft = Math.max(0, step * 100 - 60);
    bindStep(); updateSummary();
  }
  function bindStep() {
    if ($('#previous-step')) $('#previous-step').onclick = () => { step--; draw(); };
    $$('[name=courtId]').forEach(input => { input.onchange = () => { model.courtId = input.value; updateSummary(); }; });
    if ($('#booking-date')) $('#booking-date').onchange = event => { if (event.target.value) { model.date = event.target.value; updateSummary(); } };
    $$('[data-quick-date]').forEach(button => { button.onclick = () => { model.date = button.dataset.quickDate; $('#booking-date').value = model.date; updateSummary(); }; });
    if ($('#booking-start')) $('#booking-start').onchange = event => { model.start = event.target.value; if (model.end <= model.start) { model.end = `${String(Number(model.start.slice(0, 2)) + 1).padStart(2, '0')}:00`; $('#booking-end').value = model.end; } updateSummary(); };
    if ($('#booking-end')) $('#booking-end').onchange = event => { model.end = event.target.value; updateSummary(); };
    $$('[data-start]').forEach(button => { button.onclick = () => { model.start = button.dataset.start; model.end = `${String(Number(model.start.slice(0, 2)) + 1).padStart(2, '0')}:00`; $('#booking-start').value = model.start; $('#booking-end').value = model.end; updateSummary(); }; });
    $$('[data-service]').forEach(input => { input.oninput = () => { model.services = getServiceValues($('#booking-stage')); updateSummary(); }; });
    if ($('#promo-code')) $('#promo-code').oninput = event => { model.promoCode = event.target.value.trim(); updateSummary(); };
    if ($('#booking-note')) $('#booking-note').oninput = event => { model.note = event.target.value; };
    $$('[name=method]').forEach(input => { input.onchange = () => { model.method = input.value; updateSummary(); }; });
    $('#step-form').onsubmit = async event => {
      event.preventDefault(); if (submitting) return;
      const form = event.currentTarget; $('.form-error', form).textContent = ''; const button = $('#next-step'); button.disabled = true;
      try {
        if (model.date < localDate()) throw new Error('Vui lòng chọn hôm nay hoặc ngày trong tương lai.');
        if (step >= 2) {
          if (model.start >= model.end || model.start < data.settings.open || model.end > data.settings.close) throw new Error(`Chọn khung giờ từ ${data.settings.open} đến ${data.settings.close}, giờ kết thúc sau giờ bắt đầu.`);
          const fresh = await request('read'); data.bookings = fresh.bookings;
          if (data.bookings.some(item => item.status !== 'cancelled' && item.courtId === model.courtId && item.date === model.date && model.start < item.end && model.end > item.start)) throw new Error('Khung giờ đã có người đặt. Quay lại bước Khung giờ để chọn lịch khác.');
        }
        await updateSummary(); if (pricingError) throw new Error(pricingError);
        if (step === 6) {
          submitting = true; button.textContent = 'Đang xác nhận...';
          const booking = await request('booking.save', model);
          location.href = link(`frontend/customer/booking-confirmation.html?id=${booking.id}`);
        } else { step++; draw(); }
      } catch (error) { submitting = false; formError(form, error); button.disabled = false; button.textContent = step === 6 ? 'Xác nhận đặt sân' : 'Tiếp tục'; }
    };
  }
  draw();
}
