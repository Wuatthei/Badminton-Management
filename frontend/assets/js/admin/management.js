import { request } from '../api.js?v=staff-20261201';
import { BOOKING_STATUS, STATUS_LABELS, CONFIG } from '../config.js';
import { $, $$, esc, icon, modal, options, money, formatDate, formatTime, badge, personName, courtName, localDate, formError, toast, confirmDialog, heading, empty, imageSource, readImage, avatar } from '../common.js?v=staff-20261201';
import { openBookingForm, openBookingDetails, openInvoice } from './booking-actions.js';

const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const col = (key, label, render) => ({ key, label, render });
const states = ['active', 'inactive'];
const statusField = (values = states) => field('status', 'Trạng thái', 'select', { options: values.map(value => ({ value, label: STATUS_LABELS[value] })) });
const priceColumn = col('price', 'Đơn giá', row => `<span class="amount">${money(row.price)}</span>`);
const registry = {
  courts: {
    entity: 'courts', title: 'Sân cầu lông', description: 'Không gian tốt, trải nghiệm tốt. Quản lý hệ thống sân của bạn.', singular: 'sân', prefix: 'SAN', removable: true,
    columns: [col('id', 'Mã sân'), col('name', 'Tên sân', row => `<div class="table-person"><img class="table-thumb" src="${imageSource(row.image)}" alt="${esc(row.name)}"><span class="table-primary">${esc(row.name)}</span></div>`), col('type', 'Loại sân'), priceColumn, col('description', 'Mô tả', row => `<span title="${esc(row.description)}">${esc(row.description.slice(0, 40))}…</span>`), col('status', 'Trạng thái', row => badge(row.status))],
    fields: [field('name', 'Tên sân'), field('type', 'Loại sân', 'select', { options: ['Tiêu chuẩn', 'Cao cấp'] }), field('price', 'Giá cơ bản / giờ (VNĐ)', 'number', { min: 0 }), statusField(['active', 'inactive', 'maintenance']), field('description', 'Mô tả', 'textarea'), field('image', 'Hình ảnh', 'image')],
    defaults: { type: 'Tiêu chuẩn', price: 80000, status: 'active', image: 'court-1.svg', description: '' },
  },
  'time-slots': {
    entity: 'timeSlots', title: 'Khung giờ & giá thuê', description: 'Thiết lập giá theo sân, giờ cao điểm và ngày trong tuần.', singular: 'khung giờ',
    columns: [col('id', 'Mã khung giờ'), col('courtId', 'Sân áp dụng', (row, data) => row.courtId === 'all' ? 'Tất cả sân' : esc(courtName(data, row.courtId))), col('start', 'Bắt đầu'), col('end', 'Kết thúc'), col('dayType', 'Loại ngày', row => STATUS_LABELS[row.dayType]), priceColumn, col('status', 'Trạng thái', row => badge(row.status))],
    fields: [field('courtId', 'Sân áp dụng', 'court'), field('start', 'Giờ bắt đầu', 'hour'), field('end', 'Giờ kết thúc', 'hour'), field('dayType', 'Loại ngày', 'select', { options: ['weekday', 'weekend', 'all'].map(value => ({ value, label: STATUS_LABELS[value] })) }), field('price', 'Giá / giờ (VNĐ)', 'number', { min: 0 }), statusField()],
    defaults: { courtId: 'all', start: '06:00', end: '07:00', dayType: 'weekday', price: 80000, status: 'active' },
  },
  customers: {
    entity: 'customers', title: 'Khách hàng', description: 'Kết nối cộng đồng yêu cầu lông và chăm sóc từng trải nghiệm.', singular: 'khách hàng', toggle: true,
    columns: [col('id', 'Mã khách hàng'), col('name', 'Họ và tên', row => `<div class="table-person">${avatar(row)}<span class="table-primary">${esc(row.name)}</span></div>`), col('phone', 'Số điện thoại'), col('email', 'Email'), col('joined', 'Ngày đăng ký', row => formatDate(row.joined)), col('bookingCount', 'Lượt đặt'), col('spending', 'Tổng chi tiêu', row => money(row.spending)), col('status', 'Tài khoản', row => badge(row.status))],
    fields: [field('name', 'Họ và tên'), field('phone', 'Số điện thoại', 'tel'), field('email', 'Email', 'email'), field('joined', 'Ngày đăng ký', 'date'), statusField()], defaults: { joined: localDate(), status: 'active' },
  },
  employees: {
    entity: 'employees', title: 'Nhân viên', description: 'Đội ngũ tận tâm tạo nên những buổi chơi trọn vẹn.', singular: 'nhân viên', toggle: true,
    columns: [col('id', 'Mã nhân viên'), col('name', 'Họ và tên'), col('phone', 'Số điện thoại'), col('email', 'Email'), col('position', 'Chức vụ'), col('joined', 'Ngày vào làm', row => formatDate(row.joined)), col('status', 'Trạng thái', row => badge(row.status))],
    fields: [field('name', 'Họ và tên'), field('phone', 'Số điện thoại', 'tel'), field('email', 'Email', 'email'), field('position', 'Chức vụ', 'select', { options: ['Lễ tân', 'Vận hành sân', 'Quản lý ca'] }), field('joined', 'Ngày vào làm', 'date'), statusField()], defaults: { position: 'Lễ tân', joined: localDate(), status: 'active' },
  },
  services: {
    entity: 'services', title: 'Dịch vụ & tiện ích', description: 'Từ cây vợt đến chai nước, sẵn sàng cho mọi nhu cầu trên sân.', singular: 'dịch vụ', removable: true,
    columns: [col('id', 'Mã dịch vụ'), col('name', 'Dịch vụ', row => `<div class="table-person"><img class="table-thumb" src="${imageSource(row.image)}" alt="${esc(row.name)}"><strong>${esc(row.name)}</strong></div>`), col('type', 'Loại dịch vụ'), priceColumn, col('stock', 'Số lượng còn'), col('status', 'Trạng thái', row => badge(row.status))],
    fields: [field('name', 'Tên dịch vụ'), field('type', 'Loại dịch vụ', 'select', { options: ['Cho thuê', 'Dụng cụ', 'Đồ uống', 'Tiện ích'] }), field('price', 'Đơn giá (VNĐ)', 'number', { min: 0 }), field('stock', 'Số lượng còn', 'number', { min: 0, step: 1 }), statusField(), field('image', 'Hình ảnh', 'image')], defaults: { type: 'Tiện ích', price: 10000, stock: 50, status: 'active', image: 'water.svg' },
  },
  promotions: {
    entity: 'promotions', title: 'Khuyến mãi', description: 'Thêm động lực ra sân với những ưu đãi dành cho thành viên.', singular: 'khuyến mãi', toggle: true,
    columns: [col('code', 'Mã khuyến mãi'), col('name', 'Tên chương trình'), col('type', 'Loại giảm', row => STATUS_LABELS[row.type]), col('value', 'Giá trị', row => row.type === 'percent' ? `${row.value}%` : money(row.value)), col('startDate', 'Từ ngày', row => formatDate(row.startDate)), col('endDate', 'Đến ngày', row => formatDate(row.endDate)), col('status', 'Trạng thái', row => badge(row.status))],
    fields: [field('code', 'Mã khuyến mãi'), field('name', 'Tên chương trình'), field('type', 'Loại giảm giá', 'select', { options: [{ value: 'percent', label: 'Phần trăm tiền sân' }, { value: 'fixed', label: 'Số tiền cố định' }] }), field('value', 'Giá trị giảm', 'number', { min: 0 }), field('startDate', 'Ngày bắt đầu', 'date'), field('endDate', 'Ngày kết thúc', 'date'), statusField()], defaults: { type: 'percent', value: 10, startDate: localDate(), endDate: localDate(), status: 'active' },
  },
  bookings: {
    entity: 'bookings', title: 'Quản lý đặt sân', description: 'Mọi cuộc hẹn trên sân, trong một không gian quản lý.', singular: 'đặt sân', booking: true,
    columns: [col('id', 'Mã đặt sân', row => `<strong class="table-id">#${esc(row.id)}</strong>`), col('customerName', 'Khách hàng', row => `<span class="table-primary">${esc(row.customerName)}</span><small>${esc(row.phone)}</small>`), col('courtName', 'Sân'), col('createdAt', 'Ngày đặt', row => formatDate(row.createdAt)), col('date', 'Ngày sử dụng', row => formatDate(row.date)), col('start', 'Khung giờ', row => `${esc(row.start)} – ${esc(row.end)}`), col('total', 'Tổng tiền', row => money(row.total)), col('status', 'Trạng thái', row => badge(row.status)), col('paymentStatus', 'Thanh toán', row => badge(row.paymentStatus))],
  },
  invoices: {
    entity: 'invoices', title: 'Hóa đơn', description: 'Theo dõi chi phí, in hóa đơn và ghi nhận thanh toán tại quầy.', singular: 'hóa đơn', readOnly: true,
    columns: [col('id', 'Mã hóa đơn'), col('bookingId', 'Mã đặt sân'), col('customerName', 'Khách hàng'), col('courtFee', 'Tiền sân', row => money(row.courtFee)), col('serviceFee', 'Dịch vụ', row => money(row.serviceFee)), col('discount', 'Giảm giá', row => money(row.discount)), col('total', 'Tổng cộng', row => money(row.total)), col('date', 'Ngày lập', row => formatDate(row.date)), col('employee', 'Nhân viên lập'), col('status', 'Trạng thái', row => badge(row.status))],
  },
  payments: {
    entity: 'payments', title: 'Thanh toán', description: 'Đối soát các giao dịch tiền mặt và chuyển khoản mô phỏng.', singular: 'giao dịch', readOnly: true,
    columns: [col('id', 'Mã giao dịch'), col('invoiceId', 'Hóa đơn'), col('customerName', 'Khách hàng'), col('amount', 'Số tiền', row => money(row.amount)), col('method', 'Phương thức', row => STATUS_LABELS[row.method]), col('time', 'Thời gian', row => `${formatTime(row.time)} · ${formatDate(row.time)}`), col('status', 'Trạng thái', row => badge(row.status))],
  },
};
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();

