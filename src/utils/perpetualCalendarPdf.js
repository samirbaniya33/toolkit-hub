import { jsPDF } from 'jspdf';
import { calendarMonths, calendarWeekdays, dateGrid, makeYearRows, monthStarts, yearCodes } from './perpetualCalendar';

export function calendarChartPdf(firstYear, span) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const lastYear = firstYear + span - 1;
  const left = 10;
  const width = 190;
  const weekdays = calendarWeekdays.map((weekday) => weekday.slice(0, 3));
  let y = 14;

  pdf.setProperties({ title: `Perpetual Calendar ${firstYear}-${lastYear}` });
  pdf.setTextColor(22, 37, 42);
  pdf.setFont('helvetica', 'bold').setFontSize(19);
  pdf.text(`${span}-Year Perpetual Calendar`, left, y);
  y += 7;
  pdf.setFontSize(11);
  pdf.text(`${firstYear} to ${lastYear} | Gregorian calendar`, left, y);
  y += 10;

  function section(title, note) {
    pdf.setFont('helvetica', 'bold').setFontSize(10);
    pdf.text(title, left, y);
    y += 4.6;
    pdf.setFont('helvetica', 'normal').setFontSize(8);
    pdf.text(note, left, y);
    y += 3.2;
  }

  function table(rows, rowHeight, headings = false, rowLabels = false) {
    const columnWidth = width / rows[0].length;
    const top = y;
    pdf.setDrawColor(175, 187, 190).setLineWidth(0.18);
    rows.forEach((row, rowIndex) => {
      const header = headings && rowIndex === 0;
      if (header) {
        pdf.setFillColor(226, 236, 234);
        pdf.rect(left, y, width, rowHeight, 'F');
      } else if (rowIndex % 2 === 0) {
        pdf.setFillColor(245, 248, 247);
        pdf.rect(left, y, width, rowHeight, 'F');
      }
      pdf.line(left, y, left + width, y);
      row.forEach((value, index) => {
        pdf.setFont('helvetica', header || (rowLabels && index === 0) ? 'bold' : 'normal').setFontSize(7.8);
        pdf.text(value, left + columnWidth * (index + 0.5), y + rowHeight * 0.66, { align: 'center' });
      });
      y += rowHeight;
    });
    for (let index = 0; index <= rows[0].length; index++) {
      const x = left + index * columnWidth;
      pdf.line(x, top, x, y);
    }
    pdf.line(left, y, left + width, y);
    y += 8;
  }

  section('1. Find the year code', 'Find your year in the grid. An asterisk (*) marks a leap year.');
  table(makeYearRows(firstYear, span).map((row) => row.map(({ year, code }) => `${year}  ${code}`)), 6.5);

  section('2. Find the first weekday of the month', 'Read across your month to the year code. Where two weekdays appear, use the second for leap years.');
  table([
    ['Month', ...yearCodes],
    ...monthStarts.map((starts, index) => [calendarMonths[index], ...starts]),
  ], 5.6, true, true);

  section('3. Look up the day of the week', 'In the column for the first weekday, find your date. The left-hand label gives its weekday.');
  table([
    ['Weekday', ...weekdays],
    ...dateGrid.map((dates, index) => [weekdays[index], ...dates.map((cell) => cell.join(' '))]),
  ], 6.5, true, true);

  pdf.setFont('helvetica', 'normal').setFontSize(8);
  pdf.text('Use only dates that exist in your chosen month. Gregorian rules are applied to the full range.', left, y);
  return pdf.output('blob');
}
