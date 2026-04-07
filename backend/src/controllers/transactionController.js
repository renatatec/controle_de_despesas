const transactionService = require('../services/transactionService');
const { z } = require('zod');

const transactionSchema = z.object({
    description: z.string().min(1),
    amount: z.number().positive(),
    type: z.enum(['RECEITA', 'DESPESA']),
    date: z.string(),
    category_id: z.string().uuid(),
});

const updateTransactionSchema = transactionSchema.partial();

const createTransaction = async (req, res) => {
    try {
        const data = transactionSchema.parse(req.body);
        const transaction = await transactionService.createTransaction(req.userId, data);
        res.status(201).json(transaction);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const listTransactions = async (req, res) => {
    try {
        const { startDate, endDate, categoryId } = req.query;
        const transactions = await transactionService.listTransactions(req.userId, { startDate, endDate, categoryId });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateTransactionSchema.parse(req.body);
        const transaction = await transactionService.updateTransaction(req.userId, id, data);
        res.json(transaction);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        await transactionService.deleteTransaction(req.userId, id);
        res.status(204).send();
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { createTransaction, listTransactions, updateTransaction, deleteTransaction };
