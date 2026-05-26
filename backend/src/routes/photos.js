const express = require('express');
const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const prisma = new PrismaClient();

const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, '..', '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Upload photo
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'לא נבחר קובץ' });
    const photo = await prisma.photo.create({
      data: {
        clientId: parseInt(req.body.clientId),
        treatmentId: req.body.treatmentId ? parseInt(req.body.treatmentId) : null,
        filename: req.file.filename,
        type: req.body.type || 'general'
      }
    });
    res.status(201).json(photo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get photos for client
router.get('/client/:clientId', async (req, res) => {
  try {
    const photos = await prisma.photo.findMany({
      where: { clientId: parseInt(req.params.clientId) },
      orderBy: { uploadedAt: 'desc' }
    });
    res.json(photos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete photo
router.delete('/:id', async (req, res) => {
  try {
    const photo = await prisma.photo.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!photo) return res.status(404).json({ error: 'תמונה לא נמצאה' });
    const filePath = path.join(uploadsDir, photo.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await prisma.photo.delete({ where: { id: photo.id } });
    res.json({ message: 'תמונה נמחקה' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
