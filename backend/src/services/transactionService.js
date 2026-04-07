const prisma = require('../prisma/prisma');

const createTransaction = async (userId, data) => {
    const { description, amount, type, date, category_id, subcategory_id } = data;

    // Verify category exists and belongs to user
    const category = await prisma.category.findFirst({
        where: { id: category_id, user_id: userId }
    });

    if (!category) throw new Error('Category not found or unauthorized');

    // Verify subcategory belongs to category if provided
    if (subcategory_id) {
        const subcategory = await prisma.subcategory.findFirst({
            where: { id: subcategory_id, category_id }
        });
        if (!subcategory) throw new Error('Subcategory not found or does not belong to this category');
    }

    return await prisma.transaction.create({
        data: {
            description,
            amount,
            type,
            date: new Date(date),
            category_id,
            subcategory_id,
            user_id: userId
        }
    });
};

const listTransactions = async (userId, filters = {}) => {
    const { startDate, endDate, categoryId, subcategoryId } = filters;

    const where = { user_id: userId };

    if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = new Date(startDate);
        if (endDate) where.date.lte = new Date(endDate);
    }

    if (categoryId) where.category_id = categoryId;
    if (subcategoryId) where.subcategory_id = subcategoryId;

    return await prisma.transaction.findMany({
        where,
        include: {
            category: true,
            subcategory: true
        },
        orderBy: { date: 'desc' }
    });
};

const updateTransaction = async (userId, id, data) => {
    const transaction = await prisma.transaction.findFirst({
        where: { id, user_id: userId }
    });

    if (!transaction) throw new Error('Transaction not found or unauthorized');

    if (data.category_id) {
        const category = await prisma.category.findFirst({
            where: { id: data.category_id, user_id: userId }
        });
        if (!category) throw new Error('Category not found or unauthorized');
    }

    if (data.subcategory_id) {
        const categoryId = data.category_id || transaction.category_id;
        const subcategory = await prisma.subcategory.findFirst({
            where: { id: data.subcategory_id, category_id: categoryId }
        });
        if (!subcategory) throw new Error('Subcategory not found or does not belong to the category');
    }

    return await prisma.transaction.update({
        where: { id },
        data: {
            ...data,
            date: data.date ? new Date(data.date) : undefined
        }
    });
};

const deleteTransaction = async (userId, id) => {
    const transaction = await prisma.transaction.findFirst({
        where: { id, user_id: userId }
    });

    if (!transaction) throw new Error('Transaction not found or unauthorized');

    return await prisma.transaction.delete({
        where: { id }
    });
};

module.exports = { createTransaction, listTransactions, updateTransaction, deleteTransaction };
