Name : Basina Harathi
INTERNID : CIS1531

# Student Performance Tracker

A full-stack web application that manages student records and predicts student academic performance using Machine Learning.

## Technologies Used

- **Frontend:** React.js, CSS
- **Backend:** Python, Flask
- **Database:** SQLite
- **Machine Learning:** Scikit-learn, Random Forest Regression
- **Data Processing:** Pandas, NumPy

## Features

- Add, view, update and delete student records.
- Student performance dashboard.
- Machine Learning based final grade prediction.
- Random Forest Regression model.
- REST API integration between React and Flask.

## Dataset

UCI Student Performance Dataset – Mathematics (`student-mat.csv`).

The model uses study time, previous failures, absences, G1 and G2 to predict G3.

## How to Run

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the backend:

```bash
python app.py
```

Train the model if needed:

```bash
python train_model.py
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Machine Learning

Algorithm: Random Forest Regression

Initial evaluation results:

- MAE: 1.05
- RMSE: 1.62
- R² Score: 0.87

The original model predicts grades on a 0–20 scale. The application converts the displayed prediction to a 0–10 scale.

## Project Status

Frontend, CRUD APIs and Machine Learning prediction are implemented. Further integration and improvements are in progress.
