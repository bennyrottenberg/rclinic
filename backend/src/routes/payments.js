const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get payments for client
router.get('/client/:clientId', async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { clientId: parseInt(req.params.clientId) },
      orderBy: { date: 'desc' }
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create payment
router.post('/', async (req, res) => {
  try {
    const payment = await prisma.payment.create({
      data: {
        clientId: parseInt(req.body.clientId),
        planId: req.body.planId ? parseInt(req.body.planId) : null,
        amount: parseFloat(req.body.amount),
        method: req.body.method,
        description: req.body.description,
        date: req.body.date ? new Date(req.body.date) : new Date()
      },
      include: { plan: true }
    });
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete payment
router.delete('/:id', async (req, res) => {
  try {
    await prisma.payment.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'תשלום נמחק' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
