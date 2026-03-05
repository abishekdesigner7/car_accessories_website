const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  author: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000,
  },
  service: {
    type: String,
    trim: true,
    default: '',
  },
  source: {
    type: String,
    enum: ['google', 'justdial', 'direct', 'other'],
    default: 'google',
  },
  verified: {
    type: Boolean,
    default: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Review', reviewSchema);
