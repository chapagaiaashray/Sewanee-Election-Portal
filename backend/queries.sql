/* 1) Candidates for OG President (Active Spring 2026) */
SELECT s.first_name, s.last_name, s.email
FROM candidates c
JOIN students s ON c.student_id = s.student_id
JOIN positions p ON c.position_id = p.position_id
JOIN elections e ON p.election_id = e.election_id
WHERE p.title = 'OG President' AND e.is_active = TRUE;

/* 2) Total votes for Honor Council Rep - C'28 */
SELECT s.first_name, s.last_name, COUNT(v.vote_id) AS 'Total Votes'
FROM candidates c
JOIN students s ON c.student_id = s.student_id
JOIN positions p ON c.position_id = p.position_id
LEFT JOIN votes v ON c.candidate_id = v.candidate_id
WHERE p.title = 'Honor Council Rep - C'28'
GROUP BY c.candidate_id;

/* 3) Gowned students who voted for OG President but aren't candidates */
SELECT s.first_name, s.last_name
FROM votes v
JOIN students s ON v.student_id = s.student_id
JOIN positions p ON v.position_id = p.position_id
WHERE p.title = 'OG President' 
  AND s.is_gowned = TRUE 
  AND s.student_id NOT IN (SELECT student_id FROM candidates);

/* 4) SGA turnout (including President, Trustee, and Senators) */
SELECT p.title, COUNT(v.vote_id) AS 'Total Votes'
FROM positions p
LEFT JOIN votes v ON p.position_id = v.position_id
WHERE p.organization = 'SGA'
GROUP BY p.position_id
ORDER BY COUNT(v.vote_id) DESC;

/* 5) Candidates from Class of 2026 */
SELECT s.first_name, s.last_name, c.mission_statement
FROM candidates c
JOIN students s ON c.student_id = s.student_id
WHERE s.class_year = 'Class of 2026';