export async function renderManagement(initialData, page) {
  const schema = registry[page]; let data = initialData;
  const params = new URLSearchParams(location.search);
  const state = { query: params.get('q') || '', status: params.get('status') || '', courtId: '', date: '', sort: page === 'bookings' ? 'date' : 'id', direction: -1, page: 1 };
  const refresh = async () => { data = await request('read'); renderRows(); };
  $('#page-content').innerHTML = `${heading(schema.title, schema.description, !schema.readOnly ? `<button class="button" id="add-record">${icon('plus')} ${schema.booking ? 'Tạo đặt sân' : `Thêm ${schema.singular}`}</button>` : page === 'invoices' ? '<button class="button" id="create-invoice">Lập hóa đơn từ đặt sân</button>' : '')}<section class="panel table-panel"><div class="table-toolbar"><div class="search-input">${icon('search')}<input id="table-search" type="search" placeholder="Tìm kiếm ${schema.singular}..." value="${esc(state.query)}" aria-label="Tìm kiếm ${schema.singular}"></div><div class="table-filters">${schema.booking ? `<input type="date" id="filter-date" aria-label="Lọc ngày sử dụng"><select id="filter-court" aria-label="Lọc theo sân">${options(data.courts, '', 'Tất cả sân')}</select>` : ''}<select id="filter-status" aria-label="Lọc theo trạng thái">${options((schema.booking ? Object.keys(BOOKING_STATUS) : page === 'invoices' ? ['issued', 'paid'] : page === 'payments' ? ['success'] : page === 'courts' ? ['active', 'inactive', 'maintenance'] : states).map(value => ({ value, label: STATUS_LABELS[value] })), state.status, 'Tất cả trạng thái')}</select><button class="icon-button" id="clear-filter" aria-label="Xóa bộ lọc" title="Xóa bộ lọc">${icon('close')}</button></div></div><div class="table-wrap"><table class="data-table"><thead><tr>${schema.columns.map(column => `<th><button type="button" data-sort="${column.key}" title="Sắp xếp theo ${column.label}">${column.label}<span aria-hidden="true">↕</span></button></th>`).join('')}<th>Thao tác</th></tr></thead><tbody id="data-rows"></tbody></table></div><div id="table-empty"></div><div class="table-pagination"><span id="result-count"></span><div class="pagination-buttons" id="pagination"></div></div></section>${page === 'time-slots' ? '<p class="hint section-gap">Quy tắc cho một sân được ưu tiên hơn quy tắc tất cả sân. Quy tắc chung cộng thêm phần chênh lệch giá cơ bản của sân so với 80.000 ₫. Một đơn có thể đi qua nhiều mức giá theo giờ.</p>' : ''}${page === 'payments' ? '<p class="hint section-gap">Thanh toán chỉ được tạo từ hóa đơn và không thực hiện giao dịch ngân hàng thật.</p>' : ''}${page === 'employees' ? '<p class="hint section-gap">Hồ sơ nhân viên và tài khoản đăng nhập là hai đối tượng riêng. Bản mẫu có tài khoản staff@example.com liên kết với NV001.</p>' : ''}`;
  function enrichedRows() {
    return data[schema.entity].map(item => ({ ...item, customerName: personName(data, item.customerId), courtName: courtName(data, item.courtId), phone: item.phone || data.customers.find(customer => customer.id === item.customerId)?.phone || '', ...(page === 'customers' ? { bookingCount: data.bookings.filter(booking => booking.customerId === item.id).length, spending: data.invoices.filter(invoice => invoice.customerId === item.id && invoice.status === 'paid').reduce((sum, invoice) => sum + invoice.total, 0) } : {}) }));
  }
  function renderRows() {
    let rows = enrichedRows().filter(row => (!state.query || normalize(schema.columns.map(column => row[column.key]).join(' ')).includes(normalize(state.query))) && (!state.status || row.status === state.status) && (!state.courtId || row.courtId === state.courtId) && (!state.date || row.date === state.date));
    rows.sort((a, b) => (typeof a[state.sort] === 'number' ? a[state.sort] - b[state.sort] : String(a[state.sort] ?? '').localeCompare(String(b[state.sort] ?? ''), 'vi')) * state.direction);
    const count = rows.length; const pages = Math.max(1, Math.ceil(count / CONFIG.PAGE_SIZE)); state.page = Math.min(state.page, pages);
    const shown = rows.slice((state.page - 1) * CONFIG.PAGE_SIZE, state.page * CONFIG.PAGE_SIZE);
    $('#data-rows').innerHTML = shown.map(row => `<tr>${schema.columns.map(column => `<td>${column.render ? column.render(row, data) : esc(row[column.key])}</td>`).join('')}<td><div class="row-actions"><button class="icon-button" data-view="${esc(row.id)}" aria-label="Xem chi tiết ${esc(row.id)}" title="Xem chi tiết">${icon('eye')}</button>${!schema.readOnly ? `${!schema.booking || ['pending', 'confirmed'].includes(row.status) ? `<button class="icon-button" data-edit="${esc(row.id)}" aria-label="Chỉnh sửa ${esc(row.id)}" title="Chỉnh sửa">${icon('edit')}</button>` : ''}${schema.removable ? `<button class="icon-button danger" data-delete="${esc(row.id)}" aria-label="Xóa ${esc(row.id)}" title="Xóa">${icon('trash')}</button>` : ''}${schema.toggle ? `<button class="icon-button" data-toggle="${esc(row.id)}" aria-label="${row.status === 'active' ? 'Ngừng hoạt động' : 'Kích hoạt'} ${esc(row.id)}" title="${row.status === 'active' ? 'Ngừng hoạt động' : 'Kích hoạt'}">${icon(row.status === 'active' ? 'shield' : 'check')}</button>` : ''}` : ''}</div></td></tr>`).join('');
    $('#table-empty').innerHTML = count ? '' : empty('Thử đổi từ khóa hoặc xóa bộ lọc để xem thêm kết quả.');
    $('#result-count').textContent = count ? `Hiển thị ${(state.page - 1) * CONFIG.PAGE_SIZE + 1}–${Math.min(state.page * CONFIG.PAGE_SIZE, count)} trong ${count} ${schema.singular}` : '0 kết quả';
    const visiblePages = [...new Set([1, Math.max(1, state.page - 1), state.page, Math.min(pages, state.page + 1), pages])];
    $('#pagination').innerHTML = `<button class="page-button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Trang trước">‹</button>${visiblePages.map(number => `<button class="page-button ${number === state.page ? 'active' : ''}" data-page="${number}" ${number === state.page ? 'aria-current="page"' : ''}>${number}</button>`).join('')}<button class="page-button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="Trang sau">›</button>`;
    $$('[data-page]', $('#pagination')).forEach(button => { button.onclick = () => { state.page = Number(button.dataset.page); renderRows(); }; });
    $$('[data-view]').forEach(button => { button.onclick = () => showDetails(data[schema.entity].find(row => row.id === button.dataset.view)); });
    $$('[data-edit]').forEach(button => { button.onclick = () => openForm(data[schema.entity].find(row => row.id === button.dataset.edit)); });
    $$('[data-delete]').forEach(button => { button.onclick = () => confirmDialog(`Xóa ${schema.singular}?`, 'Thao tác sẽ xóa bản ghi khỏi dữ liệu mẫu. Bản ghi đã phát sinh giao dịch được giữ lại để bảo toàn lịch sử.', async () => { await request('remove', { entity: schema.entity, id: button.dataset.delete }); await refresh(); toast('Đã xóa dữ liệu mẫu.'); }, 'Xóa dữ liệu'); });
    $$('[data-toggle]').forEach(button => { button.onclick = () => {
      const record = data[schema.entity].find(row => row.id === button.dataset.toggle);
      confirmDialog(record.status === 'active' ? 'Ngừng hoạt động?' : 'Kích hoạt lại?', 'Trạng thái được lưu trên trình duyệt và áp dụng cho các giao diện liên quan.', async () => { await request('save', { entity: schema.entity, record: { ...record, status: record.status === 'active' ? 'inactive' : 'active' } }); await refresh(); toast('Đã cập nhật trạng thái.'); });
    }; });
    $$('[data-sort]').forEach(button => { button.parentElement.setAttribute('aria-sort', state.sort === button.dataset.sort ? state.direction === 1 ? 'ascending' : 'descending' : 'none'); });
  }
  function showDetails(record) {
    if (schema.booking) return openBookingDetails(data, record, refresh);
    if (page === 'invoices') return openInvoice(data, record, refresh);
    const row = enrichedRows().find(item => item.id === record.id);
    modal(`Chi tiết ${schema.singular} · ${record.id}`, `<div class="detail-grid">${record.image ? `<img class="span-2" src="${imageSource(record.image)}" alt="${esc(record.name)}" style="max-height:220px;width:100%;object-fit:cover;border-radius:10px">` : ''}${schema.columns.map(column => `<div><span>${column.label}</span><strong>${column.key === 'name' || column.key === 'description' ? esc(row[column.key]) : column.render ? column.render(row, data) : esc(row[column.key])}</strong></div>`).join('')}</div>`);
  }
  function openForm(existing) {
    if (schema.booking) return openBookingForm(data, refresh, existing);
    const record = { ...schema.defaults, ...existing }; let image = record.image;
    const dialog = modal(`${existing ? 'Chỉnh sửa' : 'Thêm'} ${schema.singular}`, `<form id="record-form" class="form-grid">${schema.fields.map(item => renderField(item, record, data)).join('')}<p class="form-error span-2" role="alert"></p><div class="modal-actions"><button class="button secondary" type="button" data-close>Hủy</button><button class="button" type="submit">${icon('check')} Lưu thông tin</button></div></form>`);
    const form = $('#record-form', dialog);
    const imageInput = $('[type=file]', form);
    if (imageInput) imageInput.onchange = async event => { if (!event.target.files[0]) return; try { image = await readImage(event.target.files[0]); } catch (error) { formError(form, error); } };
    form.onsubmit = async event => {
      event.preventDefault(); const button = $('[type=submit]', form); button.disabled = true;
      const values = Object.fromEntries(new FormData(form));
      schema.fields.filter(item => item.type === 'number').forEach(item => values[item.key] = Number(values[item.key]));
      if (imageInput) values.image = image;
      try { await request('save', { entity: schema.entity, record: { ...record, ...values } }); await refresh(); dialog.close(); toast('Đã lưu thông tin.'); }
      catch (error) { formError(form, error); button.disabled = false; }
    };
  }
  $('#table-search').oninput = event => { state.query = event.target.value; state.page = 1; renderRows(); };
  $('#filter-status').onchange = event => { state.status = event.target.value; state.page = 1; renderRows(); };
  if (schema.booking) {
    $('#filter-court').onchange = event => { state.courtId = event.target.value; state.page = 1; renderRows(); };
    $('#filter-date').onchange = event => { state.date = event.target.value; state.page = 1; renderRows(); };
  }
  $('#clear-filter').onclick = () => { state.query = ''; state.status = ''; state.date = ''; state.courtId = ''; state.page = 1; $('#table-search').value = ''; $$('.table-filters select,.table-filters input').forEach(input => input.value = ''); renderRows(); };
  $$('[data-sort]').forEach(button => { button.onclick = () => { state.direction = state.sort === button.dataset.sort ? -state.direction : 1; state.sort = button.dataset.sort; renderRows(); }; });
  if ($('#add-record')) $('#add-record').onclick = () => openForm();
  if ($('#create-invoice')) $('#create-invoice').onclick = () => {
    const eligible = data.bookings.filter(booking => ['confirmed', 'in_use', 'completed'].includes(booking.status) && !data.invoices.some(invoice => invoice.bookingId === booking.id));
    const dialog = modal('Lập hóa đơn từ đặt sân', `<form id="invoice-form" class="stack-form"><label>Chọn đơn đặt sân<select name="bookingId" required>${options(eligible.map(booking => ({ value: booking.id, label: `#${booking.id} · ${personName(data, booking.customerId)} · ${courtName(data, booking.courtId)} · ${formatDate(booking.date)}` })), '', 'Chọn đơn đặt sân')}</select></label><p class="hint">Sau khi lập hóa đơn, đơn đặt sân sẽ được khóa chỉnh sửa giá và dịch vụ.</p><p class="form-error" role="alert"></p><button class="button" ${eligible.length ? '' : 'disabled'}>Lập hóa đơn</button></form>`);
    $('#invoice-form', dialog).onsubmit = async event => { event.preventDefault(); try { const invoice = await request('invoice.create', Object.fromEntries(new FormData(event.currentTarget))); await refresh(); dialog.close(); openInvoice(data, invoice, refresh); } catch (error) { formError(dialog, error); } };
  };
  renderRows();
}
function renderField(item, record, data) {
  const value = record[item.key] ?? '';
  const label = `<span>${item.label}</span>`;
  if (item.type === 'image') return `<label class="span-2">${label}<input type="file" accept="image/png,image/jpeg,image/webp"><small class="hint">Không bắt buộc · PNG, JPG, WebP nhỏ hơn 600 KB</small></label>`;
  if (item.type === 'textarea') return `<label class="span-2">${label}<textarea name="${item.key}" maxlength="600" rows="3" required>${esc(value)}</textarea></label>`;
  if (['select', 'court', 'hour'].includes(item.type)) {
    const list = item.type === 'court' ? [{ id: 'all', name: 'Tất cả sân' }, ...data.courts] : item.type === 'hour' ? Array.from({ length: 18 }, (_, index) => `${String(index + 6).padStart(2, '0')}:00`) : item.options;
    return `<label>${label}<select name="${item.key}" required>${options(list, value)}</select></label>`;
  }
  return `<label>${label}<input name="${item.key}" type="${item.type}" value="${esc(value)}" ${item.type === 'number' ? `min="${item.min || 0}" step="${item.step || 1}" max="999999999"` : item.type === 'tel' ? 'pattern="0[0-9]{9}" title="10 chữ số, bắt đầu bằng 0"' : 'maxlength="120"'} required></label>`;
}
