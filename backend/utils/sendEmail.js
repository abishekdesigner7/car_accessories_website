const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendEnquiryEmail = async (enquiry) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email credentials not set — skipping email notification');
    return;
  }

  const transporter = createTransporter();

  const serviceLabels = {
    'audio':           'Car Audio System (Sony Xplod)',
    'led':             'Drivn LED Lights',
    'infotainment':    'Infotainment / Android Head Unit',
    'seat-covers':     'Seat Covers',
    'central-locking': 'Central Locking System',
    'damping':         'Car Damping / Sound Deadening',
    'interior':        'Car Mats / Interior Accessories',
    'tyres':           'Tyres',
    'multiple':        'Multiple Services',
    'other':           'Other / Not Sure',
  };

  // Email to shop owner
  const ownerMail = {
    from: `"The Car Plaza Website" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO || process.env.EMAIL_USER,
    subject: `New Enquiry: ${serviceLabels[enquiry.service] || enquiry.service} — ${enquiry.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #e31e25; padding: 24px; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0;">New Customer Enquiry</h2>
          <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0;">The Car Plaza Website</p>
        </div>
        <div style="background: #1a1a1a; padding: 32px; border-radius: 0 0 8px 8px; color: #e8e8e8;">
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:10px 0;color:#888;font-size:13px;width:140px;">Name</td><td style="padding:10px 0;font-weight:600;">${enquiry.name}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;">Phone</td><td style="padding:10px 0;font-weight:600;"><a href="tel:${enquiry.phone}" style="color:#e31e25;">${enquiry.phone}</a></td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;">Email</td><td style="padding:10px 0;">${enquiry.email || '—'}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;">Car Model</td><td style="padding:10px 0;">${enquiry.carModel}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;">Service</td><td style="padding:10px 0;"><span style="background:#e31e25;color:white;padding:3px 10px;border-radius:12px;font-size:12px;">${serviceLabels[enquiry.service] || enquiry.service}</span></td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;vertical-align:top;">Message</td><td style="padding:10px 0;">${enquiry.message || '—'}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:13px;">Received</td><td style="padding:10px 0;font-size:12px;color:#888;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td></tr>
          </table>
          <div style="margin-top:24px;padding-top:24px;border-top:1px solid #333;font-size:12px;color:#666;">
            This enquiry was submitted via the website contact form.
          </div>
        </div>
      </div>
    `,
  };

  // Auto-reply to customer (if email provided)
  const customerMail = enquiry.email ? {
    from: `"The Car Plaza" <${process.env.EMAIL_USER}>`,
    to: enquiry.email,
    subject: 'We received your enquiry — Unique Car Accessories, HSR Layout Bengaluru',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #e31e25; padding: 24px; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0;">The Car Plaza</h2>
          <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0;">HSR Layout, Bengaluru</p>
        </div>
        <div style="background: #1a1a1a; padding: 32px; border-radius: 0 0 8px 8px; color: #e8e8e8;">
          <p>Hi ${enquiry.name},</p>
          <p>Thank you for reaching out to <strong>The Car Plaza</strong>! We've received your enquiry about <strong>${serviceLabels[enquiry.service] || enquiry.service}</strong> for your <strong>${enquiry.carModel}</strong>.</p>
          <p>Our team will call you back on <strong>${enquiry.phone}</strong> within a few hours during business hours.</p>
          <div style="background:#111;border-left:3px solid #e31e25;padding:16px;margin:24px 0;border-radius:0 8px 8px 0;">
            <p style="margin:0 0 8px;font-weight:600;">Business Hours</p>
            <p style="margin:0;color:#888;font-size:13px;">Monday–Saturday: 11:00 AM – 8:30 PM<br/>Sunday: 11:00 AM – 4:00 PM</p>
          </div>
          <p>You can also reach us directly:</p>
          <p><a href="tel:08041249306" style="color:#e31e25;">080-41249306</a> &nbsp;|&nbsp; <a href="tel:08026703883" style="color:#e31e25;">080-26703883</a></p>
          <p style="color:#888;font-size:12px;margin-top:32px;">24th Main Kere, near Somasandra Palya, Sector 2, HSR Layout, Bengaluru – 560102</p>
        </div>
      </div>
    `,
  } : null;

  await transporter.sendMail(ownerMail);
  console.log(`Email notification sent to ${process.env.EMAIL_TO}`);
  if (customerMail) {
    await transporter.sendMail(customerMail);
    console.log(`Auto-reply sent to ${enquiry.email}`);
  }
};

module.exports = { sendEnquiryEmail };
