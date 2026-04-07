const recurrenceService = require('../services/recurrenceService');
const { z } = require('zod');

const recurrenceSchema = z.object({
    description: z.string().min(1),
    amount: z.number().positive(),
    type: z.enum(['RECEITA', 'DESPESA']),
    category_id: z.string().uuid(),
    subcategory_id: z.string().uuid().optional().nullable(),
    frequency: z.string().optional()
});

const createRecurrence = async (req, res) => {
    try {
        const data = recurrenceSchema.parse(req.body);
        const recurrence = await recurrenceService.createRecurrence(req.userId, data);
        res.status(201).json(recurrence);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const listRecurrences = async (req, res) => {
    try {
        const recurrences = await recurrenceService.listRecurrences(req.userId);
        res.json(recurrences);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const stopRecurrence = async (req, res) => {
    try {
        const { id } = req.params;
        const recurrence = await recurrenceService.stopRecurrence(req.userId, id);
        res.json(recurrence);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const triggerProcessing = async (req, res) => {
    try {
        await recurrenceService.processRecurrences(req.userId);
        res.json({ message: 'Recurrences processed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createRecurrence, listRecurrences, stopRecurrence, triggerProcessing };
