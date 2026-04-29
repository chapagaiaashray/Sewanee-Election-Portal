DROP TABLE IF EXISTS votes;
DROP TABLE IF EXISTS candidates;
DROP TABLE IF EXISTS positions;
DROP TABLE IF EXISTS elections;
DROP TABLE IF EXISTS students;

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    class_year VARCHAR(20) NOT NULL, -- 'Class of 2026', 'Class of 2027', etc.
    is_gowned BOOLEAN DEFAULT FALSE,
    tos_agreed BOOLEAN DEFAULT TRUE
);

CREATE TABLE elections (
    election_id INT AUTO_INCREMENT PRIMARY KEY,
    semester VARCHAR(20) NOT NULL,
    academic_year INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE positions (
    position_id INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    organization VARCHAR(50) NOT NULL,
    target_class VARCHAR(20) DEFAULT 'All', -- 'Class of 2027', etc.
    requires_gown BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (election_id) REFERENCES elections(election_id)
);

CREATE TABLE candidates (
    candidate_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    position_id INT NOT NULL,
    mission_statement TEXT,
    photo_filename VARCHAR(255),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (position_id) REFERENCES positions(position_id)
);

CREATE TABLE votes (
    vote_id INT AUTO_INCREMENT PRIMARY KEY,
    position_id INT NOT NULL,
    candidate_id INT NOT NULL,
    student_id INT NOT NULL,
    vote_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES positions(position_id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    UNIQUE (student_id, position_id) 
);