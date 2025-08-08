-- Insert sample courses
INSERT INTO courses (code, title, description, credits, max_seats, prerequisites, semester, year) VALUES
('CS101', 'Introduction to Computer Science', 'Fundamental concepts of computer science and programming', 3, 30, '{}', 'Spring', 2024),
('CS201', 'Data Structures and Algorithms', 'Study of fundamental data structures and algorithms', 3, 25, '{"CS101"}', 'Spring', 2024),
('CS301', 'Database Systems', 'Design and implementation of database systems', 3, 20, '{"CS201"}', 'Spring', 2024),
('CS401', 'Advanced Algorithms', 'Advanced algorithmic techniques and analysis', 3, 15, '{"CS201", "MATH201"}', 'Spring', 2024),
('MATH101', 'Calculus I', 'Differential and integral calculus', 4, 40, '{}', 'Spring', 2024),
('MATH201', 'Discrete Mathematics', 'Mathematical foundations for computer science', 3, 35, '{"MATH101"}', 'Spring', 2024),
('PHYS101', 'Physics I', 'Mechanics and thermodynamics', 4, 30, '{"MATH101"}', 'Spring', 2024),
('ENG101', 'English Composition', 'Academic writing and communication skills', 3, 25, '{}', 'Spring', 2024);

-- Insert course schedules
INSERT INTO course_schedules (course_id, day_of_week, start_time, end_time, room, instructor) VALUES
-- CS101: MWF 9:00-9:50
((SELECT id FROM courses WHERE code = 'CS101'), 'monday', '09:00', '09:50', 'CS-101', 'Dr. Smith'),
((SELECT id FROM courses WHERE code = 'CS101'), 'wednesday', '09:00', '09:50', 'CS-101', 'Dr. Smith'),
((SELECT id FROM courses WHERE code = 'CS101'), 'friday', '09:00', '09:50', 'CS-101', 'Dr. Smith'),

-- CS201: TTh 10:30-11:45
((SELECT id FROM courses WHERE code = 'CS201'), 'tuesday', '10:30', '11:45', 'CS-102', 'Dr. Johnson'),
((SELECT id FROM courses WHERE code = 'CS201'), 'thursday', '10:30', '11:45', 'CS-102', 'Dr. Johnson'),

-- CS301: MWF 11:00-11:50
((SELECT id FROM courses WHERE code = 'CS301'), 'monday', '11:00', '11:50', 'CS-103', 'Dr. Williams'),
((SELECT id FROM courses WHERE code = 'CS301'), 'wednesday', '11:00', '11:50', 'CS-103', 'Dr. Williams'),
((SELECT id FROM courses WHERE code = 'CS301'), 'friday', '11:00', '11:50', 'CS-103', 'Dr. Williams'),

-- CS401: TTh 2:00-3:15
((SELECT id FROM courses WHERE code = 'CS401'), 'tuesday', '14:00', '15:15', 'CS-104', 'Dr. Brown'),
((SELECT id FROM courses WHERE code = 'CS401'), 'thursday', '14:00', '15:15', 'CS-104', 'Dr. Brown'),

-- MATH101: MWF 8:00-8:50
((SELECT id FROM courses WHERE code = 'MATH101'), 'monday', '08:00', '08:50', 'MATH-201', 'Dr. Davis'),
((SELECT id FROM courses WHERE code = 'MATH101'), 'wednesday', '08:00', '08:50', 'MATH-201', 'Dr. Davis'),
((SELECT id FROM courses WHERE code = 'MATH101'), 'friday', '08:00', '08:50', 'MATH-201', 'Dr. Davis'),

-- MATH201: TTh 9:00-10:15 (CONFLICTS with CS301 on purpose for testing)
((SELECT id FROM courses WHERE code = 'MATH201'), 'tuesday', '09:00', '10:15', 'MATH-202', 'Dr. Wilson'),
((SELECT id FROM courses WHERE code = 'MATH201'), 'thursday', '09:00', '10:15', 'MATH-202', 'Dr. Wilson'),

-- PHYS101: MWF 1:00-1:50
((SELECT id FROM courses WHERE code = 'PHYS101'), 'monday', '13:00', '13:50', 'PHYS-101', 'Dr. Taylor'),
((SELECT id FROM courses WHERE code = 'PHYS101'), 'wednesday', '13:00', '13:50', 'PHYS-101', 'Dr. Taylor'),
((SELECT id FROM courses WHERE code = 'PHYS101'), 'friday', '13:00', '13:50', 'PHYS-101', 'Dr. Taylor'),

-- ENG101: TTh 11:00-12:15
((SELECT id FROM courses WHERE code = 'ENG101'), 'tuesday', '11:00', '12:15', 'ENG-101', 'Prof. Anderson'),
((SELECT id FROM courses WHERE code = 'ENG101'), 'thursday', '11:00', '12:15', 'ENG-101', 'Prof. Anderson');
