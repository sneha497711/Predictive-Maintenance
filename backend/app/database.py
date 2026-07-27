import os
import sqlite3
import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'maintenance.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create maintenance logs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS maintenance_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            machine TEXT NOT NULL,
            prediction TEXT NOT NULL,
            recommendation TEXT NOT NULL,
            priority TEXT NOT NULL,
            date TEXT NOT NULL,
            status TEXT NOT NULL
        )
    ''')
    
    # Check if table is empty, if so, seed it
    cursor.execute('SELECT COUNT(*) FROM maintenance_logs')
    count = cursor.fetchone()[0]
    
    if count == 0:
        print("Seeding database with historical logs...")
        today = datetime.date.today()
        
        sample_logs = [
            ("M102", "Warning", "Inspect bearings due to high vibration", "Medium", (today - datetime.timedelta(days=4)).isoformat(), "Completed"),
            ("M101", "Warning", "Inspect cooling system due to high temperature", "Low", (today - datetime.timedelta(days=3)).isoformat(), "Completed"),
            ("M103", "Failure", "Immediate Bearing Inspection required", "High", (today - datetime.timedelta(days=2)).isoformat(), "In Progress"),
            ("M104", "Warning", "Check pressure relief valve due to high pressure", "Medium", (today - datetime.timedelta(days=1)).isoformat(), "Completed"),
            ("M105", "Failure", "Inspect motor windings due to high current", "High", today.isoformat(), "Pending"),
        ]
        
        cursor.executemany('''
            INSERT INTO maintenance_logs (machine, prediction, recommendation, priority, date, status)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', sample_logs)
        
        conn.commit()
        print("Database seeded successfully.")
        
    conn.close()

if __name__ == '__main__':
    init_db()
