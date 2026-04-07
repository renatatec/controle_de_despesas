const dashboardService = require('../services/dashboardService');

const getDashboard = async (req, res) => {
    try {
        const data = await dashboardService.getDashboardData(req.userId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getDashboard };
