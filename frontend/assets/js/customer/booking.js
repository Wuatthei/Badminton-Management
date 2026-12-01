import { bookingRequest, requestBookingQr, reportBookingTransfer, requestPaymentStatus, downloadBookingQr } from './booking-api.js?v=booking-auth-merge-1';
import { $, $$, esc, icon, link, money, formatDate, imageSource, options, heading, shiftDate, formError, toast, empty, courtName, badge, modal } from '../common.js?v=booking-auth-merge-1';

export async function renderBooking(user) {
  const data = await bookingRequest('catalog');
  const params = new URLSearchParams(location.search);
  const selectedCourt = data.courts.find(item => item.id === params.get('court') && item.status === 'active');
  if (!data.courts.some(item => item.status === 'active')) { $('#page-content').innerHTML = `<div class="container customer-page">${empty('Hiện chưa có sân đang hoạt động để đặt.')}</div>`; return; }
  const requestedStart = params.get('start') || '';
  const date = params.get('date') || '';
  const model = {
    courtId: selectedCourt?.id || '', date: /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= data.today ? date : shiftDate(data.today, 1),
    start: '', end: '', services: [], promoCode: '', method: '', note: '',
    contactName: user?.name || '', contactPhone: user?.phone || '',
  };
  let slots = [], slotStock = {}, availabilityVersion = 0, reviewedSignature, pending;
  let step = 0, pricing = null, pricingError = '', generation = 0, submitting = false;
  const starts = () => slots.filter(slot => slot.available).map(slot => slot.start);
  function ends() {
    const index = slots.findIndex(slot => slot.start === model.start && slot.available);
    if (index < 0) return [];
    const valid = [];
    for (const slot of slots.slice(index)) {
      if (!slot.available) break;
      valid.push(slot.end);
    }
    return valid;
  }
  async function refreshSlots() {
    const version = ++availabilityVersion;
    const { courtId, date } = model;
    if (!courtId || !date) {
      slots = [];
      model.start = model.end = '';
      return;
    }
    try {
      const result = await bookingRequest('availability', { courtId, date });
      if (version !== availabilityVersion) return;
      slots = result.slots;
      if (!starts().includes(model.start)) model.start = model.end = '';
      else if (!ends().includes(model.end)) model.end = '';
    } catch (error) {
      if (version !== availabilityVersion) return;
      slots = [];
      model.start = model.end = '';
      throw error;
    }
  }
  try { await refreshSlots(); }
  catch (error) {
    if (error.code !== 'INVALID_DATE') throw error;
    model.date = shiftDate(data.today, 1);
    await refreshSlots();
  }
  if (starts().includes(requestedStart)) {
    model.start = requestedStart;
    model.end = ends()[0];
  }
  const names = ['Chọn sân', 'Chọn ngày', 'Khung giờ', 'Dịch vụ', 'Kiểm tra', 'Thanh toán', 'Xác nhận'];
  $('#page-content').innerHTML = `<div class="container customer-page">${heading('Sắp có một buổi chơi thật vui.', 'Chọn sân, chọn giờ. Phần còn lại để Smash Club chuẩn bị.')}<div class="booking-progress" id="booking-progress"></div><div class="booking-layout"><section class="panel booking-stage" id="booking-stage"></section><aside class="panel booking-summary" id="booking-summary" aria-live="polite"></aside></div></div>`;
  const serviceName = id => data.services.find(item => item.id === id)?.name || id;
  function serviceFields() {
    return data.services.map(service => {
      const stock = slotStock[service.id] ?? 0;
      const quantity = model.services.find(item => item.serviceId === service.id)?.quantity || 0;
      return `<label class="service-quantity"><span><strong>${esc(service.name)}</strong><small>${esc(service.type)} · ${money(service.price)} · Còn ${stock}</small></span><input type="number" data-service="${esc(service.id)}" aria-label="Số lượng ${esc(service.name)}" min="0" max="${Math.min(stock, 999)}" step="1" value="${quantity}"></label>`;
    }).join('');
  }
  async function refreshServiceStock() {
    const { courtId, date, start, end } = model;
    const result = await bookingRequest('availability', { courtId, date, start, end });
    slotStock = result.stock;
  }
  async function updateSummary() {
    const current = ++generation;
    try { if (!model.start || !model.end) throw new Error('Chọn sân và giờ chơi để xem giá.'); const price = await bookingRequest('quote', model); if (current !== generation) return; pricing = price; pricingError = ''; }
    catch (error) { if (current !== generation) return; pricing = null; pricingError = error.message; }
    const court = data.courts.find(item => item.id === model.courtId);
    $('#booking-summary').innerHTML = `<span class="eyebrow">BUỔI CHƠI CỦA BẠN</span><h3>${esc(court?.name || 'Chưa chọn sân')}</h3>${court ? `<img src="${imageSource(court.image)}" alt="${esc(court.name)}">` : ''}<div class="summary-meta"><span>${icon('calendar')} ${formatDate(model.date)}</span><span>${icon('clock')} ${model.start && model.end ? model.start + ' – ' + model.end : 'Chưa chọn giờ'}</span><span>${icon('court')} ${esc(court?.type)}</span></div>${pricing ? `<div class="summary-line"><span>Tiền thuê sân</span><strong>${money(pricing.courtFee)}</strong></div><div class="summary-line"><span>Dịch vụ đi kèm</span><strong>${money(pricing.serviceFee)}</strong></div><div class="summary-line"><span>Giảm giá</span><strong>−${money(pricing.discount)}</strong></div><div class="summary-line total"><span>Tổng tạm tính</span><strong>${money(pricing.total)}</strong></div>` : `<p class="form-error">${esc(pricingError)}</p>`}<p class="hint">Giá cập nhật theo từng giờ. Giảm phần trăm áp dụng trên tiền sân. Chưa thực hiện thanh toán.</p>`;
  }
  function review() {
    return `<div class="detail-grid"><div><span>Người đặt</span><strong>${esc(model.contactName)}</strong></div><div><span>Điện thoại</span><strong>${esc(model.contactPhone)}</strong></div><div><span>Sân cầu lông</span><strong>${esc(courtName(data, model.courtId))}</strong></div><div><span>Ngày chơi</span><strong>${formatDate(model.date)}</strong></div><div><span>Khung giờ</span><strong>${model.start} – ${model.end} · ${Number.parseInt(model.end, 10) - Number.parseInt(model.start, 10)} giờ</strong></div>${step === 6 ? `<div><span>Phương thức</span><strong>${model.method === 'cash' ? 'Tiền mặt tại quầy' : 'Chuyển khoản'}</strong></div>` : ''}<div class="description"><span>Dịch vụ đi kèm</span><strong>${model.services.length ? model.services.map(item => `${esc(serviceName(item.serviceId))} × ${item.quantity}`).join(' · ') : 'Không chọn dịch vụ'}</strong></div></div>`;
  }
  function draw() {
    $('#booking-progress').innerHTML = names.map((name, index) => `<div class="booking-step ${index === step ? 'active' : index < step ? 'done' : ''}" ${index === step ? 'aria-current="step"' : ''}><span>${index < step ? icon('check') : index + 1}</span>${name}</div>`).join('');
    let content;
    if (step === 0) content = `<h2>Chọn không gian của bạn</h2><p class="muted">Sân tiêu chuẩn hay cao cấp? Trận đấu hay bắt đầu từ đây.</p><div class="court-choices">${data.courts.filter(item => item.status === 'active').map(court => `<label class="court-choice"><input type="radio" name="courtId" value="${court.id}" ${court.id === model.courtId ? 'checked' : ''}><img src="${imageSource(court.image)}" alt="${esc(court.name)}"><div><strong>${esc(court.name)} · ${esc(court.type)}</strong><small>Từ ${money(court.price)} / giờ</small></div></label>`).join('')}</div>`;
    if (step === 1) content = `<h2>Hẹn nhau ngày nào?</h2><p class="muted">Chọn ngày để kiểm tra khung giờ còn trống.</p><label class="stack-form">Ngày sử dụng<input id="booking-date" type="date" value="${model.date}" min="${data.today}" required></label><div class="modal-actions" style="justify-content:flex-start">${[0, 1, 2].map(offset => {
      const date = shiftDate(data.today, offset);
      const selected = date === model.date;
      return `<button type="button" class="button${selected ? '' : ' secondary'}" data-quick-date="${date}" aria-pressed="${selected}">${offset === 0 ? 'Hôm nay' : offset === 1 ? 'Ngày mai' : 'Ngày kia'}</button>`;
    }).join('')}</div>`;
    if (step === 2) content = `<h2>Chọn giờ ra sân</h2><p class="muted">${esc(courtName(data, model.courtId))} · ${formatDate(model.date)}. Mỗi lượt đặt tối thiểu 1 giờ.</p><div class="form-grid"><label>Giờ bắt đầu<select id="booking-start">${options(starts(), model.start, 'Chọn giờ bắt đầu')}</select></label><label>Giờ kết thúc<select id="booking-end">${options(ends(), model.end, 'Chọn giờ kết thúc')}</select></label></div><h3 class="section-gap">Lịch trống theo giờ</h3><div class="availability">${slots.map(({ start, end, available }) => {
      const chosen = model.start && model.start <= start && end <= model.end;
      return available ? `<button class="button ${chosen ? '' : 'light '}small" type="button" data-start="${start}" aria-pressed="${Boolean(chosen)}">${start}</button>` : `<span title="Không khả dụng">${start}</span>`;
    }).join('')}</div><p class="hint section-gap">Ô xanh còn trống. Ô gạch ngang đã được đặt hoặc ngoài giờ hoạt động.</p>`;
    if (step === 3) content = `<h2>Thêm một chút tiện nghi</h2><p class="muted">Chọn dịch vụ đi kèm, hoặc tiếp tục nếu bạn đã sẵn sàng.</p>${serviceFields()}`;
    if (step === 4) content = `<h2>Kiểm tra buổi chơi của bạn</h2><p class="muted">Kiểm tra thông tin liên hệ để cơ sở có thể xác nhận lượt đặt.</p>${review()}<div class="stack-form section-gap"><label>Họ và tên<input id="booking-contact-name" value="${esc(model.contactName)}" required maxlength="80"></label><label>Số điện thoại<input id="booking-contact-phone" type="tel" value="${esc(model.contactPhone)}" required pattern="0[0-9]{9}"></label><label>Mã khuyến mãi<input id="promo-code" value="${esc(model.promoCode)}" placeholder="Thử CHAO10" maxlength="30"></label><label>Ghi chú cho nhân viên<textarea id="booking-note" rows="3" maxlength="500" placeholder="Ví dụ: cần hỗ trợ thuê vợt...">${esc(model.note)}</textarea></label></div>`;
    if (step === 5) content = `<h2>Chọn cách thanh toán</h2><p class="muted">Chọn thanh toán tại quầy hoặc chuyển khoản sau khi có mã đặt sân.</p><label class="payment-choice"><input type="radio" name="method" value="cash" required ${model.method === 'cash' ? 'checked' : ''}>${icon('wallet')}<span><strong>Tiền mặt tại quầy</strong><small>Nhân viên ghi nhận sau khi thu tiền</small></span></label><label class="payment-choice"><input type="radio" name="method" value="bank" ${model.method === 'bank' ? 'checked' : ''}>${icon('receipt')}<span><strong>Chuyển khoản ngân hàng</strong><small>Quét mã VietQR sau khi đặt sân</small></span></label><div class="notice section-gap" id="booking-bank" style="${model.method === 'bank' ? '' : 'display:none'}">${icon('shield')} Sau khi bạn bấm Xác nhận đặt sân, hộp thoại VietQR sẽ mở để bạn chuyển khoản.</div>`;
    if (step === 6) content = `<h2>Sẵn sàng cho trận cầu hay?</h2><p class="muted">Kiểm tra lần cuối trước khi gửi yêu cầu đặt sân.</p>${review()}<p class="section-gap">Mã khuyến mãi: ${esc(model.promoCode || 'Không áp dụng')} · Ghi chú: ${esc(model.note || 'Không có')}</p><div class="notice section-gap">${icon('clock')} ${esc(data.settings.bookingPolicy)}</div><p class="hint section-gap">${esc(data.settings.cancellationPolicy)}</p><label class="checkbox-label section-gap"><input type="checkbox" id="agree-policy" required> Tôi đồng ý với thông tin và chính sách đặt sân.</label>`;
    $('#booking-stage').innerHTML = `<form id="step-form">${content}<p class="form-error section-gap" role="alert"></p><div class="booking-controls">${step > 0 ? '<button class="button secondary" type="button" id="previous-step">Quay lại</button>' : ''}<button class="button" type="submit" id="next-step">${step === 6 ? 'Xác nhận đặt sân' : 'Tiếp tục'}</button></div></form>`;
    $('#booking-progress').scrollLeft = Math.max(0, step * 100 - 60);
    bindStep(); updateSummary();
  }
  async function refreshSummary() {
    try { await refreshSlots(); }
    catch (error) { formError($('#step-form'), error); }
    await updateSummary();
  }
  function bindStep() {
    const form = $('#step-form');
    if ($('#previous-step')) $('#previous-step').onclick = () => { step--; draw(); };
    $$('[name=courtId]').forEach(input => { input.onchange = () => { model.courtId = input.value; refreshSummary(); }; });
    const dateInput = $('#booking-date', form);
    if (dateInput) {
      const quickDates = $$('[data-quick-date]', form);
      const changeDate = date => {
        model.date = date;
        dateInput.value = date;
        quickDates.forEach(button => {
          const selected = button.dataset.quickDate === date;
          button.classList.toggle('secondary', !selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        $('.form-error', form).textContent = '';
        refreshSummary();
      };
      dateInput.onchange = () => changeDate(dateInput.value);
      quickDates.forEach(button => { button.onclick = () => changeDate(button.dataset.quickDate); });
    }
    if ($('#booking-start')) $('#booking-start').onchange = event => {
      model.start = event.target.value;
      if (!ends().includes(model.end)) model.end = '';
      draw();
    };
    if ($('#booking-end')) $('#booking-end').onchange = event => { model.end = event.target.value; draw(); };
    $$('[data-start]').forEach(button => { button.onclick = () => {
      model.start = button.dataset.start;
      model.end = ends()[0];
      draw();
    }; });
    $$('[data-service]').forEach(input => { input.oninput = () => {
      model.services = $$('[data-service]', form).filter(field => field.value !== '' && Number(field.value) !== 0)
        .map(field => ({ serviceId: field.dataset.service, quantity: Number(field.value) }));
      updateSummary();
    }; });
    for (const [selector, key] of [['#promo-code','promoCode'],['#booking-note','note'],['#booking-contact-name','contactName'],['#booking-contact-phone','contactPhone']]) {
      if ($(selector)) $(selector).oninput = event => {
        model[key] = event.target.value;
        if (key === 'promoCode') updateSummary();
      };
    }
    $$('[name=method]').forEach(input => { input.onchange = () => {
      model.method = input.value;
      $('#booking-bank').style.display = model.method === 'bank' ? '' : 'none';
    }; });
    form.onsubmit = async event => {
      event.preventDefault();
      if (submitting) return;
      submitting = true;
      const agreed = $('#agree-policy')?.checked === true;
      const controls = [...form.elements].filter(element => !element.disabled);
      const button = $('#next-step');
      $('.form-error', form).textContent = '';
      controls.forEach(element => { element.disabled = true; });
      if (step === 6) button.textContent = 'Đang xác nhận...';
      let navigating = false;
      try {
        if (!model.courtId) throw new Error('Vui lòng chọn sân.');
        if (!model.date) throw new Error('Vui lòng chọn ngày sử dụng.');
        if (step >= 5 && !['cash', 'bank'].includes(model.method)) throw new Error('Vui lòng chọn phương thức thanh toán.');
        if (step <= 1) await refreshSlots();
        if (step >= 2 && step < 6) {
          if (!model.start || !model.end) throw new Error('Vui lòng chọn giờ bắt đầu và kết thúc.');
          const quote = await bookingRequest('quote', { ...model, services: step === 2 ? [] : model.services, promoCode: step < 4 ? '' : model.promoCode });
          if (step === 2) await refreshServiceStock();
          if (step === 5) reviewedSignature = quote.signature;
        }
        if (step === 6) {
          const payload = { ...model, agreed, quoteSignature: reviewedSignature };
          const content = JSON.stringify(payload);
          if (!pending || pending.content !== content) pending = { content, token: crypto.randomUUID() };
          const booking = await bookingRequest('create', { ...payload, requestToken: pending.token });
          navigating = true;
          openBookingResult(booking);
          return;
        }
        step++;
        draw();
      } catch (error) {
        if (error.code === 'BOOKING_CONFLICT') {
          model.start = model.end = '';
          step = 2;
          try { await refreshSlots(); } catch { slots = []; }
          draw();
        } else if (error.code === 'PRICE_CHANGED' || error.code === 'PROMOTION_UNAVAILABLE') {
          step = 4;
          draw();
        } else if (error.code === 'SERVICE_UNAVAILABLE') {
          step = 3;
          try { await refreshServiceStock(); } catch { slotStock = {}; }
          draw();
        }
        formError($('#step-form'), error);
      } finally {
        if (!navigating) {
          submitting = false;
          controls.forEach(element => { element.disabled = false; });
          button.textContent = step === 6 ? 'Xác nhận đặt sân' : 'Tiếp tục';
        }
      }
    };
  }
  draw();
}

function canShowTransfer(booking) {
  return booking.method === 'bank' && booking.total > 0 &&
    (booking.paymentStatus === 'expired' || ['pending', 'confirmed'].includes(booking.status));
}

function bookingPaymentBadge(booking) {
  return badge(booking.paymentStatus);
}

function openTransferDialog(initialBooking, onClose) {
  const dialog = modal('Thanh toán chuyển khoản', `
    <div data-payment-checkout>
      <div class="booking-payment-meta">
        <span>Mã đặt sân <strong>#${esc(initialBooking.code)}</strong></span>
        <div data-payment-badge></div>
      </div>
      <p class="booking-payment-session">${esc(initialBooking.courtName)} · ${formatDate(initialBooking.date)} · ${esc(initialBooking.start)} – ${esc(initialBooking.end)}</p>
      <div class="booking-payment-hold" data-payment-hold hidden>
        <p>Thời gian giữ sân còn lại</p>
        <p data-payment-clock class="booking-payment-clock"></p>
        <progress data-payment-progress aria-label="Thời gian giữ sân còn lại"></progress>
        <p>Vui lòng thanh toán trước khi hết thời gian.</p>
      </div>
      <div class="booking-payment-grid" data-payment-grid>
        <div class="booking-payment-qr">
          <div data-payment-image></div>
          <div class="booking-payment-actions">
            <button type="button" class="button secondary small" data-qr-download>${icon('download')} Tải ảnh QR</button>
          </div>
        </div>
        <div data-payment-bank></div>
      </div>
      <div class="booking-payment-total"><span>Tổng thanh toán</span><strong>${money(initialBooking.total)}</strong></div>
      <p data-payment-message class="booking-payment-message" role="status"></p>
      <div class="booking-payment-footer">
        <button type="button" class="button" data-transfer-report>Tôi đã chuyển khoản</button>
        <button type="button" class="button secondary" data-close>Thanh toán sau / Đóng</button>
      </div>
    </div>
    <div class="booking-payment-verification" data-payment-verification hidden>
      <div class="booking-payment-verification-intro">
        <span class="booking-payment-state-icon" data-verification-icon></span>
        <h3 data-verification-title></h3>
        <p data-verification-message role="status"></p>
      </div>
      <dl>
        <dt>Mã đặt sân</dt><dd>#${esc(initialBooking.code)}</dd>
        <dt>Số tiền</dt><dd>${money(initialBooking.total)}</dd>
        <dt>Thanh toán</dt><dd data-verification-badge></dd>
      </dl>
      <div class="booking-payment-footer">
        <button type="button" class="button secondary" data-close>Đóng</button>
      </div>
    </div>`, { wide: true });
  dialog.classList.add('booking-payment-modal');
  const find = selector => $(selector, dialog);
  const bank = find('[data-payment-bank]');
  const imageBox = find('[data-payment-image]');
  const message = find('[data-payment-message]');
  const clock = find('[data-payment-clock]');
  const hold = find('[data-payment-hold]');
  const progress = find('[data-payment-progress]');
  const checkout = find('[data-payment-checkout]');
  const verification = find('[data-payment-verification]');
  const verificationMessage = find('[data-verification-message]');
  const download = find('[data-qr-download]');
  const report = find('[data-transfer-report]');
  const id = initialBooking.id;
  let booking, serverOffset, qrReady = false, loading = false, closed = false;
  let pollTimer, clockTimer;

  const mayPay = () => booking.paymentStatus === 'unpaid' &&
    (booking.paymentExpiresAt === null || remaining() > 0);
  const remaining = () => Math.max(0, Math.ceil(booking.paymentExpiresAt - (Date.now() / 1000 + serverOffset)));
  const final = () => ['paid', 'expired'].includes(booking.paymentStatus);
  function setBooking(next) {
    booking = next;
    if (booking.paymentStatus !== 'unpaid') clearInterval(clockTimer);
    if (final()) clearTimeout(pollTimer);
    serverOffset = next.serverTime - Date.now() / 1000;
    find('[data-payment-badge]').innerHTML = bookingPaymentBadge(booking);
    if (booking.paymentStatus === 'expired') {
      message.textContent = booking.paymentReportedAt
        ? 'Đã ghi nhận thông báo chuyển khoản sau hạn để đối soát. Đơn này không được giữ sân lại.'
        : 'Đã hết thời gian thanh toán. Vui lòng đặt sân lại. Nếu đã chuyển tiền, hãy báo bên dưới và giữ biên nhận.';
    } else if (booking.paymentStatus === 'verifying') {
      verificationMessage.textContent = 'Thông tin chuyển khoản của bạn đã được ghi nhận. Vui lòng chờ xác minh giao dịch.';
    } else if (booking.paymentStatus === 'paid') {
      verificationMessage.textContent = 'Giao dịch của bạn đã được xác minh.';
    }
    updateClock();
  }
  function updateClock() {
    if (closed) return;
    const timed = booking.paymentStatus === 'unpaid' && booking.paymentExpiresAt !== null;
    const seconds = timed ? remaining() : 0;
    const isVerifying = booking.paymentStatus === 'verifying';
    const showResult = isVerifying || booking.paymentStatus === 'paid';
    checkout.hidden = showResult;
    verification.hidden = !showResult;
    if (showResult) {
      find('[data-verification-title]').textContent = isVerifying ? 'Đang xác minh thanh toán' : 'Đã thanh toán';
      find('[data-verification-icon]').innerHTML = icon(isVerifying ? 'clock' : 'check');
      find('[data-verification-badge]').innerHTML = bookingPaymentBadge(booking);
    }
    hold.hidden = !timed;
    find('[data-payment-grid]').hidden = booking.paymentStatus !== 'unpaid';
    if (timed) {
      const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
      const fraction = String(seconds % 60).padStart(2, '0');
      clock.textContent = minutes + ':' + fraction;
      progress.max = booking.paymentHoldSeconds || seconds || 1;
      progress.value = seconds;
      hold.classList.toggle('warning', seconds < 180);
      if (!seconds) message.textContent = 'Đã đến hạn thanh toán. Không tiếp tục chuyển khoản.';
    }
    const payable = mayPay();
    if (!payable && qrReady) {
      qrReady = false;
      imageBox.replaceChildren();
      bank.replaceChildren();
    }
    download.hidden = !payable;
    download.disabled = loading || !qrReady;
    report.hidden = !(payable || booking.paymentStatus === 'expired') || Boolean(booking.paymentReportedAt);
    report.disabled = loading || (payable && !qrReady);
    report.textContent = booking.paymentStatus === 'expired' ? 'Báo đã chuyển sau hạn' : 'Tôi đã chuyển khoản';
  }
  async function run(action) {
    if (loading || closed) return;
    loading = true;
    updateClock();
    try {
      await action();
    } catch (error) {
      if (!closed) (verification.hidden ? message : verificationMessage).textContent = error.message;
    } finally {
      loading = false;
      updateClock();
    }
  }
  async function loadQr() {
    if (!mayPay()) return;
    const { bank: info, amount, bookingCode, qrUrl } = await requestBookingQr(id);
    if (closed || !mayPay()) return;
    const fields = [
      ['Ngân hàng', info.name + ' · ' + info.branch],
      ['Chủ tài khoản', info.accountName],
      ['Số tài khoản', info.accountNumber, info.accountNumber],
      ['Số tiền', money(amount), String(amount)],
      ['Nội dung chuyển khoản', bookingCode, bookingCode],
    ];
    bank.innerHTML = `<dl class="booking-payment-bank">${fields.map(([label, value, copy]) =>
      `<dt>${esc(label)}</dt><dd><span>${esc(value)}</span>${copy ? `<button type="button" class="icon-button" data-copy="${esc(copy)}" aria-label="Sao chép ${esc(label.toLowerCase())}">${icon('copy')}</button>` : ''}</dd>`
    ).join('')}</dl>`;
    $$('[data-copy]', bank).forEach(button => { button.onclick = async () => {
      if (!mayPay()) return;
      try { await navigator.clipboard.writeText(button.dataset.copy); toast('Đã sao chép', 'success', dialog); }
      catch { toast('Không thể sao chép tự động. Hãy sao chép thông tin trực tiếp.', 'error', dialog); }
    }; });
    const image = document.createElement('img');
    image.alt = 'Mã VietQR ' + info.name;
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => {
      if (!closed && mayPay()) message.textContent = 'Không tải được ảnh VietQR. Bạn có thể đóng và mở lại cửa sổ hoặc dùng thông tin chuyển khoản.';
    };
    image.onload = () => {
      if (!closed && mayPay()) message.textContent = 'Quét VietQR rồi kiểm tra số tiền và nội dung trước khi chuyển.';
    };
    imageBox.replaceChildren(image);
    image.src = qrUrl;
    qrReady = true;
  }
  async function sync() {
    const current = await requestPaymentStatus(id);
    if (!closed) setBooking(current);
  }
  async function poll() {
    if (closed || final()) return;
    await run(sync);
    if (!closed && !final()) pollTimer = setTimeout(poll, 5000);
  }
  download.onclick = () => run(async () => {
    if (!mayPay()) return;
    const { blob, ext } = await downloadBookingQr(id);
    if (closed || !mayPay()) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'VietQR-' + booking.code + '.' + ext;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  report.onclick = () => run(async () => {
    const current = await reportBookingTransfer(id);
    if (closed) return;
    setBooking(current);
    toast('Đã gửi yêu cầu xác minh thanh toán', 'success', dialog);
  });
  dialog.addEventListener('close', () => {
    closed = true;
    clearTimeout(pollTimer);
    clearInterval(clockTimer);
    onClose(booking);
  }, { once: true });
  setBooking(initialBooking);
  if (booking.paymentStatus === 'unpaid') clockTimer = setInterval(updateClock, 250);
  void run(async () => { await sync(); await loadQr(); });
  if (!final()) pollTimer = setTimeout(poll, 5000);
}

function openBookingResult(booking) {
  const url = link('frontend/customer/booking-confirmation.html?id=' + encodeURIComponent(booking.id));
  if (!canShowTransfer(booking)) { location.href = url; return; }
  openTransferDialog(booking, () => { location.href = url; });
}

export async function renderBookingConfirmation() {
  const id = new URLSearchParams(location.search).get('id');
  const booking = await bookingRequest('confirmation', { id });
  const services = booking.services.map(item => esc(item.name) + ' × ' + item.quantity).join(', ');
  const transfer = canShowTransfer(booking) ? `<section class="panel">
    <h2>Chuyển khoản ngân hàng</h2>
    <p class="section-gap">${booking.paymentStatus === 'expired' ? 'Đã hết thời gian thanh toán. Vui lòng đặt sân lại.' :
      booking.paymentStatus === 'verifying' ? 'Đã ghi nhận thông báo chuyển khoản. Vui lòng chờ xác minh giao dịch.' : ''}</p>
    <button type="button" class="button secondary" id="booking-open-payment">${booking.paymentStatus === 'unpaid' ? 'Mở thanh toán VietQR' : 'Xem trạng thái chuyển khoản'}</button>
  </section>` : '';
  $('#page-content').innerHTML = `<div class="container customer-page"><div class="confirmation-wrap">
    <div class="confirmation-icon">${icon('check')}</div><h1>Đã gửi yêu cầu đặt sân!</h1>
    <p>Yêu cầu đặt sân của bạn đã được gửi thành công. Vui lòng chờ nhân viên xác nhận.</p>
    <section class="panel"><div class="panel-heading"><h2>#${esc(booking.code)}</h2>${badge(booking.status)}</div>
    <div class="detail-grid"><div><span>Khách hàng</span><strong>${esc(booking.name)}</strong></div><div><span>Số điện thoại</span><strong>${esc(booking.phone)}</strong></div>
    <div><span>Sân</span><strong>${esc(booking.courtName)}</strong></div><div><span>Ngày và giờ sử dụng</span><strong>${formatDate(booking.date)} · ${esc(booking.start)} – ${esc(booking.end)}</strong></div>
    <div><span>Dịch vụ</span><strong>${services || 'Không có'}</strong></div><div><span>Thanh toán</span><strong>${booking.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt tại quầy'}</strong><span id="booking-payment-badge">${bookingPaymentBadge(booking)}</span></div></div>
    <div class="summary-line total"><span>Tổng tạm tính</span><strong>${money(booking.total)}</strong></div></section>
    ${transfer}
    <div class="modal-actions"><a class="button secondary" href="${link('index.html')}">Về trang chủ</a><a class="button" href="${link('frontend/customer/booking.html')}">Đặt sân mới</a></div></div></div>`;
  if (transfer) $('#booking-open-payment').onclick = () => openTransferDialog(booking, current => {
    if (current.paymentStatus !== booking.paymentStatus || current.paymentReportedAt !== booking.paymentReportedAt) {
      renderBookingConfirmation().catch(error => toast(error.message, 'error'));
    }
  });
}
