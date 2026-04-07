const prisma = require('../prisma/prisma');

const getDashboardData = async (userId) => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const transactions = await prisma.transaction.findMany({
        where: { user_id: userId },
        include: {
            category: true,
            subcategory: true
        }
    });

    const totalReceitas = transactions
        .filter(t => t.type === 'RECEITA')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalDespesas = transactions
        .filter(t => t.type === 'DESPESA')
        .reduce((acc, t) => acc + t.amount, 0);

    const saldo = totalReceitas - totalDespesas;

    // Group by category for expenses
    const categoryAggregate = {};
    transactions
        .filter(t => t.type === 'DESPESA')
        .forEach(t => {
            const catName = t.category.name;
            categoryAggregate[catName] = (categoryAggregate[catName] || 0) + t.amount;
        });

    const gastosPorCategoria = Object.keys(categoryAggregate).map(name => ({
        name,
        total: categoryAggregate[name]
    }));

    // Budget check (current month)
    const budgets = await prisma.budget.findMany({
        where: { user_id: userId, month, year },
        include: { category: true }
    });

    const metas = budgets.map(b => {
        const spent = transactions
            .filter(t =>
                t.category_id === b.category_id &&
                t.type === 'DESPESA' &&
                new Date(t.date).getMonth() + 1 === month &&
                new Date(t.date).getFullYear() === year
            )
            .reduce((acc, t) => acc + t.amount, 0);

        return {
            category: b.category.name,
            limit: b.amount,
            spent,
            percent: (spent / b.amount) * 100
        };
    });

    return {
        totalReceitas,
        totalDespesas,
        saldo,
        gastosPorCategoria,
        metas
    };
};

module.exports = { getDashboardData };
