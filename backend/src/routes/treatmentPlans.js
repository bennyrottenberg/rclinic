const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get plans for a client
router.get('/client/:clientId', async (req, res) => {
  try {
    const plans = await prisma.treatmentPlan.findMany({
      where: { clientId: parseInt(req.params.clientId) },
      orderBy: { createdAt: 'desc' },
      include: { treatments: { orderBy: { date: 'desc' }, include: { photos: true } } }
    });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create plan
router.post('/', async (req, res) => {
  try {
    const plan = await prisma.treatmentPlan.create({
      data: {
        clientId: parseInt(req.body.clientId),
        name: req.body.name,
        description: req.body.description || null,
      }
    });
    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update plan
router.put('/:id', async (req, res) => {
  try {
    const plan = await prisma.treatmentPlan.update({
      where: { id: parseInt(req.params.id) },
      data: { name: req.body.name, description: req.body.description || null }
    });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete plan
router.delete('/:id', async (req, res) => {
  try {
    await prisma.treatmentPlan.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'תכנית נמחקה' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
