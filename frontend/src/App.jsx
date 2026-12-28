
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://127.0.0.1:5000/api";

function App() {
  const [page, setPage] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyStudent = {
    name: "",
    attendance: "",
    previous_marks: "",
    assignment_score: ""
  };

  const [studentForm, setStudentForm] = useState(emptyStudent);

  const [predictionForm, setPredictionForm] = useState({
    studytime: "3",
    failures: "0",
    absences: "2",
    G1: "15",
    G2: "16"
  });

  const [prediction, setPrediction] = useState(null);

  // Fetch all students from Flask
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/students`);
      setStudents(response.data);
      setError("");
    } catch (err) {
      setError("Cannot connect to Flask. Please check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Show success or error message
  const showMessage = (text, isError = false) => {
    setMessage(isError ? "" : text);
    setError(isError ? text : "");
    setTimeout(() => {
      setMessage("");
      setError("");
    }, 3500);
  };

  // Handle student form inputs
  const handleStudentChange = (e) => {
    setStudentForm({
      ...studentForm,
      [e.target.name]: e.target.value
    });
  };

  // Add or update student
  const handleStudentSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        name: studentForm.name,
        attendance: Number(studentForm.attendance),
        previous_marks: Number(studentForm.previous_marks),
        assignment_score: Number(studentForm.assignment_score)
      };

      if (editingId) {
        await axios.put(`${API}/students/${editingId}`, data);
        showMessage("Student updated successfully!");
      } else {
        await axios.post(`${API}/students`, data);
        showMessage("Student added successfully!");
      }

      setStudentForm(emptyStudent);
      setEditingId(null);
      await fetchStudents();
      setPage("records");

    } catch (err) {
      showMessage(
        err.response?.data?.error || "Unable to save student.",
        true
      );
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setStudentForm({
      name: student.name,
      attendance: student.attendance,
      previous_marks: student.previous_marks,
      assignment_score: student.assignment_score
    });

    setEditingId(student.id);
    setPage("add");
    setMessage("");
    setError("");
  };

  // Delete student
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API}/students/${id}`);
      showMessage("Student deleted successfully!");
      await fetchStudents();
    } catch (err) {
      showMessage("Unable to delete student.", true);
    }
  };

  // Handle prediction inputs
  const handlePredictionChange = (e) => {
    setPredictionForm({
      ...predictionForm,
      [e.target.name]: e.target.value
    });
  };

  // Call ML prediction API
  const handlePrediction = async (e) => {
    e.preventDefault();

    try {
      const data = {
        studytime: Number(predictionForm.studytime),
        failures: Number(predictionForm.failures),
        absences: Number(predictionForm.absences),
        G1: Number(predictionForm.G1),
        G2: Number(predictionForm.G2)
      };

      const response = await axios.post(`${API}/predict`, data);

      setPrediction(response.data.predicted_final_grade);
      setError("");
    } catch (err) {
      setPrediction(null);
      setError(
        err.response?.data?.error || "Prediction failed. Check Flask backend."
      );
    }
  };

  const averageMarks = students.length
    ? (
        students.reduce(
          (total, student) => total + Number(student.previous_marks),
          0
        ) / students.length
      ).toFixed(1)
    : "0.0";

  const averageAttendance = students.length
    ? (
        students.reduce(
          (total, student) => total + Number(student.attendance),
          0
        ) / students.length
      ).toFixed(1)
    : "0.0";

  const renderDashboard = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your Student Performance Tracker.</p>
        </div>
        <button className="primary-btn" onClick={() => {
          setStudentForm(emptyStudent);
          setEditingId(null);
          setPage("add");
        }}>
          + Add Student
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">♙</div>
          <p>Total Students</p>
          <h2>{students.length}</h2>
          <span>Registered student records</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">▤</div>
          <p>Average Previous Marks</p>
          <h2>{averageMarks}%</h2>
          <span>Based on saved student records</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <p>Average Attendance</p>
          <h2>{averageAttendance}%</h2>
          <span>Across all saved students</span>
        </div>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div>
            <h2>Recent Students</h2>
            <p>Your recently registered student records</p>
          </div>
          <button className="text-btn" onClick={() => setPage("records")}>
            View All →
          </button>
        </div>

        {students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">♙</div>
            <h3>No students added yet</h3>
            <p>Add your first student to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Attendance</th>
                  <th>Previous Marks</th>
                  <th>Assignment Score</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(-5).reverse().map((student) => (
                  <tr key={student.id}>
                    <td className="student-name">{student.name}</td>
                    <td>{student.attendance}%</td>
                    <td>{student.previous_marks}</td>
                    <td>{student.assignment_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  const renderAddStudent = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>{editingId ? "Edit Student" : "Add Student"}</h1>
          <p>Enter the student's academic information.</p>
        </div>
      </div>

      <div className="content-card form-card">
        <form onSubmit={handleStudentSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Student Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter student name"
                value={studentForm.name}
                onChange={handleStudentChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Attendance (%)</label>
              <input
                type="number"
                name="attendance"
                placeholder="Example: 85"
                min="0"
                max="100"
                step="any"
                value={studentForm.attendance}
                onChange={handleStudentChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Previous Marks (%)</label>
              <input
                type="number"
                name="previous_marks"
                placeholder="Example: 78"
                min="0"
                max="100"
                step="any"
                value={studentForm.previous_marks}
                onChange={handleStudentChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Assignment Score (%)</label>
              <input
                type="number"
                name="assignment_score"
                placeholder="Example: 90"
                min="0"
                max="100"
                step="any"
                value={studentForm.assignment_score}
                onChange={handleStudentChange}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={() => {
              setStudentForm(emptyStudent);
              setEditingId(null);
              setPage("records");
            }}>
              Cancel
            </button>

            <button type="submit" className="primary-btn">
              {editingId ? "Update Student" : "Save Student"}
            </button>
          </div>
        </form>
      </div>
    </>
  );

  const renderRecords = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Student Records</h1>
          <p>Manage all registered student information.</p>
        </div>
        <button className="primary-btn" onClick={() => {
          setStudentForm(emptyStudent);
          setEditingId(null);
          setPage("add");
        }}>
          + Add Student
        </button>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div>
            <h2>All Students</h2>
            <p>{students.length} student records found</p>
          </div>
          <button className="secondary-btn" onClick={fetchStudents}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading-text">Loading students...</p>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <h3>No student records found</h3>
            <p>Add a student to see records here.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student Name</th>
                  <th>Attendance</th>
                  <th>Previous Marks</th>
                  <th>Assignment Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>#{student.id}</td>
                    <td className="student-name">{student.name}</td>
                    <td>{student.attendance}%</td>
                    <td>{student.previous_marks}</td>
                    <td>{student.assignment_score}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  const renderPrediction = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Performance Prediction</h1>
          <p>Predict a student's final Mathematics grade using Machine Learning.</p>
        </div>
      </div>

      <div className="prediction-layout">
        <div className="content-card form-card">
          <div className="section-heading">
            <div>
              <h2>Student Academic Details</h2>
              <p>Enter the five features used by your trained model.</p>
            </div>
          </div>

          <form onSubmit={handlePrediction}>
            <div className="form-grid">
              <div className="form-group">
                <label>Study Time</label>
                <select
                  name="studytime"
                  value={predictionForm.studytime}
                  onChange={handlePredictionChange}
                >
                  <option value="1">1 - Less than 2 hours</option>
                  <option value="2">2 - 2 to 5 hours</option>
                  <option value="3">3 - 5 to 10 hours</option>
                  <option value="4">4 - More than 10 hours</option>
                </select>
              </div>

              <div className="form-group">
                <label>Previous Failures</label>
                <select
                  name="failures"
                  value={predictionForm.failures}
                  onChange={handlePredictionChange}
                >
                  <option value="0">0 - No failures</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3 or more</option>
                </select>
              </div>

              <div className="form-group">
                <label>Absences</label>
                <input
                  type="number"
                  name="absences"
                  min="0"
                  max="100"
                  value={predictionForm.absences}
                  onChange={handlePredictionChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>First Period Grade (G1)</label>
                <input
                  type="number"
                  name="G1"
                  min="0"
                  max="20"
                  step="any"
                  value={predictionForm.G1}
                  onChange={handlePredictionChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Second Period Grade (G2)</label>
                <input
                  type="number"
                  name="G2"
                  min="0"
                  max="20"
                  step="any"
                  value={predictionForm.G2}
                  onChange={handlePredictionChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="primary-btn prediction-btn">
              ✦ Predict Final Grade
            </button>
          </form>
        </div>

        <div className="prediction-result">
          <div className="result-icon">✦</div>
          <p className="result-label">Predicted Final Grade</p>

          {prediction !== null ? (
            <>
              <h2>{prediction}<span> / 10</span></h2>
              <div className="result-bar">
                <div style={{ width: `${(prediction / 10) * 100}%` }} />
              </div>
              <p className="result-note">
                Your Random Forest model generated this estimate.
              </p>
            </>
          ) : (
            <>
              <h2>-- <span>/ 20</span></h2>
              <p className="result-note">
                Enter student details and click Predict to see the result.
              </p>
            </>
          )}
        </div>
      </div>
      <p className="disclaimer">
        Predictions are estimates based on the UCI Mathematics dataset, not guaranteed final grades.
      </p>
    </>
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>StudentTrack</h2>
            <span>Performance System</span>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          <button
            className={page === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => setPage("dashboard")}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={page === "add" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setStudentForm(emptyStudent);
              setEditingId(null);
              setPage("add");
            }}
          >
            <span>＋</span> Add Student
          </button>

          <button
            className={page === "records" ? "nav-item active" : "nav-item"}
            onClick={() => setPage("records")}
          >
            <span>♙</span> Student Records
          </button>

          <button
            className={page === "prediction" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setPrediction(null);
              setPage("prediction");
            }}
          >
            <span>✦</span> ML Prediction
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">ST</div>
          <div>
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Student Management / {page === "add" ? "Add Student" : page === "records" ? "Student Records" : page === "prediction" ? "ML Prediction" : "Dashboard"}</span>
          <div className="topbar-status">
            <span className="status-dot" /> System Online
          </div>
        </header>

        <div className="page-content">
          {message && <div className="alert success-alert">{message}</div>}
          {error && <div className="alert error-alert">{error}</div>}

          {page === "dashboard" && renderDashboard()}
          {page === "add" && renderAddStudent()}
          {page === "records" && renderRecords()}
          {page === "prediction" && renderPrediction()}
        </div>
      </main>
    </div>
  );
}

export default App;