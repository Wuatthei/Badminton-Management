import { request } from '../api.js?v=staff-20261201';
import { $, $$, esc, icon, modal, options, money, formatDate, badge, personName, courtName, localDate, formError, toast, confirmDialog, brand } from '../common.js?v=staff-20261201';

export const hours = (start = 6, end = 23) => Array.from({ length: end - start + 1 }, (_, index) => `${String(index + start).padStart(2, '0')}:00`);
export function serviceInputs(data, selected = []) {
  return data.services.filter(item => item.status === 'active' || selected.some(value => value.serviceId === item.id)).map(item => `<label class="service-quantity"><span><strong>${esc(item.name)}</strong><small>${money(item.price)} · Còn ${item.stock}</small></span><input type="number" data-service="${esc(item.id)}" aria-label="Số lượng ${esc(item.name)}" min="0" max="${item.stock + (selected.find(value => value.serviceId === item.id)?.quantity || 0)}" step="1" value="${selected.find(value => value.serviceId === item.id)?.quantity || 0}"></label>`).join('');
}
export function getServiceValues(parent) {
  return $$('[data-service]', parent).map(input => ({ serviceId: input.dataset.service, quantity: Number(input.value) })).filter(item => item.quantity > 0);
}
export function openBookingForm(data, refresh, values = {}) {
  const court = data.courts.find(item => item.id === values.courtId) || data.courts.find(item => item.status === 'active');
  const record = { date: localDate(), start: '18:00', end: '19:00', method: 'cash', ...values };
  const dialog = modal(record.id ? `Chỉnh sửa đặt sân ${record.id}` : 'Tạo lịch đặt sân', `<form id="booking-form" class="form-grid"><label>Khách hàng<select name="customerId" required>${options(data.customers.filter(item => item.status === 'active'), record.customerId, 'Chọn khách hàng')}</select></label><label>Sân cầu lông<select name="courtId" required>${options(data.courts.filter(item => item.status === 'active'), court?.id)}</select></label><label>Ngày sử dụng<input type="date" name="date" value="${esc(record.date)}" min="${localDate()}" required></label><label>Phương thức thanh toán<select name="method">${options([{ value: 'cash', label: 'Tiền mặt' }, { value: 'bank', label: 'Chuyển khoản' }], record.method)}</select></label><label>Giờ bắt đầu<select name="start" required>${options(hours(6, 22), record.start)}</select></label><label>Giờ kết thúc<select name="end" required>${options(hours(7, 23), record.end)}</select></label><label class="span-2">Mã khuyến mãi<input name="promoCode" placeholder="Ví dụ: CHAO10" value="${esc(record.promoCode || '')}" maxlength="30"></label><div class="span-2"><details><summary class="text-button">Dịch vụ đi kèm</summary>${serviceInputs(data, record.services)}</details></div><label class="span-2">Ghi chú<textarea name="note" rows="2" maxlength="500">${esc(record.note || '')}</textarea></label><div class="notice span-2" id="booking-quote">Đang tính tiền...</div><p class="form-error span-2" role="alert"></p><div class="modal-actions"><button type="button" class="button secondary" data-close>Hủy</button><button class="button" type="submit">${icon('check')} Lưu đặt sân</button></div></form>`, { wide: true });
  const form = $('#booking-form', dialog);
  const payload = () => ({ ...Object.fromEntries(new FormData(form)), services: getServiceValues(form), ...(record.id ? { id: record.id } : {}) });
  let generation = 0;
  const updateQuote = async () => {
    const current = ++generation;
    try { const price = await request('quote', payload()); if (current === generation) $('#booking-quote', dialog).textContent = `Tiền sân: ${money(price.courtFee)} · Dịch vụ: ${money(price.serviceFee)} · Giảm: ${money(price.discount)} · Tổng: ${money(price.total)}`; }
    catch (error) { if (current === generation) $('#booking-quote', dialog).textContent = error.message; }
  };
  form.oninput = updateQuote; updateQuote();
  form.onsubmit = async event => {
    event.preventDefault(); const submit = $('[type=submit]', form); submit.disabled = true;
    try { await request('booking.save', payload()); await refresh(); dialog.close(); toast('Đã lưu lịch đặt sân.'); }
    catch (error) { formError(form, error); submit.disabled = false; }
  };
  return dialog;
}
export function bookingDetails(data, booking) {
  const customer = data.customers?.find(item => item.id === booking.customerId);
  return `<div class="detail-grid"><div><span>Mã đặt sân</span><strong class="table-id">#${esc(booking.id)}</strong></div><div><span>Trạng thái</span>${badge(booking.status)}</div><div><span>Khách hàng</span><strong>${esc(customer?.name || data.user?.name || 'Khách hàng')}</strong><small class="muted"> ${esc(customer?.phone || data.user?.phone || '')}</small></div><div><span>Sân cầu lông</span><strong>${esc(courtName(data, booking.courtId))}</strong></div><div><span>Ngày sử dụng</span><strong>${formatDate(booking.date)}</strong></div><div><span>Khung giờ</span><strong>${esc(booking.start)} – ${esc(booking.end)}</strong></div><div><span>Ngày tạo</span><strong>${formatDate(booking.createdAt)}</strong></div><div><span>Thanh toán</span>${badge(booking.paymentStatus)}</div>${booking.note ? `<div class="description"><span>Ghi chú</span><p>${esc(booking.note)}</p></div>` : ''}</div><hr><h3>Dịch vụ đi kèm</h3>${booking.services.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Dịch vụ</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${booking.services.map(item => `<tr><td>${esc(data.services.find(service => service.id === item.serviceId)?.name || item.serviceId)}</td><td>${item.quantity}</td><td>${money(item.unitPrice)}</td><td>${money(item.quantity * item.unitPrice)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted section-gap">Chưa có dịch vụ đi kèm.</p>'}<div class="invoice-totals"><div class="summary-line"><span>Tiền thuê sân</span><strong>${money(booking.courtFee)}</strong></div><div class="summary-line"><span>Tiền dịch vụ</span><strong>${money(booking.serviceFee)}</strong></div><div class="summary-line"><span>Giảm giá</span><strong>−${money(booking.discount)}</strong></div><div class="summary-line total"><span>Tổng thanh toán</span><strong>${money(booking.total)}</strong></div></div>`;
}
export function openBookingDetails(data, booking, refresh) {
  const customer = data.user.role === 'customer';
  const buttons = [];
  if (!customer) {
    if (booking.status === 'pending') buttons.push(['confirmed', 'Xác nhận đặt sân']);
    if (booking.status === 'confirmed') buttons.push(['in_use', 'Nhận sân']);
    if (booking.status === 'in_use') buttons.push(['completed', 'Trả sân & lập hóa đơn']);
  }
  const canCancel = ['pending', 'confirmed'].includes(booking.status) && booking.paymentStatus !== 'paid' && !data.invoices?.some(item => item.bookingId === booking.id);
  const canEdit = !customer && canCancel;
  const dialog = modal(`Chi tiết đặt sân #${booking.id}`, `${bookingDetails(data, booking)}<p class="form-error" role="alert"></p><div class="modal-actions">${canCancel ? '<button class="button secondary" data-cancel>Hủy đặt sân</button>' : ''}${canEdit ? '<button class="button secondary" data-edit>Chỉnh sửa</button>' : ''}${!customer && booking.status === 'in_use' ? '<button class="button secondary" data-services>Thêm dịch vụ</button>' : ''}${!customer && ['confirmed', 'in_use', 'completed'].includes(booking.status) ? '<button class="button secondary" data-invoice>Xem / lập hóa đơn</button>' : ''}${buttons.map(([status, label]) => `<button class="button" data-transition="${status}">${label}</button>`).join('')}</div>`, { wide: true });
  $$('[data-transition]', dialog).forEach(button => { button.onclick = async () => {
    button.disabled = true;
    try { await request('booking.transition', { id: booking.id, status: button.dataset.transition }); await refresh(); dialog.close(); toast('Đã cập nhật trạng thái đặt sân.'); }
    catch (error) { formError(dialog, error); button.disabled = false; }
  }; });
  if ($('[data-cancel]', dialog)) $('[data-cancel]', dialog).onclick = () => confirmDialog('Hủy đặt sân?', 'Khung giờ sẽ được mở lại. Dịch vụ đã giữ chỗ được hoàn vào tồn kho. Khách hàng chỉ có thể hủy trước giờ chơi ít nhất 2 giờ.', async () => {
    await request('booking.transition', { id: booking.id, status: 'cancelled' }); await refresh(); dialog.close(); toast('Đã hủy đặt sân.');
  }, 'Hủy đặt sân');
  if ($('[data-edit]', dialog)) $('[data-edit]', dialog).onclick = () => { dialog.close(); openBookingForm(data, refresh, booking); };
  if ($('[data-services]', dialog)) $('[data-services]', dialog).onclick = () => { dialog.close(); openServices(data, booking, refresh); };
  if ($('[data-invoice]', dialog)) $('[data-invoice]', dialog).onclick = async () => {
    try { const invoice = await request('invoice.create', { bookingId: booking.id }); const fresh = await request('read'); await refresh(); dialog.close(); openInvoice(fresh, invoice, refresh); }
    catch (error) { formError(dialog, error); }
  };
  return dialog;
}
export function openServices(data, booking, refresh) {
  const dialog = modal(`Dịch vụ phát sinh · ${courtName(data, booking.courtId)}`, `<form id="services-form">${serviceInputs(data, booking.services)}<p class="hint section-gap">Nhập tổng số lượng cần dùng, bao gồm dịch vụ đã chọn trước đó.</p><p class="form-error section-gap" role="alert"></p><div class="modal-actions"><button class="button secondary" type="button" data-close>Quay lại</button><button class="button">Lưu dịch vụ</button></div></form>`);
  $('#services-form', dialog).onsubmit = async event => {
    event.preventDefault();
    try { await request('booking.services', { id: booking.id, services: getServiceValues(dialog) }); await refresh(); dialog.close(); toast('Đã cập nhật dịch vụ và tổng tiền.'); }
    catch (error) { formError(dialog, error); }
  };
}
export function openPayment(data, invoice, refresh, previous) {
  const dialog = modal('Xác nhận thanh toán mô phỏng', `<form id="payment-form"><p class="muted">Hóa đơn #${esc(invoice.id)} · ${esc(personName(data, invoice.customerId))}</p><div class="summary-line total"><span>Số tiền</span><strong>${money(invoice.total)}</strong></div><label class="payment-choice"><input type="radio" name="method" value="cash" checked><span><strong>Tiền mặt</strong><small>Ghi nhận đã thu tại quầy</small></span></label><label class="payment-choice"><input type="radio" name="method" value="bank"><span><strong>Chuyển khoản</strong><small>Chỉ ghi nhận mô phỏng, không chuyển tiền thật</small></span></label><p class="form-error" role="alert"></p><div class="modal-actions"><button class="button secondary" type="button" data-close>Quay lại</button><button class="button">Xác nhận đã thanh toán</button></div></form>`);
  $('#payment-form', dialog).onsubmit = async event => {
    event.preventDefault(); const form = event.currentTarget; const button = $('button:not([type="button"])', form); button.disabled = true;
    try { await request('payment.create', { invoiceId: invoice.id, method: new FormData(form).get('method') }); await refresh(); dialog.close(); previous?.close(); toast('Đã ghi nhận thanh toán mẫu.'); }
    catch (error) { formError(form, error); button.disabled = false; }
  };
}
export function openInvoice(data, invoice, refresh) {
  const booking = data.bookings.find(item => item.id === invoice.bookingId);
  const dialog = modal(`Hóa đơn #${invoice.id}`, `<article class="print-invoice"><div class="invoice-brand">${brand(data.settings)}<div><h3>HÓA ĐƠN</h3><p>#${esc(invoice.id)} · ${formatDate(invoice.date)}</p></div></div><p class="muted">${esc(data.settings.address)} · ${esc(data.settings.phone)}</p><hr><div class="detail-grid"><div><span>Khách hàng</span><strong>${esc(personName(data, invoice.customerId))}</strong></div><div><span>Nhân viên lập</span><strong>${esc(invoice.employee)}</strong></div><div><span>Mã đặt sân</span><strong>#${esc(invoice.bookingId)}</strong></div><div><span>Thanh toán</span>${badge(invoice.status)}</div></div><hr><div class="table-wrap"><table class="data-table"><thead><tr><th>Nội dung</th><th>Số lượng</th><th>Thành tiền</th></tr></thead><tbody><tr><td>${esc(courtName(data, booking?.courtId))}<small>${formatDate(booking?.date)} · ${esc(booking?.start)} – ${esc(booking?.end)}</small></td><td>${booking ? Number(booking.end.slice(0, 2)) - Number(booking.start.slice(0, 2)) : 1} giờ</td><td>${money(invoice.courtFee)}</td></tr>${(invoice.services || []).map(item => `<tr><td>${esc(data.services.find(value => value.id === item.serviceId)?.name || item.serviceId)}</td><td>${item.quantity}</td><td>${money(item.unitPrice * item.quantity)}</td></tr>`).join('')}</tbody></table></div><div class="invoice-totals"><div class="summary-line"><span>Tiền thuê sân</span><strong>${money(invoice.courtFee)}</strong></div><div class="summary-line"><span>Tiền dịch vụ</span><strong>${money(invoice.serviceFee)}</strong></div><div class="summary-line"><span>Giảm giá</span><strong>−${money(invoice.discount)}</strong></div><div class="summary-line total"><span>Tổng cộng</span><strong>${money(invoice.total)}</strong></div></div><p class="hint section-gap">Cảm ơn bạn đã chọn ${esc(data.settings.name)}. Hóa đơn mẫu phục vụ trải nghiệm Frontend.</p></article><div class="modal-actions"><button class="button secondary" data-print>${icon('print')} In hóa đơn</button>${invoice.status !== 'paid' ? '<button class="button" data-pay>Thanh toán</button>' : ''}</div>`, { wide: true });
  $('[data-print]', dialog).onclick = () => window.print();
  if ($('[data-pay]', dialog)) $('[data-pay]', dialog).onclick = () => openPayment(data, invoice, refresh, dialog);
  return dialog;
}
