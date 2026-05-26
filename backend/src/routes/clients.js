const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get all clients
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const where = search ? { name: { contains: search, mode: 'insensitive' } } : {};
    const clients = await prisma.client.findMany({
      where,
      orderBy: { name: 'asc' },
      include: { _count: { select: { treatments: true, payments: true } } }
    });
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single client with all relations
router.get('/:id', async (req, res) => {
  try {
    const client = await prisma.client.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        treatments: { orderBy: { date: 'desc' }, include: { photos: true, plan: true } },
        treatmentPlans: { orderBy: { createdAt: 'desc' }, include: { treatments: { select: { id: true } } } },
        payments: { orderBy: { date: 'desc' }, include: { plan: true } },
        photos: { orderBy: { uploadedAt: 'desc' } }
      }
    });
    if (!client) return res.status(404).json({ error: 'לקוחה לא נמצאה' });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create client
router.post('/', async (req, res) => {
  try {
    const client = await prisma.client.create({ data: req.body });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update client
router.put('/:id', async (req, res) => {
  try {
    const client = await prisma.client.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete client
router.delete('/:id', async (req, res) => {
  try {
    await prisma.client.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'לקוחה נמחקה' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
