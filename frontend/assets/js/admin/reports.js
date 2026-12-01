import { request } from '../api.js?v=staff-20261201';
import { $, $$, esc, heading, icon, localDate, shiftDate, money, formatDate, options, personName, downloadCSV, toast, empty } from '../common.js?v=staff-20261201';
import { statCard, lineChart } from './dashboard.js';

export function renderReports(data) {
  const today = localDate(); let from = shiftDate(today, -29), to = today, group = 'day';
  let exportRows = [];
  $('#page-content').innerHTML = `${heading('Báo cáo & thống kê', 'Hiểu rõ hoạt động sân để đưa ra những quyết định tốt hơn.', `<button class="button" id="export-report">${icon('download')} Xuất báo cáo CSV</button>`)}<form id="report-filter" class="panel report-toolbar"><label>Từ ngày<input type="date" name="from" value="${from}" required></label><label>Đến ngày<input type="date" name="to" value="${to}" required></label><label>Thống kê theo<select name="group">${options([{ value: 'day', label: 'Ngày' }, { value: 'month', label: 'Tháng' }, { value: 'year', label: 'Năm' }], group)}</select></label><button class="button secondary">Áp dụng</button><p class="form-error" role="alert"></p></form><div id="report-content" class="section-gap"></div>`;
  function draw() {
    const within = date => date >= from && date <= to;
    const bookings = data.bookings.filter(item => within(item.date));
    const payments = data.payments.filter(item => within(localDate(new Date(item.time))));
    const invoices = payments.map(payment => data.invoices.find(invoice => invoice.id === payment.invoiceId)).filter(Boolean);
    const total = payments.reduce((sum, item) => sum + item.amount, 0);
    const serviceRevenue = invoices.reduce((sum, item) => sum + item.serviceFee, 0);
    const usedHours = bookings.filter(item => item.status !== 'cancelled').reduce((sum, item) => sum + Number(item.end.slice(0, 2)) - Number(item.start.slice(0, 2)), 0);
    const days = Math.round((new Date(`${to}T12:00`) - new Date(`${from}T12:00`)) / 86400000) + 1;
    const capacity = data.courts.filter(item => item.status === 'active').length * (Number(data.settings.close.slice(0, 2)) - Number(data.settings.open.slice(0, 2))) * days;
    const utilization = capacity ? Math.min(100, Math.round(usedHours / capacity * 100)) : 0;
    const cancellations = bookings.length ? Math.round(bookings.filter(item => item.status === 'cancelled').length / bookings.length * 100) : 0;
    const grouped = new Map();
    // Seed zero periods so the trend also represents days with no transactions.
    for (let index = 0; index < days; index++) {
      const date = shiftDate(from, index); const key = date.slice(0, group === 'day' ? 10 : group === 'month' ? 7 : 4);
      if (!grouped.has(key)) grouped.set(key, 0);
    }
    payments.forEach(payment => { const key = localDate(new Date(payment.time)).slice(0, group === 'day' ? 10 : group === 'month' ? 7 : 4); grouped.set(key, (grouped.get(key) || 0) + payment.amount); });
    const points = [...grouped].map(([key, value]) => ({ label: group === 'day' ? formatDate(key).slice(0, 5) : group === 'month' ? `${key.slice(5)}/${key.slice(0, 4)}` : key, value }));
    const byCourt = data.courts.map(court => ({ name: court.name, count: bookings.filter(item => item.courtId === court.id && item.status !== 'cancelled').length, amount: invoices.filter(invoice => data.bookings.find(item => item.id === invoice.bookingId)?.courtId === court.id).reduce((sum, item) => sum + Math.max(0, item.courtFee - item.discount), 0) }));
    const topCustomers = data.customers.map(customer => ({ name: customer.name, count: bookings.filter(item => item.customerId === customer.id).length, amount: invoices.filter(item => item.customerId === customer.id).reduce((sum, item) => sum + item.total, 0) })).filter(item => item.count).sort((a, b) => b.amount - a.amount).slice(0, 5);
    const topServices = data.services.map(service => ({ name: service.name, quantity: bookings.filter(item => item.status !== 'cancelled').flatMap(item => item.services).filter(item => item.serviceId === service.id).reduce((sum, item) => sum + item.quantity, 0) })).filter(item => item.quantity).sort((a, b) => b.quantity - a.quantity);
    const popularHours = Array.from({ length: 17 }, (_, index) => ({ name: `${String(index + 6).padStart(2, '0')}:00`, count: bookings.filter(item => item.status !== 'cancelled' && Number(item.start.slice(0, 2)) <= index + 6 && Number(item.end.slice(0, 2)) > index + 6).length })).filter(item => item.count).sort((a, b) => b.count - a.count).slice(0, 5);
    $('#report-content').innerHTML = `<div class="stat-grid">${statCard('Doanh thu đã thu', money(total), 'wallet', `${formatDate(from)} – ${formatDate(to)}`)}${statCard('Tổng lượt đặt sân', bookings.length, 'calendar', `${bookings.filter(item => item.status === 'cancelled').length} lượt đã hủy`)}${statCard('Tỷ lệ sử dụng sân', `${utilization}%`, 'court', `${usedHours} giờ đặt / ${capacity} giờ khả dụng`)}${statCard('Tỷ lệ hủy', `${cancellations}%`, 'chart', 'Trên tổng số đơn trong kỳ')}</div><div class="chart-grid"><section class="panel"><div class="panel-heading"><h2>Doanh thu theo ${group === 'day' ? 'ngày' : group === 'month' ? 'tháng' : 'năm'}</h2><span>Đơn vị: VNĐ</span></div>${lineChart(points)}</section><section class="panel"><div class="panel-heading"><h2>Cơ cấu doanh thu</h2></div><div class="summary-line"><span>Tiền sân sau giảm giá</span><strong>${money(total - serviceRevenue)}</strong></div><div class="summary-line"><span>Dịch vụ</span><strong>${money(serviceRevenue)}</strong></div><div class="summary-line total"><span>Tổng đã thu</span><strong>${money(total)}</strong></div><p class="hint section-gap">Doanh thu được tính theo ngày thanh toán. Lượt đặt và tỷ lệ sử dụng được tính theo ngày chơi; công suất dựa trên số sân và giờ mở cửa hiện tại.</p></section></div><div class="two-col section-gap"><section class="panel"><div class="panel-heading"><h2>Doanh thu theo sân</h2></div><div class="horizontal-bars">${byCourt.map(item => `<div class="bar-row"><strong>${esc(item.name)}</strong><div class="bar-track"><div class="bar-fill" style="width:${total ? item.amount / total * 100 : 0}%"></div></div><span>${money(item.amount)}</span></div>`).join('')}</div></section><section class="panel"><div class="panel-heading"><h2>Khách hàng nổi bật</h2></div><div class="rank-list">${topCustomers.length ? topCustomers.map(item => `<div class="rank-item"><div><strong>${esc(item.name)}</strong><small>${item.count} lượt đặt trong kỳ</small></div><strong>${money(item.amount)}</strong></div>`).join('') : empty('Chưa có khách hàng trong kỳ.')}</div></section><section class="panel"><div class="panel-heading"><h2>Dịch vụ được chọn nhiều nhất</h2></div><div class="rank-list">${topServices.length ? topServices.map(item => `<div class="rank-item"><strong>${esc(item.name)}</strong><span>${item.quantity} sản phẩm</span></div>`).join('') : empty('Chưa có dịch vụ trong kỳ.')}</div></section><section class="panel"><div class="panel-heading"><h2>Khung giờ được yêu thích</h2></div><div class="rank-list">${popularHours.length ? popularHours.map(item => `<div class="rank-item"><strong>${item.name}</strong><span>${item.count} lượt</span></div>`).join('') : empty('Chưa có lượt đặt trong kỳ.')}</div></section></div>`;
    exportRows = [['Khoảng thời gian', `${formatDate(from)} - ${formatDate(to)}`, ''], ['Doanh thu đã thu', total, 'VNĐ'], ['Doanh thu dịch vụ', serviceRevenue, 'VNĐ'], ['Lượt đặt sân', bookings.length, 'lượt'], ['Tỷ lệ sử dụng', utilization, '%'], ['Tỷ lệ hủy', cancellations, '%'], ...byCourt.map(item => [`Doanh thu ${item.name}`, item.amount, 'VNĐ']), ...points.map(item => [`Doanh thu ${item.label}`, item.value, 'VNĐ']), ...topCustomers.map(item => [`Khách hàng ${item.name}`, item.amount, 'VNĐ']), ...topServices.map(item => [`Dịch vụ ${item.name}`, item.quantity, 'sản phẩm']), ...popularHours.map(item => [`Khung giờ ${item.name}`, item.count, 'lượt'])];
  }
  $('#report-filter').onsubmit = event => {
    event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
    if (values.from > values.to) { $('.form-error', form).textContent = 'Ngày bắt đầu phải trước ngày kết thúc.'; return; }
    if ((new Date(values.to) - new Date(values.from)) / 86400000 > 1096) { $('.form-error', form).textContent = 'Chọn khoảng thời gian tối đa 3 năm.'; return; }
    $('.form-error', form).textContent = ''; from = values.from; to = values.to; group = values.group; draw();
  };
  $('#export-report').onclick = () => { downloadCSV(`smash-bao-cao-${from}-${to}.csv`, ['Chỉ tiêu', 'Giá trị', 'Đơn vị'], exportRows); toast('Đã xuất báo cáo CSV.'); };
  draw();
}
