import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { rubikBase64 } from './hebrewFont';

const COLORS = {
  primary: [124, 58, 237],
  primaryLight: [167, 139, 250],
  dark: [30, 27, 46],
  gray: [107, 114, 128],
  lightBg: [248, 247, 255],
  white: [255, 255, 255],
  green: [16, 120, 70],
  border: [229, 231, 235],
};

function setupDoc() {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.addFileToVFS('Rubik-Regular.ttf', rubikBase64);
  doc.addFont('Rubik-Regular.ttf', 'Rubik', 'normal');
  doc.setFont('Rubik');
  return doc;
}

// Reverse Hebrew text for jsPDF RTL rendering
// Handles mixed Hebrew+numbers by reversing word order and Hebrew chars within words
function heb(text) {
  if (!text) return '';
  const str = String(text);
  // Split into words, reverse each Hebrew word's characters, then reverse word order
  const words = str.split(' ');
  const reversed = words.map(word => {
    // Check if word contains Hebrew characters
    if (/[\u0590-\u05FF]/.test(word)) {
      return word.split('').reverse().join('');
    }
    return word; // Keep numbers/latin as-is
  });
  return reversed.reverse().join(' ');
}

function drawHeader(doc, title, subtitle) {
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setFillColor(...COLORS.primaryLight);
  doc.rect(0, 40, 210, 1.5, 'F');

  // Logo text
  doc.setFont('Rubik', 'normal');
  doc.setTextColor(...COLORS.white);
  doc.setFontSize(18);
  doc.text('R - Clinic', 195, 14, { align: 'right' });

  // Title
  doc.setFontSize(13);
  doc.text(heb(title), 195, 26, { align: 'right' });

  if (subtitle) {
    doc.setFontSize(9);
    doc.setTextColor(200, 200, 255);
    doc.text(heb(subtitle), 195, 34, { align: 'right' });
  }

  return 50;
}

function drawFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.primaryLight);
    doc.setLineWidth(0.3);
    doc.line(15, 284, 195, 284);
    doc.setFont('Rubik', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.gray);
    const now = new Date().toLocaleDateString('he-IL');
    doc.text(`R-Clinic | ${now}`, 105, 289, { align: 'center' });
    doc.text(`${i} / ${pageCount}`, 15, 289);
  }
}

function drawTotalBox(doc, y, label, amount) {
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(15, y, 180, 14, 3, 3, 'F');
  doc.setDrawColor(...COLORS.primaryLight);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, 180, 14, 3, 3, 'S');
  doc.setFont('Rubik', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.dark);
  doc.text(`${amount} ${heb(label)}`, 195, y + 9.5, { align: 'right' });
  return y + 22;
}

const autoTableDefaults = {
  styles: { font: 'Rubik', fontSize: 9, cellPadding: 4, halign: 'center', valign: 'middle' },
  headStyles: { fillColor: COLORS.dark, textColor: COLORS.primaryLight, fontSize: 9, font: 'Rubik' },
  alternateRowStyles: { fillColor: COLORS.lightBg },
  margin: { right: 15, left: 15 },
};

export function exportMonthlyPDF(year, monthlyData, months) {
  const doc = setupDoc();
  let y = drawHeader(doc, `דוח הכנסות שנתי ${year}`, `סיכום חודשי לשנת ${year}`);
  y = drawTotalBox(doc, y, 'סה"כ שנתי ₪', monthlyData.yearTotal?.toLocaleString() || '0');

  const tableBody = monthlyData.monthly?.map((m, i) => [
    `₪${m.total.toLocaleString()}`,
    m.count || 0,
    heb(months[i]),
  ]) || [];

  doc.autoTable({
    ...autoTableDefaults,
    startY: y,
    head: [[heb('סכום'), heb('תשלומים'), heb('חודש')]],
    body: tableBody,
    columnStyles: { 0: { halign: 'center' }, 2: { halign: 'right' } },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 0) {
        const val = monthlyData.monthly?.[data.row.index]?.total || 0;
        if (val > 0) data.cell.styles.textColor = COLORS.green;
      }
    },
  });

  drawFooter(doc);
  doc.save(`R-Clinic_דוח_שנתי_${year}.pdf`);
}

export function exportSingleMonthPDF(year, monthIndex, monthName, incomeData) {
  const doc = setupDoc();
  let y = drawHeader(doc, `דוח הכנסות - ${monthName} ${year}`, `פירוט תשלומים לחודש ${monthName}`);
  y = drawTotalBox(doc, y, 'סה"כ ₪', incomeData.total?.toLocaleString() || '0');

  const tableBody = incomeData.payments?.map(p => [
    `₪${p.amount.toLocaleString()}`,
    heb(p.description || '—'),
    heb(p.plan?.name || '—'),
    heb(p.client?.name || '—'),
    new Date(p.date).toLocaleDateString('he-IL'),
  ]) || [];

  doc.autoTable({
    ...autoTableDefaults,
    startY: y,
    head: [[heb('סכום'), heb('תיאור'), heb('תכנית'), heb('לקוחה'), heb('תאריך')]],
    body: tableBody,
    columnStyles: { 0: { textColor: COLORS.green }, 4: { halign: 'right' } },
  });

  drawFooter(doc);
  doc.save(`R-Clinic_דוח_${monthName}_${year}.pdf`);
}

