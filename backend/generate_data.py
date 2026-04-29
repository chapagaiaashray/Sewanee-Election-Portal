"""
Sewanee Election Portal - Data Seed Script
Author: Aashray Chapagai
Description: 
    Populates the MariaDB database with a realistic simulation of the 
    Sewanee undergraduate population (~1,730 students). 
    Enforces 'Sewanee-Legal' voting logic:
    - OG positions require Gowned status.
    - Class-specific races (SGA/Honor Council) require matching Class Year.
    - SGA President and Trustee are campus-wide (All).
"""

import mysql.connector
from faker import Faker
import random
import pyid

# Initialize Faker for realistic student names
fake = Faker()

def get_admin_connection():
    """Returns a connection to the MariaDB server using Admin credentials."""
    return mysql.connector.connect(
        user=pyid.admin_user, 
        password=pyid.admin_pw,
        host=pyid.host, 
        database=pyid.database
    )

def seed_database():
    """Main execution function to wipe and seed the database."""
    conn = get_admin_connection()
    cursor = conn.cursor(dictionary=True)

    print("--- 0. RESETTING DATABASE ---")
    cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")
    tables = ["votes", "candidates", "positions", "elections", "students"]
    for table in tables:
        cursor.execute(f"TRUNCATE TABLE {table};")
    cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")

    print("--- 1. CREATING ACTIVE ELECTION ---")
    cursor.execute("INSERT INTO elections (semester, academic_year, is_active) VALUES ('Spring', 2026, TRUE)")
    election_id = cursor.lastrowid

    print("--- 2. CREATING SEWANEE POSITIONS ---")
    positions_config = [
        ("SGA President", "SGA", "All", False),
        ("Junior Student Trustee", "SGA", "All", False),
        ("OG President", "OG", "All", True),
        ("OG Parliamentarian", "OG", "All", True),
        ("SGA Senator - C'27", "SGA", "Class of 2027", False),
        ("Honor Council Rep - C'27", "Honor Council", "Class of 2027", False),
        ("SGA Senator - C'28", "SGA", "Class of 2028", False),
        ("Honor Council Rep - C'28", "Honor Council", "Class of 2028", False),
        ("SGA Senator - C'29", "SGA", "Class of 2029", False),
        ("Honor Council Rep - C'29", "Honor Council", "Class of 2029", False)
    ]
    
    pos_insert_query = """
        INSERT INTO positions (election_id, title, organization, target_class, requires_gown) 
        VALUES (%s, %s, %s, %s, %s)
    """
    for pos in positions_config:
        cursor.execute(pos_insert_query, (election_id, *pos))

    print("--- 3. GENERATING 1,730 UNIQUE STUDENTS ---")
    class_years = ["Class of 2026", "Class of 2027", "Class of 2028", "Class of 2029"]
    student_batch = []
    used_emails = set() #Prevent IntegrityErrors via local tracking
    
    while len(student_batch) < 1730:
        fn, ln = fake.first_name(), fake.last_name()
        # Using a 4-digit suffix to mimic modern student ID patterns
        email = f"{fn.lower()}.{ln.lower()}{random.randint(1000, 9999)}@sewanee.edu"
        
        if email not in used_emails:
            used_emails.add(email)
            year = random.choice(class_years)
            is_gowned = random.random() < 0.30 
            student_batch.append((email, fn, ln, year, is_gowned))

    student_insert_query = """
        INSERT INTO students (email, first_name, last_name, class_year, is_gowned) 
        VALUES (%s, %s, %s, %s, %s)
    """
    cursor.executemany(student_insert_query, student_batch)
    conn.commit()

    # Refresh local data lists for relation building
    cursor.execute("SELECT * FROM students")
    students = cursor.fetchall()
    cursor.execute("SELECT * FROM positions")
    positions = cursor.fetchall()

    print("--- 4. ASSIGNING CANDIDATES ---")
    candidate_map = {} 
    for pos in positions:
        target = pos['target_class'].strip().upper()
        
        eligible = [s for s in students if 
                    (target == 'ALL' or s['class_year'].strip().upper() == target) and
                    (not pos['requires_gown'] or s['is_gowned'])]
        
        k_count = min(len(eligible), random.randint(2, 4))
        selected_candidates = random.sample(eligible, k=k_count)
        candidate_map[pos['position_id']] = []
        
        for cand in selected_candidates:
            stmt = fake.paragraph(nb_sentences=2)
            cursor.execute("INSERT INTO candidates (student_id, position_id, mission_statement) VALUES (%s, %s, %s)",
                           (cand['student_id'], pos['position_id'], stmt))
            candidate_map[pos['position_id']].append(cursor.lastrowid)

    print("--- 5. SIMULATING INSTITUTIONAL VOTING ---")
    vote_batch = []
    for s in students:
        s_year = s['class_year'].strip().upper()
        for pos in positions:
            target = pos['target_class'].strip().upper()
            
            is_all_race = (target == 'ALL')
            is_class_match = (s_year == target)
            is_gown_eligible = (not pos['requires_gown'] or s['is_gowned'])
            
            if (is_all_race or is_class_match) and is_gown_eligible:
                # 85% Turnout simulation
                if random.random() < 0.85:
                    if candidate_map[pos['position_id']]:
                        cand_id = random.choice(candidate_map[pos['position_id']])
                        vote_batch.append((pos['position_id'], cand_id, s['student_id']))

    vote_insert_query = "INSERT IGNORE INTO votes (position_id, candidate_id, student_id) VALUES (%s, %s, %s)"
    cursor.executemany(vote_insert_query, vote_batch)
    conn.commit()

    # --- FINAL VERIFICATION REPORT ---
    print(f"\n{'='*40}\nDATA SEEDING COMPLETE\n{'='*40}")
    print(f"Total Students:      {len(students)}")
    print(f"Total Votes Cast:    {len(vote_batch)}")
    
    cursor.execute("SELECT COUNT(*) as total FROM votes v JOIN positions p ON v.position_id = p.position_id WHERE p.title = 'SGA President'")
    sga_total = cursor.fetchone()['total']
    print(f"SGA President Votes: {sga_total} (Expect ~1400-1500)")
    print(f"{'='*40}\n")

    cursor.close()
    conn.close()

if __name__ == '__main__':
    seed_database()