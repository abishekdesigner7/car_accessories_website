const express = require('express');
const router  = express.Router();
const Review  = require('../models/Review');

// GET /api/reviews — Get all reviews
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find({ verified: true }).sort({ date: -1 }).limit(50);
    return res.json({ success: true, count: reviews.length, data: reviews });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/reviews — Admin: add a review
router.post('/', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const { author, rating, text, service, source } = req.body;
    if (!author || !rating || !text) {
      return res.status(400).json({ success: false, message: 'Author, rating and text are required.' });
    }
    const review = await Review.create({ author, rating, text, service, source });
    return res.status(201).json({ success: true, data: review });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
