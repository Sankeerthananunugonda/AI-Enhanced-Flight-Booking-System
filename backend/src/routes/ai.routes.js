import express from 'express';
import mlService from '../services/mlService.js';
import aiService from '../services/aiService.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/recommend', authenticate, async (req, res) => {
  try {
    const recommendations = await mlService.getFlightRecommendations(req.userId, req.body);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/predict-demand', async (req, res) => {
  try {
    const predictions = await mlService.predictBookingTrends(req.body);
    res.json(predictions);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/predict-occupancy', async (req, res) => {
  try {
    const { flightId } = req.body;
    const occupancy = await mlService.predictOccupancy(flightId);
    res.json(occupancy);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/travel-summary', async (req, res) => {
  try {
    const summary = await aiService.generateTravelSummary(req.body);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/booking-insights', authenticate, async (req, res) => {
  try {
    const insights = await aiService.generateBookingInsights(req.body);
    res.json(insights);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/route-recommendations', async (req, res) => {
  try {
    const { from, to } = req.body;
    const recommendations = await aiService.generateRouteRecommendations(from, to);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/weather-suggestion', async (req, res) => {
  try {
    const { destination, travelDate } = req.body;
    const weather = await aiService.generateWeatherSuggestion(destination, travelDate);
    res.json(weather);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
