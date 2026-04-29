"""
Sewanee Election Portal - Backend API
Author: Aashray Chapagai
Version: 1.0.0
Description: 
    This Flask-based REST API serves as the central engine for the Sewanee 
    Election Portal. It manages secure MariaDB connections, student 
    authentication (including administrative bypass), dynamic ballot generation 
    based on student attributes, and real-time result aggregation.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import pyid  # Local file containing DB credentials

app = Flask(__name__)

# SECURITY: Enable CORS to allow cross-origin requests from the React frontend.
CORS(app, resources={r"/*": {"origins": "*"}}) 

def get_db_connection():
    """
    Utility: Establishes a connection to the MariaDB instance.
    
    Returns:
        mysql.connector.connection: An active database connection object.
    """
    return mysql.connector.connect(
        user=pyid.admin_user,
        password=pyid.admin_pw,
        host=pyid.host,
        database=pyid.database
    )

# -----------------------------------------------------------------------------
# AUTHENTICATION ROUTES
# -----------------------------------------------------------------------------

@app.route('/api/login', methods=['POST'])
def api_login():
    """
    Endpoint: /api/login
    Function: Verifies student credentials and handles the Admin bypass.
    
    Logic:
        1. Intercepts specific email addresses for administrative access.
        2. Queries the 'students' table to verify existing records.
        3. Returns a JSON object containing the student profile and admin status.
    """
    data = request.get_json()
    email = data.get('email', '').strip().lower()

    # --- ADMINISTRATIVE OVERRIDE ---
    # Hardcoded bypass for project demonstration and administrative control.
    if email == 'scarl@sewanee.edu':
        admin_user = {
            "student_id": 9999,
            "first_name": "Stephen",
            "last_name": "Carl",
            "class_year": "Faculty",
            "is_gowned": 1,
            "is_admin": True 
        }
        return jsonify({"student": admin_user}), 200

    # --- STANDARD STUDENT VERIFICATION ---
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT student_id, first_name, last_name, class_year, is_gowned "
            "FROM students WHERE email = %s", (email,)
        )
        student = cursor.fetchone()

        if not student:
            return jsonify({"error": "Credentials not found in university registry."}), 401

        # Explicitly set admin flag to False for normal student sessions
        student['is_admin'] = False
        return jsonify({"student": student}), 200
    except mysql.connector.Error:
        return jsonify({"error": "Critical: Database connection failed."}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

@app.route('/api/register', methods=['POST'])
def api_register():
    """
    Endpoint: /api/register
    Function: Onboards new students into the election system.
    
    Validation:
        - Domain Check: Emails must end in @sewanee.edu.
        - Null Check: Ensures all required profile fields are present.
        - Duplicate Check: Prevents multiple accounts for the same email.
    """
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    first_name = data.get('first_name', '').strip()
    last_name = data.get('last_name', '').strip()
    class_year = data.get('class_year', '').strip()
    is_gowned = data.get('is_gowned', False)

    # 1. Enforce institutional email domain
    if not email.endswith('@sewanee.edu'):
        return jsonify({"error": "Invalid domain. Use your @sewanee.edu address."}), 400
    
    # 2. Strict field validation
    if not first_name or not last_name or not class_year:
        return jsonify({"error": "Incomplete profile data provided."}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # 3. Prevent duplicate registration
        cursor.execute("SELECT student_id FROM students WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already exists. Please log in instead."}), 409
        
        # 4. Atomic INSERT of new student record
        # Note: 'tos_agreed' is hardcoded to 1 as clicking 'Register' implies consent.
        cursor.execute("""
            INSERT INTO students (email, first_name, last_name, class_year, is_gowned, tos_agreed)
            VALUES (%s, %s, %s, %s, %s, 1)
        """, (email, first_name, last_name, class_year, is_gowned))
        conn.commit()

        # 5. Retrieve the newly created ID for session establishment
        cursor.execute(
            "SELECT student_id, first_name, last_name, class_year, is_gowned "
            "FROM students WHERE email = %s", (email,)
        )
        new_student = cursor.fetchone()

        return jsonify({"student": new_student}), 201

    except mysql.connector.Error as err:
        return jsonify({"error": f"Database write failed: {str(err)}"}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

# -----------------------------------------------------------------------------
# VOTING & BALLOT ROUTES
# -----------------------------------------------------------------------------

@app.route('/api/ballot/<int:student_id>', methods=['GET'])
def api_ballot(student_id):
    """
    Endpoint: /api/ballot/<student_id>
    Function: Generates a personalized ballot for the requesting student.
    
    Logic:
        Retrieves candidates only for positions that:
        1. Are part of an active election (is_active = 1).
        2. Target the student's specific class year or 'All'.
        3. Match the student's Gown status (if the position requires it).
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Retrieve student metadata for filtering
        cursor.execute("SELECT class_year, is_gowned FROM students WHERE student_id = %s", (student_id,))
        student = cursor.fetchone()
        if not student:
            return jsonify({"error": "Invalid student context."}), 404

        # Optimized JOIN query to fetch organization, position, and candidate info
        query = """
            SELECT 
                c.candidate_id, p.title AS position, p.organization,
                s.first_name, s.last_name, c.mission_statement
            FROM candidates c
            JOIN students s ON c.student_id = s.student_id
            JOIN positions p ON c.position_id = p.position_id
            JOIN elections e ON p.election_id = e.election_id
            WHERE e.is_active = 1
              AND (p.target_class = %s OR p.target_class = 'All' OR p.target_class IS NULL)
              AND (p.requires_gown = 0 OR p.requires_gown = %s)
            ORDER BY p.organization ASC, p.title ASC;
        """
        
        cursor.execute(query, (student['class_year'], student['is_gowned']))
        return jsonify(cursor.fetchall()), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

