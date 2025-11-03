import express from 'express';

const router = express.Router();

router.get('/analytics', (req, res) => {
  res.json({ 
    averageScore: 7.8,
    totalEmployees: 150,
    participationRate: 0.85,
    sentimentTrends: [
      { date: '2024-01', score: 7.5 },
      { date: '2024-02', score: 7.8 },
      { date: '2024-03', score: 8.0 }
    ]
  });
});

router.get('/surveys', (req, res) => {
  res.json({ data: [] });
});

export default router;
