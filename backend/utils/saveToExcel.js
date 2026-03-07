const ExcelJS = require('exceljs');
const path    = require('path');
const fs      = require('fs');

const EXCEL_PATH = path.join(__dirname, '..', 'data', 'enquiries.xlsx');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const COLUMNS = [
  { header: 'S.No',        key: 'sno',       width: 7  },
  { header: 'Date & Time', key: 'datetime',  width: 22 },
  { header: 'Name',        key: 'name',      width: 20 },
  { header: 'Phone',       key: 'phone',     width: 16 },
  { header: 'Email',       key: 'email',     width: 26 },
  { header: 'Car Model',   key: 'carModel',  width: 20 },
  { header: 'Service',     key: 'service',   width: 22 },
  { header: 'Message',     key: 'message',   width: 40 },
  { header: 'Status',      key: 'status',    width: 12 },
];

async function saveToExcel({ name, phone, email, carModel, service, message }) {
  const workbook = new ExcelJS.Workbook();
  let worksheet;
  let existingRows = [];

  // Load existing data before recreating
  if (fs.existsSync(EXCEL_PATH)) {
    const tempWb = new ExcelJS.Workbook();
    await tempWb.xlsx.readFile(EXCEL_PATH);
    const tempWs = tempWb.getWorksheet('Enquiries');
    if (tempWs) {
      tempWs.eachRow((row, i) => {
        if (i > 1) existingRows.push(row.values.slice(1)); // skip header
      });
    }
  }

  // Always create fresh workbook to avoid ExcelJS stream corruption
  worksheet = workbook.addWorksheet('Enquiries');
  worksheet.columns = COLUMNS;

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE31E25' } };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 22;
  headerRow.commit();

  // Re-add existing rows
  existingRows.forEach((vals, idx) => {
    const r = worksheet.addRow(vals);
    r.font = { color: { argb: 'FFE0E0E0' } };
    if ((idx + 1) % 2 === 0) {
      r.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A1A1A' } };
    }
    r.commit();
  });

  const sno = existingRows.length + 1;
  const datetime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const newRow = worksheet.addRow({
    sno,
    datetime,
    name:     name     || '',
    phone:    phone    || '',
    email:    email    || '',
    carModel: carModel || '',
    service:  service  || '',
    message:  message  || '',
    status:   'New',
  });

  if (sno % 2 === 0) {
    newRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A1A1A' } };
  }
  newRow.font = { color: { argb: 'FFE0E0E0' } };
  newRow.commit();

  await workbook.xlsx.writeFile(EXCEL_PATH);
  console.log(`Excel updated: enquiry #${sno} saved`);
}

module.exports = { saveToExcel, EXCEL_PATH };
