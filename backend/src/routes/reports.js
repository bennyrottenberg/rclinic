const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Income report by date range
router.get('/income', async (req, res) => {
  try {
    const { from, to } = req.query;
    const where = {};
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    const payments = await prisma.payment.findMany({
      where,
      include: { client: { select: { name: true } }, plan: { select: { name: true } } },
      orderBy: { date: 'desc' }
    });
    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    res.json({ payments, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Monthly summary
router.get('/monthly', async (req, res) => {
  try {
    const { year } = req.query;
    const y = parseInt(year) || new Date().getFullYear();
    const payments = await prisma.payment.findMany({
      where: {
        date: {
          gte: new Date(`${y}-01-01`),
          lte: new Date(`${y}-12-31`)
        }
      }
    });
    const monthly = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      total: payments
        .filter(p => new Date(p.date).getMonth() === i)
        .reduce((sum, p) => sum + p.amount, 0)
    }));
    res.json({ year: y, monthly, yearTotal: payments.reduce((s, p) => s + p.amount, 0) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
