import { request } from '../api.js?v=staff-20261201';
import { $, $$, esc, icon, heading, options, formatDate, localDate, shiftDate, personName, toast } from '../common.js?v=staff-20261201';
import { openBookingDetails, openBookingForm, hours } from './booking-actions.js';

export function renderCalendar(initialData) {
  let data = initialData; let date = localDate();
  let courtFilter = new URLSearchParams(location.search).get('court') || '';
  const refresh = async () => { data = await request('read'); draw(); };
  $('#page-content').innerHTML = `${heading('Lịch đặt sân', 'Chọn một ô trống để tạo lịch. Chọn một lịch đã đặt để xem chi tiết.', `<button class="button" id="new-calendar-booking">${icon('plus')} Tạo đặt sân</button>`)}<section class="panel"><div class="timeline-toolbar"><div class="date-navigation"><button class="button secondary" id="today">Hôm nay</button><button class="icon-button previous" id="previous-day" aria-label="Ngày trước">${icon('chevron')}</button><input type="date" id="calendar-date" value="${date}" aria-label="Ngày xem lịch"><button class="icon-button" id="next-day" aria-label="Ngày sau">${icon('chevron')}</button></div><select id="calendar-court" aria-label="Lọc sân" style="width:190px">${options(data.courts, courtFilter, 'Tất cả sân')}</select></div><div class="calendar-day-label" id="calendar-day-label"></div><p class="hint" style="margin:7px 0 20px">Giờ hoạt động 06:00 – 23:00 · Cuộn ngang để xem toàn bộ lịch.</p><div class="timeline-scroll"><div class="timeline" id="timeline"></div></div><div class="calendar-legend">${[['', 'Còn trống'], ['pending', 'Chờ xác nhận'], ['confirmed', 'Đã xác nhận'], ['in_use', 'Đang sử dụng'], ['completed', 'Đã hoàn thành'], ['maintenance', 'Không khả dụng']].map(([status, label]) => `<span><i class="legend-block ${status}"></i>${label}</span>`).join('')}</div></section>`;
  function draw() {
    $('#calendar-date').value = date;
    $('#calendar-day-label').textContent = `${new Intl.DateTimeFormat('vi-VN', { weekday: 'long' }).format(new Date(`${date}T12:00:00`))}, ${formatDate(date)}`;
    const courts = data.courts.filter(item => !courtFilter || item.id === courtFilter);
    $('#timeline').innerHTML = `<div class="timeline-hour" style="position:sticky;left:0;z-index:6">Sân cầu lông</div>${hours(6, 22).map(hour => `<div class="timeline-hour">${hour}${hour === '22:00' ? '–23:00' : ''}</div>`).join('')}${courts.map(court => `<div class="timeline-row"><div class="timeline-court"><strong>${esc(court.name)}</strong><small>${esc(court.type)}</small></div><div class="timeline-track">${hours(6, 22).map(hour => `<button class="timeline-cell" data-empty-court="${esc(court.id)}" data-hour="${hour}" ${court.status !== 'active' || hour < data.settings.open || hour >= data.settings.close || date < localDate() ? 'disabled' : ''} aria-label="Đặt ${esc(court.name)}, ${formatDate(date)}, ${hour}">+</button>`).join('')}${data.bookings.filter(item => item.courtId === court.id && item.date === date && item.status !== 'cancelled').map(item => {
      const start = Number(item.start.slice(0, 2)); const end = Number(item.end.slice(0, 2));
      return `<button class="timeline-event ${item.status}" style="left:calc(${(start - 6) / 17 * 100}% + 3px);width:calc(${(end - start) / 17 * 100}% - 6px)" data-booking="${item.id}" aria-label="${esc(personName(data, item.customerId))}, ${item.start} đến ${item.end}"><strong>${esc(personName(data, item.customerId))}</strong><small>${item.start} – ${item.end}</small></button>`;
    }).join('')}</div></div>`).join('')}`;
    $$('[data-empty-court]').forEach(button => { button.onclick = () => openBookingForm(data, refresh, { courtId: button.dataset.emptyCourt, date, start: button.dataset.hour, end: `${String(Number(button.dataset.hour.slice(0, 2)) + 1).padStart(2, '0')}:00` }); });
    $$('[data-booking]').forEach(button => { button.onclick = () => openBookingDetails(data, data.bookings.find(item => item.id === button.dataset.booking), refresh); });
  }
  $('#calendar-date').onchange = event => { if (event.target.value) { date = event.target.value; draw(); } };
  $('#previous-day').onclick = () => { date = shiftDate(date, -1); draw(); };
  $('#next-day').onclick = () => { date = shiftDate(date, 1); draw(); };
  $('#today').onclick = () => { date = localDate(); draw(); };
  $('#calendar-court').onchange = event => { courtFilter = event.target.value; draw(); };
  $('#new-calendar-booking').onclick = () => { if (date < localDate()) return toast('Vui lòng chọn hôm nay hoặc ngày trong tương lai.', 'error'); openBookingForm(data, refresh, { date }); };
  draw();
}
