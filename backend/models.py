
def create_students_table(connection):

    connection.execute("""
        CREATE TABLE IF NOT EXISTS students (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            attendance REAL NOT NULL,

            previous_marks REAL NOT NULL,

            assignment_score REAL NOT NULL,

            predicted_score REAL

        )
    """)

    connection.commit()