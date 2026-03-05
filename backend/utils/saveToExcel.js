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

  // Load existing file or create new workbook
  if (fs.existsSync(EXCEL_PATH)) {
    await workbook.xlsx.readFile(EXCEL_PATH);
    worksheet = workbook.getWorksheet('Enquiries');
  }

  if (!worksheet) {
    worksheet = workbook.addWorksheet('Enquiries');
    worksheet.columns = COLUMNS;

    // Style header row
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE31E25' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 22;
    headerRow.commit();
  }

  // S.No = last data row index + 1 (row 1 is header)
  const sno = worksheet.rowCount; // rowCount includes header

  const now = new Date();
  const datetime = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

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

  // Zebra stripe
  if (sno % 2 === 0) {
    newRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A1A1A' } };
  }
  newRow.font = { color: { argb: 'FFE0E0E0' } };
  newRow.commit();

  await workbook.xlsx.writeFile(EXCEL_PATH);
  console.log(`Excel updated: enquiry #${sno} saved`);
}

module.exports = { saveToExcel, EXCEL_PATH };
