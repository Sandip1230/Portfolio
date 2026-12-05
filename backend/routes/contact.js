const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');
const checkAdmin = require('../middleware/checkAdmin');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ error: 'Missing fields' });
    const entry = await Contact.create({ name, email, message });
    transporter.sendMail({
      from: process.env.EMAIL_USER, to: process.env.EMAIL_USER, replyTo: email,
      subject: `Portfolio contact: ${name}`, text: `From: ${name} (${email})\n\n${message}`,
    }).catch(err => console.error('Email send failed:', err.message));
    res.status(201).json({ ok: true, id: entry._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', checkAdmin, async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error('Could not load contact messages:', err.message);
    res.status(500).json({ error: 'Could not load messages' });
  }
});

router.patch('/:id/read', checkAdmin, async (req, res) => {
  try {
    const message = await Contact.findByIdAndUpdate(req.params.id, { read: true });
    if (!message) return res.status(404).json({ error: 'Message not found' });
    res.json({ ok: true });
  } catch (err) {
    console.error('Could not mark contact message read:', err.message);
    res.status(500).json({ error: 'Could not update message' });
  }
});

router.delete('/:id', checkAdmin, async (req, res) => {
  try {
    const message = await Contact.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ error: 'Message not found' });
    res.json({ ok: true });
  } catch (err) {
    console.error('Could not delete contact message:', err.message);
    res.status(500).json({ error: 'Could not delete message' });
  }
});

module.exports = router;