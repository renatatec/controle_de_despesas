const express = require('express');
const budgetController = require('../controllers/budgetController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', budgetController.upsertBudget);
router.get('/', budgetController.listBudgets);

module.exports = router;
