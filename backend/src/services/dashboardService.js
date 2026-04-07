const prisma = require('../prisma/prisma');

const getDashboardData = async (userId) => {
    const transactions = await prisma.transaction.findMany({
        where: { user_id: userId },
        include: { category: true }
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

    return {
        totalReceitas,
        totalDespesas,
        saldo,
        gastosPorCategoria
    };
};

module.exports = { getDashboardData };
