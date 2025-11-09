const mongoose = require('../db');

const contactSchema = new mongoose.Schema({
    name: String,
    email: String,
    message: String,
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', contactSchema);
