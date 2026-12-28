
import os
import joblib
import pandas as pd

# Find the saved model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "trained_models",
    "student_performance_model.pkl"
)

# Load the trained model
saved_data = joblib.load(MODEL_PATH)

model = saved_data["model"]
features = saved_data["features"]

def predict_student_performance(
    studytime,
    failures,
    absences,
    G1,
    G2
):
    # Prepare student information
    student_data = pd.DataFrame(
        [[studytime, failures, absences, G1, G2]],
        columns=features
    )

    # Predict final grade
    prediction = model.predict(student_data)[0]

    # Keep predicted grade within the dataset's 0-20 scale
    prediction = max(0, min(20, prediction))

    return round(float(prediction), 2)

# Test the prediction
if __name__ == "__main__":

    result = predict_student_performance(
        studytime=3,
        failures=0,
        absences=2,
        G1=15,
        G2=16
    )

    print("Student Performance Prediction")
    print("------------------------------")
    print("Predicted Final Grade:", result, "/ 20")