const express  = require('express');
const router   = express.Router();
const Enquiry  = require('../models/Enquiry');
const { sendEnquiryEmail } = require('../utils/sendEmail');
const { saveToExcel, EXCEL_PATH } = require('../utils/saveToExcel');

// POST /api/enquiry — Submit new enquiry
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, carModel, service, message } = req.body;

    // Basic validation
    if (!name || !phone || !carModel || !service) {
      return res.status(400).json({ success: false, message: 'Name, phone, car model and service are required.' });
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' });
    }

    // Save to MongoDB
    let saved = null;
    try {
      saved = await Enquiry.create({ name, phone, email, carModel, service, message });
    } catch (dbErr) {
      console.error('DB save error:', dbErr.message);
    }

    // Save to Excel file
    try {
      await saveToExcel({ name, phone, email, carModel, service, message });
    } catch (excelErr) {
      console.error('Excel save error:', excelErr.message);
    }

    // Send email notification
    try {
      await sendEnquiryEmail({ name, phone, email, carModel, service, message });
    } catch (emailErr) {
      console.error('Email error:', emailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Enquiry received! We will call you back shortly.',
      id: saved?._id,
    });

  } catch (err) {
    console.error('Enquiry error:', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please call us directly.' });
  }
});

// GET /api/enquiry — Admin: list all enquiries (protected)
router.get('/', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(200);
    return res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/enquiry/download — Admin: download Excel file
router.get('/download', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const fs = require('fs');
  if (!fs.existsSync(EXCEL_PATH)) {
    return res.status(404).json({ success: false, message: 'No enquiries yet — Excel file not created.' });
  }
  res.setHeader('Content-Disposition', 'attachment; filename="carplaza-enquiries.xlsx"');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  return res.sendFile(EXCEL_PATH);
});

// PATCH /api/enquiry/:id — Admin: update enquiry status
router.patch('/:id', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const { status } = req.body;
    const updated = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
