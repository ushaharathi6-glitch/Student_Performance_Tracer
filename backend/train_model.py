
import os
import pandas as pd
import joblib
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# 1. Set file paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(
    BASE_DIR, "dataset", "student-mat.csv"
)

MODEL_DIR = os.path.join(BASE_DIR, "trained_models")
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(
    MODEL_DIR, "student_performance_model.pkl"
)

# 2. Load dataset
df = pd.read_csv(DATASET_PATH, sep=";")

print("Dataset loaded successfully!")
print("Dataset shape:", df.shape)

# 3. Select input columns
FEATURES = [
    "studytime",
    "failures",
    "absences",
    "G1",
    "G2"
]

# 4. Select target column
X = df[FEATURES]
y = df["G3"]

# 5. Split data into training and testing
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# 6. Create Machine Learning model
model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

# 7. Train the model
print("\nTraining the model...")
model.fit(X_train, y_train)

# 8. Make predictions
predictions = model.predict(X_test)

# 9. Evaluate model performance
mae = mean_absolute_error(y_test, predictions)
rmse = np.sqrt(mean_squared_error(y_test, predictions))
r2 = r2_score(y_test, predictions)

print("\nMODEL PERFORMANCE")
print("-------------------------")
print("MAE:", round(mae, 2))
print("RMSE:", round(rmse, 2))
print("R2 Score:", round(r2, 2))

# 10. Save the trained model
joblib.dump(
    {
        "model": model,
        "features": FEATURES
    },
    MODEL_PATH
)

print("\nModel saved successfully!")
print("Saved at:", MODEL_PATH)