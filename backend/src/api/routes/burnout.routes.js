import express from 'express';

const router = express.Router();

router.get('/team-overview', (req, res) => {
  res.json({ 
    highRiskCount: 5,
    timeline: [
      { month: 'Ene', riskScore: 45 },
      { month: 'Feb', riskScore: 52 },
      { month: 'Mar', riskScore: 48 }
    ]
  });
});

router.get('/metrics/:userId', (req, res) => {
  res.json({ userId: req.params.userId, riskScore: 45, riskLevel: 'MEDIUM' });
});

export default router;
