DROP DATABASE IF EXISTS careerconnect_db;
CREATE DATABASE careerconnect_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE careerconnect_db;

CREATE TABLE students (
  student_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  department VARCHAR(80) NOT NULL,
  year_of_study VARCHAR(30) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE internships (
  internship_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  stipend VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  deadline DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE applications (
  application_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT UNSIGNED NOT NULL,
  internship_id INT UNSIGNED NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (internship_id) REFERENCES internships(internship_id) ON DELETE CASCADE
);
