const prisma = require('../prisma/prisma');

const defaultCategories = [
    {
        name: 'Alimentação',
        type: 'DESPESA',
        subcategories: ['Mercado', 'Restaurantes', 'Delivery']
    },
    {
        name: 'Transporte',
        type: 'DESPESA',
        subcategories: ['Combustível', 'Uber/99', 'Transporte Público']
    },
    {
        name: 'Moradia',
        type: 'DESPESA',
        subcategories: ['Aluguel/Financiamento', 'Contas (Luz/Água)', 'Internet/TV']
    },
    {
        name: 'Lazer',
        type: 'DESPESA',
        subcategories: ['Streaming/Cinema', 'Viagens', 'Hobbies']
    },
    {
        name: 'Saúde',
        type: 'DESPESA',
        subcategories: ['Farmácia', 'Médico/Plano de Saúde']
    },
    {
        name: 'Rendimentos',
        type: 'RECEITA',
        subcategories: ['Salário', 'Freelance', 'Investimentos']
    }
];

const seedDefaultCategories = async (userId) => {
    for (const cat of defaultCategories) {
        await prisma.category.create({
            data: {
                name: cat.name,
                type: cat.type,
                user_id: userId,
                subcategories: {
                    create: cat.subcategories.map(name => ({ name }))
                }
            }
        });
    }
};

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
        where: { user_id: userId },
        include: { subcategories: true }
    });
};

const updateCategory = async (userId, id, name, type) => {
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
    const category = await prisma.category.findFirst({
        where: { id, user_id: userId }
    });

    if (!category) throw new Error('Category not found or unauthorized');

    return await prisma.category.delete({
        where: { id }
    });
};

const createSubcategory = async (userId, categoryId, name) => {
    // Check category ownership
    const category = await prisma.category.findFirst({
        where: { id: categoryId, user_id: userId }
    });
    if (!category) throw new Error('Category not found or unauthorized');

    return await prisma.subcategory.create({
        data: {
            name,
            category_id: categoryId
        }
    });
};

const deleteSubcategory = async (userId, id) => {
    // Check category ownership via subcategory
    const subcategory = await prisma.subcategory.findFirst({
        where: {
            id,
            category: { user_id: userId }
        }
    });
    if (!subcategory) throw new Error('Subcategory not found or unauthorized');

    return await prisma.subcategory.delete({
        where: { id }
    });
};

module.exports = {
    createCategory,
    listCategories,
    updateCategory,
    deleteCategory,
    seedDefaultCategories,
    createSubcategory,
    deleteSubcategory
};
