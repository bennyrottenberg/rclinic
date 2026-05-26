const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get all inventory
router.get('/', async (req, res) => {
  try {
    const items = await prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get low stock items
router.get('/low-stock', async (req, res) => {
  try {
    const items = await prisma.inventoryItem.findMany({
      where: { quantity: { lte: prisma.raw('min_quantity') } }
    });
    res.json(items);
  } catch (err) {
    // Fallback: get all and filter
    const all = await prisma.inventoryItem.findMany();
    res.json(all.filter(i => i.quantity <= i.minQuantity));
  }
});

// Create item
router.post('/', async (req, res) => {
  try {
    const item = await prisma.inventoryItem.create({ data: req.body });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update item
router.put('/:id', async (req, res) => {
  try {
    const item = await prisma.inventoryItem.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete item
router.delete('/:id', async (req, res) => {
  try {
    await prisma.inventoryItem.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'פריט נמחק' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
