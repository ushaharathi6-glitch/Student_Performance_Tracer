
import sqlite3
import os

# Get the current backend folder location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Create database folder path
DB_DIR = os.path.join(BASE_DIR, "instance")

# Create folder if it does not exist
os.makedirs(DB_DIR, exist_ok=True)

# Database file location
DB_PATH = os.path.join(DB_DIR, "student_tracker.db")

# Function to connect with database
def get_db_connection():

    connection = sqlite3.connect(DB_PATH)

    # Allows us to access columns by their names
    connection.row_factory = sqlite3.Row

    return connection