export function exportRangePDF(from, to, incomeData) {
  const doc = setupDoc();
  const fromStr = new Date(from).toLocaleDateString('he-IL');
  const toStr = new Date(to).toLocaleDateString('he-IL');
  let y = drawHeader(doc, 'דוח הכנסות לפי תאריכים', `${fromStr} - ${toStr}`);
  y = drawTotalBox(doc, y, 'סה"כ ₪', incomeData.total?.toLocaleString() || '0');

  const tableBody = incomeData.payments?.map(p => [
    `₪${p.amount.toLocaleString()}`,
    heb(p.description || '—'),
    heb(p.plan?.name || '—'),
    heb(p.client?.name || '—'),
    new Date(p.date).toLocaleDateString('he-IL'),
  ]) || [];

  doc.autoTable({
    ...autoTableDefaults,
    startY: y,
    head: [[heb('סכום'), heb('תיאור'), heb('תכנית'), heb('לקוחה'), heb('תאריך')]],
    body: tableBody,
    columnStyles: { 0: { textColor: COLORS.green }, 4: { halign: 'right' } },
  });

  drawFooter(doc);
  doc.save(`R-Clinic_דוח_${fromStr}_עד_${toStr}.pdf`);
}

export function exportClientTreatmentsPDF(client) {
  const doc = setupDoc();
  let y = drawHeader(doc, 'דוח היסטוריית טיפולים', client.name);

  // Client info box
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(15, y, 180, 22, 3, 3, 'F');
  doc.setDrawColor(...COLORS.primaryLight);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, 180, 22, 3, 3, 'S');

  doc.setFont('Rubik', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.dark);

  const infoY = y + 8;
  const items = [];
  if (client.age) items.push(`${heb('גיל')}: ${client.age}`);
  if (client.phone) items.push(`${heb('טלפון')}: ${client.phone}`);
  items.push(`${heb('טיפולים')}: ${client.treatments?.length || 0}`);

  doc.text(items.join('    |    '), 105, infoY, { align: 'center' });

  if (client.medicalStatus) {
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.gray);
    doc.text(`${heb('מצב רפואי')}: ${heb(client.medicalStatus)}`, 190, infoY + 8, { align: 'right' });
  }

  y += 30;

  // Treatments table
  const treatments = client.treatments || [];
  if (treatments.length > 0) {
    const tableBody = treatments.map(t => [
      heb(t.notes || '—'),
      heb(t.description || '—'),
      heb(t.treatmentType || '—'),
      new Date(t.date).toLocaleDateString('he-IL'),
    ]);

    doc.autoTable({
      ...autoTableDefaults,
      startY: y,
      head: [[heb('הערות'), heb('תיאור הטיפול'), heb('סוג טיפול'), heb('תאריך')]],
      body: tableBody,
      styles: { ...autoTableDefaults.styles, fontSize: 8, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 60, halign: 'right' },
        2: { cellWidth: 35, halign: 'center' },
        3: { cellWidth: 28, halign: 'center' },
      },
    });

    // Payments summary
    const payments = client.payments || [];
    if (payments.length > 0) {
      let payY = doc.lastAutoTable.finalY + 10;
      if (payY > 250) { doc.addPage(); payY = 20; }

      const totalPaid = payments.reduce((s, p) => s + p.amount, 0);

      doc.setFont('Rubik', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.dark);
      doc.text(heb('סיכום תשלומים'), 195, payY, { align: 'right' });

      const payBody = payments.map(p => [
        `₪${p.amount.toLocaleString()}`,
        heb(p.method === 'cash' ? 'מזומן' : p.method === 'credit' ? 'אשראי' : 'העברה'),
        heb(p.plan?.name || '—'),
        heb(p.description || '—'),
        new Date(p.date).toLocaleDateString('he-IL'),
      ]);

      doc.autoTable({
        ...autoTableDefaults,
        startY: payY + 4,
        head: [[heb('סכום'), heb('אמצעי'), heb('תכנית'), heb('תיאור'), heb('תאריך')]],
        body: payBody,
        styles: { ...autoTableDefaults.styles, fontSize: 8 },
        columnStyles: { 0: { textColor: COLORS.green } },
      });

      const totalY = doc.lastAutoTable.finalY + 6;
      drawTotalBox(doc, totalY, 'סה"כ שולם ₪', totalPaid.toLocaleString());
    }
  } else {
    doc.setFont('Rubik', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.gray);
    doc.text(heb('אין טיפולים רשומים'), 105, y + 10, { align: 'center' });
  }

  drawFooter(doc);
  doc.save(`R-Clinic_דוח_טיפולים_${client.name}.pdf`);
}