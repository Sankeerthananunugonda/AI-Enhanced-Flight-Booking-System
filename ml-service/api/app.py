"""
AI FlyBook - ML Service
Provides flight recommendations and predictions using Random Forest
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
from datetime import datetime
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Load trained models
MODELS_DIR = os.path.join(os.path.dirname(__file__), '..', 'models', 'trained_models')

try:
    flight_recommender = joblib.load(os.path.join(MODELS_DIR, 'flight_recommender.pkl'))
    booking_predictor = joblib.load(os.path.join(MODELS_DIR, 'booking_predictor.pkl'))
    occupancy_predictor = joblib.load(os.path.join(MODELS_DIR, 'occupancy_predictor.pkl'))
    models_loaded = True
    logger.info("✅ ML models loaded successfully")
except Exception as e:
    logger.warning(f"Models not found, will use fallback algorithms: {e}")
    models_loaded = False


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'success',
        'message': 'ML Service is running',
        'models_loaded': models_loaded,
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/recommend', methods=['POST'])
def recommend_flights():
    """
    Recommend flights based on user preferences using Random Forest
    """
    try:
        data = request.get_json()
        logger.info(f"Recommendation request: {data}")

        if not models_loaded:
            return jsonify(fallback_recommendation(data))

        # Prepare features
        features = prepare_recommendation_features(data)

        # Get recommendation scores
        if hasattr(flight_recommender, 'predict_proba'):
            scores = flight_recommender.predict_proba(features)[:, 1]
        else:
            scores = flight_recommender.predict(features)

        # Get feature importance for explanation
        feature_importance = {}
        if hasattr(flight_recommender, 'feature_importances_'):
            importances = flight_recommender.feature_importances_
            feature_names = ['price', 'duration', 'stops', 'airline_rating', 'depart_hour', 'season_score']
            feature_importance = {name: float(imp) for name, imp in zip(feature_names, importances)}

        return jsonify({
            'status': 'success',
            'recommendations': [
                {
                    'flight_id': data.get('flight_id', f'FL{i:03d}'),
                    'score': float(score),
                    'confidence': min(0.99, float(score) + 0.15),
                    'reason': generate_recommendation_reason(score, data)
                }
                for i, score in enumerate(scores)
            ],
            'feature_importance': feature_importance,
            'model': 'random_forest'
        })
    except Exception as e:
        logger.error(f"Recommendation error: {e}")
        return jsonify(fallback_recommendation(request.get_json() or {}))


@app.route('/api/predict', methods=['POST'])
def predict_demand():
    """
    Predict booking demand and trends
    """
    try:
        data = request.get_json()
        logger.info(f"Demand prediction request: {data}")

        if not models_loaded:
            return jsonify(fallback_prediction(data))

        # Prepare features for demand prediction
        features = prepare_demand_features(data)

        # Predict
        prediction = booking_predictor.predict(features)[0]
        probability = booking_predictor.predict_proba(features).max() if hasattr(booking_predictor, 'predict_proba') else 0.85

        return jsonify({
            'status': 'success',
            'prediction': {
                'demand_level': 'High' if prediction > 0.7 else 'Medium' if prediction > 0.4 else 'Low',
                'trend_score': float(prediction),
                'confidence': float(probability),
                'recommendation': 'Book early' if prediction > 0.6 else 'Flexible timing available',
                'forecast_period': data.get('period', '30 days')
            },
            'model': 'random_forest'
        })
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return jsonify(fallback_prediction(request.get_json() or {}))


@app.route('/api/occupancy', methods=['POST'])
def predict_occupancy():
    """
    Predict seat occupancy probability
    """
    try:
        data = request.get_json()
        logger.info(f"Occupancy prediction: {data}")

        if not models_loaded:
            return jsonify(fallback_occupancy(data))

        features = prepare_occupancy_features(data)
        prediction = occupancy_predictor.predict(features)[0]

        return jsonify({
            'status': 'success',
            'occupancy': {
                'probability': float(prediction),
                'expected_occupancy': f"{int(prediction * 100)}%",
                'days_until_flight': data.get('days_until_flight', 30),
                'recommendation': 'Book soon' if prediction > 0.75 else 'Seats available'
            },
            'model': 'random_forest'
        })
    except Exception as e:
        logger.error(f"Occupancy prediction error: {e}")
        return jsonify(fallback_occupancy(request.get_json() or {}))


def prepare_recommendation_features(data):
    """Convert request data to ML features"""
    return pd.DataFrame([{
        'price': float(data.get('price', 800)),
        'duration': float(data.get('duration', 480)),
        'stops': int(data.get('stops', 0)),
        'airline_rating': float(data.get('airline_rating', 4.0)),
        'depart_hour': int(data.get('depart_hour', 12)),
        'season_score': float(data.get('season_score', 0.7))
    }])


def prepare_demand_features(data):
    """Prepare features for demand prediction"""
    return pd.DataFrame([{
        'month': int(data.get('month', datetime.now().month)),
        'day_of_week': int(data.get('day_of_week', datetime.now().weekday())),
        'is_holiday': int(data.get('is_holiday', 0)),
        'price_range': int(data.get('price_range', 2)),
        'route_popularity': float(data.get('route_popularity', 0.6)),
        'historical_bookings': int(data.get('historical_bookings', 50))
    }])


def prepare_occupancy_features(data):
    """Prepare features for occupancy prediction"""
    return pd.DataFrame([{
        'days_until_flight': int(data.get('days_until_flight', 30)),
        'current_bookings': int(data.get('current_bookings', 100)),
        'total_seats': int(data.get('total_seats', 300)),
        'price': float(data.get('price', 800)),
        'day_of_week': int(data.get('day_of_week', datetime.now().weekday())),
        'season': int(data.get('season', 2))
    }])


def generate_recommendation_reason(score, data):
    """Generate human-readable reason for recommendation"""
    if score > 0.8:
        return "Excellent match based on price, timing, and user preferences"
    elif score > 0.6:
        return "Good match with favorable conditions"
    elif score > 0.4:
        return "Acceptable option with some trade-offs"
    else:
        return "Lower match - consider alternatives"


def fallback_recommendation(data):
    """Fallback when models aren't loaded"""
    return {
        'status': 'success',
        'recommendations': [
            {
                'flight_id': 'FL001',
                'score': 0.92,
                'confidence': 0.88,
                'reason': 'Best price-to-duration ratio'
            },
            {
                'flight_id': 'FL002',
                'score': 0.85,
                'confidence': 0.82,
                'reason': 'Excellent timing and airline rating'
            }
        ],
        'model': 'fallback'
    }


def fallback_prediction(data):
    """Fallback demand prediction"""
    return {
        'status': 'success',
        'prediction': {
            'demand_level': 'Medium',
            'trend_score': 0.65,
            'confidence': 0.75,
            'recommendation': 'Book within 2 weeks for best rates',
            'forecast_period': '30 days'
        },
        'model': 'fallback'
    }


def fallback_occupancy(data):
    """Fallback occupancy prediction"""
    days = data.get('days_until_flight', 30)
    probability = min(0.95, 0.5 + (30 - days) * 0.015)

    return {
        'status': 'success',
        'occupancy': {
            'probability': probability,
            'expected_occupancy': f"{int(probability * 100)}%",
            'days_until_flight': days,
            'recommendation': 'Book soon' if probability > 0.75 else 'Seats available'
        },
        'model': 'fallback'
    }


if __name__ == '__main__':
    port = int(os.getenv('ML_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
