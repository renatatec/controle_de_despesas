const prisma = require('../prisma/prisma');
const { z } = require('zod');

const budgetSchema = z.object({
    amount: z.number().positive(),
    month: z.number().min(1).max(12),
    year: z.number().min(2000).max(2100),
    category_id: z.string().uuid(),
});

const upsertBudget = async (req, res) => {
    try {
        const { amount, month, year, category_id } = budgetSchema.parse(req.body);
        const userId = req.userId;

        // Check category ownership
        const category = await prisma.category.findFirst({
            where: { id: category_id, user_id: userId }
        });
        if (!category) return res.status(403).json({ error: 'Unauthorized category' });

        const budget = await prisma.budget.upsert({
            where: {
                // Since we don't have a unique constraint on (userId, categoryId, month, year) in schema, 
                // we'll find first and then update or create.
                // Actually, let's just use findFirst and update/create manually for simplicity in this sqlite setup.
                id: (await prisma.budget.findFirst({
                    where: { user_id: userId, category_id, month, year }
                }))?.id || 'new-uuid'
            },
            update: { amount },
            create: { amount, month, year, category_id, user_id: userId }
        });

        res.json(budget);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const listBudgets = async (req, res) => {
    try {
        const { month, year } = req.query;
        const budgets = await prisma.budget.findMany({
            where: {
                user_id: req.userId,
                month: month ? parseInt(month) : undefined,
                year: year ? parseInt(year) : undefined
            },
            include: { category: true }
        });
        res.json(budgets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { upsertBudget, listBudgets };
