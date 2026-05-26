const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get treatments for a client
router.get('/client/:clientId', async (req, res) => {
  try {
    const treatments = await prisma.treatment.findMany({
      where: { clientId: parseInt(req.params.clientId) },
      orderBy: { date: 'desc' },
      include: { photos: true }
    });
    res.json(treatments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create treatment
router.post('/', async (req, res) => {
  try {
    const treatment = await prisma.treatment.create({
      data: {
        clientId: parseInt(req.body.clientId),
        planId: req.body.planId ? parseInt(req.body.planId) : null,
        treatmentType: req.body.treatmentType,
        description: req.body.description,
        notes: req.body.notes,
        date: req.body.date ? new Date(req.body.date) : new Date()
      },
      include: { photos: true, plan: true }
    });
    res.status(201).json(treatment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update treatment
router.put('/:id', async (req, res) => {
  try {
    const treatment = await prisma.treatment.update({
      where: { id: parseInt(req.params.id) },
      data: {
        planId: req.body.planId !== undefined ? (req.body.planId ? parseInt(req.body.planId) : null) : undefined,
        treatmentType: req.body.treatmentType,
        description: req.body.description,
        notes: req.body.notes,
        date: req.body.date ? new Date(req.body.date) : undefined
      },
      include: { photos: true, plan: true }
    });
    res.json(treatment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete treatment
router.delete('/:id', async (req, res) => {
  try {
    await prisma.treatment.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'טיפול נמחק' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
