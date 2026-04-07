const express = require('express');
const recurrenceController = require('../controllers/recurrenceController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', recurrenceController.createRecurrence);
router.get('/', recurrenceController.listRecurrences);
router.put('/:id/stop', recurrenceController.stopRecurrence);
router.post('/process', recurrenceController.triggerProcessing);

module.exports = router;
