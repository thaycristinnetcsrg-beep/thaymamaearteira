const express = require('express');
const router = express.Router();
const Pedido = require('../models/Pedido');
const Cliente = require('../models/Cliente');

// GET - Listar todos os pedidos
router.get('/', async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('cliente')
      .populate('produtos.produtoId')
      .sort({ criadoEm: -1 });
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

// GET - Listar pedidos de um cliente
router.get('/cliente/:clienteId', async (req, res) => {
  try {
    const pedidos = await Pedido.find({ cliente: req.params.clienteId })
      .populate('cliente')
      .populate('produtos.produtoId')
      .sort({ criadoEm: -1 });
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

// GET - Pedido específico
router.get('/:id', async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id)
      .populate('cliente')
      .populate('produtos.produtoId');
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json(pedido);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

// POST - Criar novo pedido
router.post('/', async (req, res) => {
  try {
    // Gerar número de pedido único
    const numeroPedido = 'PED-' + Date.now();
    
    const pedido = new Pedido({
      ...req.body,
      numeroPedido
    });
    
    await pedido.save();
    await pedido.populate('cliente');
    await pedido.populate('produtos.produtoId');
    
    res.status(201).json(pedido);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

// PUT - Atualizar pedido
router.put('/:id', async (req, res) => {
  try {
    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { ...req.body, atualizadoEm: Date.now() },
      { new: true, runValidators: true }
    )
    .populate('cliente')
    .populate('produtos.produtoId');
    
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json(pedido);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

// PUT - Atualizar status do pedido
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updateData = { status, atualizadoEm: Date.now() };
    
    if (status === 'confirmado') updateData.dataConfirmacao = Date.now();
    if (status === 'enviado') updateData.dataEnvio = Date.now();
    if (status === 'entregue') updateData.dataEntrega = Date.now();
    
    const pedido = await Pedido.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('cliente')
      .populate('produtos.produtoId');
    
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json(pedido);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

module.exports = router;
