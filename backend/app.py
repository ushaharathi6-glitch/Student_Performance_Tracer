
from flask import Flask, jsonify, request
from flask_cors import CORS

from database import get_db_connection
from models import create_students_table
from predict import predict_student_performance

app = Flask(__name__)
CORS(app)

# =====================================
# 1. DATABASE INITIALIZATION
# =====================================

def initialize_database():
    connection = get_db_connection()
    create_students_table(connection)
    connection.close()

    print("Database connected successfully!")

# =====================================
# 2. HOME API
# =====================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Student Performance Tracker Backend is Running!"
    })

# =====================================
# 3. CREATE STUDENT (POST)
# =====================================

@app.route("/api/students", methods=["POST"])
def add_student():

    data = request.get_json(silent=True) or {}

    required_fields = [
        "name",
        "attendance",
        "previous_marks",
        "assignment_score"
    ]

    for field in required_fields:
        if field not in data:
            return jsonify({
                "error": f"Missing field: {field}"
            }), 400

    try:
        name = str(data["name"]).strip()
        attendance = float(data["attendance"])
        previous_marks = float(data["previous_marks"])
        assignment_score = float(data["assignment_score"])

        if not name:
            return jsonify({"error": "Name cannot be empty"}), 400

        if not all(0 <= value <= 100 for value in [
            attendance, previous_marks, assignment_score
        ]):
            return jsonify({
                "error": "Marks and attendance must be between 0 and 100"
            }), 400

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid input values"
        }), 400

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO students
        (name, attendance, previous_marks, assignment_score)
        VALUES (?, ?, ?, ?)
    """, (name, attendance, previous_marks, assignment_score))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Student added successfully!"
    }), 201

# =====================================
# 4. GET ALL STUDENTS (GET)
# =====================================

@app.route("/api/students", methods=["GET"])
def get_students():

    connection = get_db_connection()

    students = connection.execute(
        "SELECT * FROM students"
    ).fetchall()

    connection.close()

    return jsonify([
        dict(student) for student in students
    ]), 200

# =====================================
# 5. GET SINGLE STUDENT (GET)
# =====================================

@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):

    connection = get_db_connection()

    student = connection.execute(
        "SELECT * FROM students WHERE id = ?",
        (student_id,)
    ).fetchone()

    connection.close()

    if student is None:
        return jsonify({
            "error": "Student not found"
        }), 404

    return jsonify(dict(student)), 200

# =====================================
# 6. UPDATE STUDENT (PUT)
# =====================================

@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):

    data = request.get_json(silent=True) or {}

    required_fields = [
        "name",
        "attendance",
        "previous_marks",
        "assignment_score"
    ]

    for field in required_fields:
        if field not in data:
            return jsonify({
                "error": f"Missing field: {field}"
            }), 400

    try:
        name = str(data["name"]).strip()
        attendance = float(data["attendance"])
        previous_marks = float(data["previous_marks"])
        assignment_score = float(data["assignment_score"])

        if not name:
            return jsonify({"error": "Name cannot be empty"}), 400

        if not all(0 <= value <= 100 for value in [
            attendance, previous_marks, assignment_score
        ]):
            return jsonify({
                "error": "Marks and attendance must be between 0 and 100"
            }), 400

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid input values"
        }), 400

    connection = get_db_connection()

    existing_student = connection.execute(
        "SELECT id FROM students WHERE id = ?",
        (student_id,)
    ).fetchone()

    if existing_student is None:
        connection.close()
        return jsonify({
            "error": "Student not found"
        }), 404

    connection.execute("""
        UPDATE students
        SET name = ?,
            attendance = ?,
            previous_marks = ?,
            assignment_score = ?
        WHERE id = ?
    """, (
        name,
        attendance,
        previous_marks,
        assignment_score,
        student_id
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Student updated successfully!"
    }), 200

# =====================================
# 7. DELETE STUDENT (DELETE)
# =====================================

@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):

    connection = get_db_connection()

    existing_student = connection.execute(
        "SELECT id FROM students WHERE id = ?",
        (student_id,)
    ).fetchone()

    if existing_student is None:
        connection.close()
        return jsonify({
            "error": "Student not found"
        }), 404

    connection.execute(
        "DELETE FROM students WHERE id = ?",
        (student_id,)
    )

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Student deleted successfully!"
    }), 200

# =====================================
# 8. MACHINE LEARNING PREDICTION API
# =====================================

@app.route("/api/predict", methods=["POST"])
def predict_performance():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please provide JSON input"
        }), 400

    required_fields = [
        "studytime",
        "failures",
        "absences",
        "G1",
        "G2"
    ]

    for field in required_fields:
        if field not in data:
            return jsonify({
                "error": f"Missing field: {field}"
            }), 400

    try:
        studytime = float(data["studytime"])
        failures = float(data["failures"])
        absences = float(data["absences"])
        G1 = float(data["G1"])
        G2 = float(data["G2"])

        if not all(map(
            lambda value: value >= 0,
            [studytime, failures, absences, G1, G2]
        )):
            return jsonify({
                "error": "Values cannot be negative"
            }), 400

        if studytime not in [1, 2, 3, 4]:
            return jsonify({
                "error": "Studytime must be between 1 and 4"
            }), 400

        if failures not in [0, 1, 2, 3]:
            return jsonify({
                "error": "Failures must be between 0 and 3"
            }), 400

        if absences > 100 or G1 > 20 or G2 > 20:
            return jsonify({
                "error": "Absences or grades are outside the allowed range"
            }), 400

        prediction = predict_student_performance(
            studytime,
            failures,
            absences,
            G1,
            G2
        
        )
        prediction_out_of_10 = round(prediction / 2, 2)
        return jsonify({
            "message": "Prediction successful",
            "predicted_final_grade": prediction_out_of_10,
            "maximum_grade": 10
            }), 200

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid numeric values"
        }), 400

    except Exception:
        app.logger.exception("Prediction failed")

        return jsonify({
            "error": "Unable to generate prediction"
        }), 500

# =====================================
# 9. RUN FLASK APPLICATION
# =====================================

if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)