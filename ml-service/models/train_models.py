"""
Train Random Forest models for flight recommendations and predictions
Uses synthetic but realistic flight data
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, mean_squared_error
from sklearn.preprocessing import StandardScaler
import joblib
import os
from datetime import datetime, timedelta

# Create directories
os.makedirs('models/trained_models', exist_ok=True)
os.makedirs('data', exist_ok=True)

np.random.seed(42)

# ==================== Flight Recommendation Dataset ====================
def generate_flight_data(n_samples=5000):
    """Generate synthetic flight booking data"""
    print("Generating flight data...")

    data = {
        'price': np.random.uniform(300, 2500, n_samples),
        'duration': np.random.uniform(120, 1200, n_samples),  # minutes
        'stops': np.random.randint(0, 3, n_samples),
        'airline_rating': np.random.uniform(3.0, 5.0, n_samples),
        'depart_hour': np.random.randint(0, 24, n_samples),
        'season_score': np.random.uniform(0, 1, n_samples),
        'days_until_departure': np.random.randint(1, 90, n_samples),
    }

    df = pd.DataFrame(data)

    # Target: Whether user will book (based on rules)
    # Higher price, more stops, longer duration = less likely to book
    booking_probability = (
        0.3
        - (df['price'] / 2500) * 0.25
        - (df['stops'] / 2) * 0.15
        - (df['duration'] / 1200) * 0.15
        + (df['airline_rating'] / 5) * 0.2
        + df['season_score'] * 0.1
        - (df['days_until_departure'] / 90) * 0.1
        + np.random.normal(0, 0.05, n_samples)
    )

    df['booked'] = (booking_probability > 0.4).astype(int)

    return df


# ==================== Booking Demand Dataset ====================
def generate_demand_data(n_samples=3000):
    """Generate synthetic booking demand data"""
    print("Generating demand data...")

    data = {
        'month': np.random.randint(1, 13, n_samples),
        'day_of_week': np.random.randint(0, 7, n_samples),
        'is_holiday': np.random.randint(0, 2, n_samples),
        'price_range': np.random.randint(1, 5, n_samples),  # 1=budget, 5=luxury
        'route_popularity': np.random.uniform(0, 1, n_samples),
        'historical_bookings': np.random.randint(10, 500, n_samples),
    }

    df = pd.DataFrame(data)

    # Target: High demand (1) or Low demand (0)
    demand_score = (
        0.3
        + (df['month'].isin([6, 7, 8, 12])).astype(int) * 0.3  # Peak months
        + (df['day_of_week'].isin([4, 5])).astype(int) * 0.2  # Thu/Fri
        + df['is_holiday'] * 0.3
        + (df['price_range'] <= 2).astype(int) * 0.2  # Budget bookings
        + df['route_popularity'] * 0.3
        + np.random.normal(0, 0.1, n_samples)
    )

    df['high_demand'] = (demand_score > 0.6).astype(int)

    return df


# ==================== Occupancy Dataset ====================
def generate_occupancy_data(n_samples=2000):
    """Generate synthetic seat occupancy data"""
    print("Generating occupancy data...")

    data = {
        'days_until_flight': np.random.randint(1, 90, n_samples),
        'current_bookings': np.random.randint(50, 300, n_samples),
        'total_seats': np.random.randint(150, 400, n_samples),
        'price': np.random.uniform(300, 2000, n_samples),
        'day_of_week': np.random.randint(0, 7, n_samples),
        'season': np.random.randint(1, 5, n_samples),  # 1=spring, 4=winter
    }

    df = pd.DataFrame(data)

    # Calculate occupancy rate
    base_occupancy = (
        0.5
        + (1 - df['days_until_flight'] / 90) * 0.3  # Closer to flight = more bookings
        + (df['current_bookings'] / df['total_seats']) * 0.2
        + (df['season'].isin([1, 4])).astype(int) * 0.1  # Peak seasons
        - (df['price'] / 2000) * 0.1
        + np.random.normal(0, 0.05, n_samples)
    )

    df['occupancy_rate'] = np.clip(base_occupancy, 0, 1)

    return df


# ==================== Train Models ====================
def train_flight_recommender(df):
    """Train Random Forest for flight recommendations"""
    print("\n🌲 Training Flight Recommender (Random Forest)...")

    X = df[['price', 'duration', 'stops', 'airline_rating', 'depart_hour', 'season_score']]
    y = df['booked']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"✅ Flight Recommender Accuracy: {accuracy:.4f}")
    print(f"\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Not Booked', 'Booked']))

    # Save
    joblib.dump(model, 'models/trained_models/flight_recommender.pkl')
    print("✅ Model saved: models/trained_models/flight_recommender.pkl")

    return model


def train_booking_predictor(df):
    """Train Random Forest for booking demand prediction"""
    print("\n🌲 Training Booking Demand Predictor (Random Forest)...")

    X = df[['month', 'day_of_week', 'is_holiday', 'price_range', 'route_popularity', 'historical_bookings']]
    y = df['high_demand']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=4,
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"✅ Booking Predictor Accuracy: {accuracy:.4f}")
    print(f"\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Low Demand', 'High Demand']))

    joblib.dump(model, 'models/trained_models/booking_predictor.pkl')
    print("✅ Model saved: models/trained_models/booking_predictor.pkl")

    return model


def train_occupancy_predictor(df):
    """Train Random Forest for seat occupancy prediction"""
    print("\n🌲 Training Occupancy Predictor (Random Forest)...")

    X = df[['days_until_flight', 'current_bookings', 'total_seats', 'price', 'day_of_week', 'season']]
    y = df['occupancy_rate']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)

    print(f"✅ Occupancy Predictor RMSE: {rmse:.4f}")
    print(f"✅ R² Score: {model.score(X_test, y_test):.4f}")

    joblib.dump(model, 'models/trained_models/occupancy_predictor.pkl')
    print("✅ Model saved: models/trained_models/occupancy_predictor.pkl")

    return model


# ==================== Main Execution ====================
if __name__ == "__main__":
    print("=" * 60)
    print("🚀 AI FlyBook - ML Model Training")
    print("=" * 60)

    # Generate datasets
    flight_df = generate_flight_data(5000)
    flight_df.to_csv('data/flight_data.csv', index=False)
    print(f"✅ Flight dataset: {len(flight_df)} samples saved to data/flight_data.csv")

    demand_df = generate_demand_data(3000)
    demand_df.to_csv('data/booking_demand.csv', index=False)
    print(f"✅ Demand dataset: {len(demand_df)} samples saved to data/booking_demand.csv")

    occupancy_df = generate_occupancy_data(2000)
    occupancy_df.to_csv('data/occupancy_data.csv', index=False)
    print(f"✅ Occupancy dataset: {len(occupancy_df)} samples saved to data/occupancy_data.csv")

    # Train models
    print("\n" + "=" * 60)
    print("Training Random Forest Models...")
    print("=" * 60)

    recommender = train_flight_recommender(flight_df)
    predictor = train_booking_predictor(demand_df)
    occupancy = train_occupancy_predictor(occupancy_df)

    # Save metadata
    metadata = {
        'training_date': datetime.now().isoformat(),
        'datasets': {
            'flight_recommendation': {'samples': 5000, 'features': 6, 'target': 'booked (classification)'},
            'booking_demand': {'samples': 3000, 'features': 6, 'target': 'high_demand (classification)'},
            'seat_occupancy': {'samples': 2000, 'features': 6, 'target': 'occupancy_rate (regression)'},
        },
        'models': {
            'flight_recommender': 'RandomForestClassifier (n_estimators=200)',
            'booking_predictor': 'RandomForestClassifier (n_estimators=150)',
            'occupancy_predictor': 'RandomForestRegressor (n_estimators=200)',
        },
        'algorithm': 'Random Forest',
        'framework': 'scikit-learn',
    }

    import json
    with open('models/trained_models/metadata.json', 'w') as f:
        json.dump(metadata, f, indent=2)

    print("\n" + "=" * 60)
    print("✅ All models trained and saved successfully!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. cd api && python app.py")
    print("2. Test endpoints: http://localhost:5001/health")
