const express = require('express');
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', categoryController.createCategory);
router.get('/', categoryController.listCategories);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

// Subcategories
router.post('/:categoryId/subcategories', categoryController.createSubcategory);
router.delete('/subcategories/:id', categoryController.deleteSubcategory);

module.exports = router;
