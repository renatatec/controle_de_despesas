const prisma = require('../prisma/prisma');

const createCategory = async (userId, name, type) => {
    return await prisma.category.create({
        data: {
            name,
            type,
            user_id: userId
        }
    });
};

const listCategories = async (userId) => {
    return await prisma.category.findMany({
        where: { user_id: userId }
    });
};

const updateCategory = async (userId, id, name, type) => {
    // Check ownership
    const category = await prisma.category.findFirst({
        where: { id, user_id: userId }
    });

    if (!category) throw new Error('Category not found or unauthorized');

    return await prisma.category.update({
        where: { id },
        data: { name, type }
    });
};

const deleteCategory = async (userId, id) => {
    // Check ownership
    const category = await prisma.category.findFirst({
        where: { id, user_id: userId }
    });

    if (!category) throw new Error('Category not found or unauthorized');

    return await prisma.category.delete({
        where: { id }
    });
};

module.exports = { createCategory, listCategories, updateCategory, deleteCategory };