@app.route('/api/vote', methods=['POST'])
def api_vote():
    """
    Endpoint: /api/vote
    Function: Records an official ballot selection.
    
    Constraint: 
        Uses a MariaDB UNIQUE composite key (student_id + position_id) 
        to ensure one vote per person per position.
    """
    data = request.get_json()
    student_id = data.get('student_id')
    candidate_id = data.get('candidate_id')

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # Step 1: Identify the position tied to the candidate
        cursor.execute("SELECT position_id FROM candidates WHERE candidate_id = %s", (candidate_id,))
        result = cursor.fetchone()
        if not result:
            return jsonify({"error": "Candidate ID not recognized."}), 400
        
        position_id = result[0]

        # Step 2: Attempt the insertion
        cursor.execute("""
            INSERT INTO votes (student_id, position_id, candidate_id) 
            VALUES (%s, %s, %s)
        """, (student_id, position_id, candidate_id))
        conn.commit()

        return jsonify({"success": True}), 201
    except mysql.connector.Error as err:
        if err.errno == 1062: # MySQL Duplicate Entry Error Code
            return jsonify({"error": "A ballot has already been cast for this position."}), 409
        return jsonify({"error": str(err)}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

# -----------------------------------------------------------------------------
# ANALYTICS & ADMIN ROUTES
# -----------------------------------------------------------------------------

@app.route('/results', methods=['GET'])
def get_results():
    """
    Endpoint: /results
    Function: Aggregates total vote counts for the live analytics dashboard.
    
    Logic: 
        Uses a LEFT JOIN on the 'votes' table to count occurrences for each 
        candidate. Groups by candidate and position to generate leaderboards.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True) 
        query = """
            SELECT p.title AS position, p.organization, s.first_name, s.last_name, 
                   COUNT(v.vote_id) AS votes
            FROM candidates c
            JOIN positions p ON c.position_id = p.position_id
            JOIN students s ON c.student_id = s.student_id
            LEFT JOIN votes v ON c.candidate_id = v.candidate_id
            GROUP BY c.candidate_id, p.title, p.organization, s.first_name, s.last_name
            ORDER BY p.organization ASC, p.title ASC, votes DESC;
        """
        cursor.execute(query)
        return jsonify(cursor.fetchall()), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

@app.route('/api/admin/status', methods=['GET'])
def admin_status():
    """Checks the global 'is_active' state of the election system."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT is_active FROM elections LIMIT 1")
        return jsonify(cursor.fetchone()), 200
    except mysql.connector.Error:
        return jsonify({"error": "Failed to fetch system state."}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

@app.route('/api/admin/toggle', methods=['POST'])
def admin_toggle():
    """
    Enables/Disables the entire election via a master database switch.
    Crucial for locking the system before revealing final results.
    """
    data = request.get_json()
    new_status = data.get('is_active') 
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE elections SET is_active = %s", (new_status,))
        conn.commit()
        return jsonify({"success": True, "is_active": new_status}), 200
    except mysql.connector.Error:
        return jsonify({"error": "Failed to update master switch."}), 500
    finally:
        if 'cursor' in locals(): cursor.close()
        if 'conn' in locals() and conn.is_connected(): conn.close()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)