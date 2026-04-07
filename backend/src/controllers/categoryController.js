const categoryService = require('../services/categoryService');
const { z } = require('zod');

const categorySchema = z.object({
    name: z.string().min(1),
    type: z.enum(['RECEITA', 'DESPESA']),
});

const subcategorySchema = z.object({
    name: z.string().min(1),
});

const createCategory = async (req, res) => {
    try {
        const { name, type } = categorySchema.parse(req.body);
        const category = await categoryService.createCategory(req.userId, name, type);
        res.status(201).json(category);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const listCategories = async (req, res) => {
    try {
        const categories = await categoryService.listCategories(req.userId);
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, type } = categorySchema.parse(req.body);
        const category = await categoryService.updateCategory(req.userId, id, name, type);
        res.json(category);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await categoryService.deleteCategory(req.userId, id);
        res.status(204).send();
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Subcategories
const createSubcategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { name } = subcategorySchema.parse(req.body);
        const subcategory = await categoryService.createSubcategory(req.userId, categoryId, name);
        res.status(201).json(subcategory);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteSubcategory = async (req, res) => {
    try {
        const { id } = req.params;
        await categoryService.deleteSubcategory(req.userId, id);
        res.status(204).send();
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = {
    createCategory,
    listCategories,
    updateCategory,
    deleteCategory,
    createSubcategory,
    deleteSubcategory
};
