const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON request bodies and serve static frontend files.
app.use(express.json());
app.use(express.static('public'));

// Common helper for error responses.
function sendError(res, status, message) {
  return res.status(status).json({ success: false, message });
}

// Student registration endpoint.
app.post('/api/register', async (req, res) => {
  const { full_name, email, phone, department, year_of_study, password } = req.body;

  if (!full_name || !email || !phone || !department || !year_of_study || !password) {
    return sendError(res, 400, 'All registration fields are required.');
  }

  if (password.length < 6) {
    return sendError(res, 400, 'Password must be at least 6 characters long.');
  }

  try {
    const [existing] = await db.query('SELECT student_id FROM students WHERE email = ?', [email]);
    if (existing.length > 0) {
      return sendError(res, 400, 'That email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO students (full_name, email, phone, department, year_of_study, password) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name, email, phone, department, year_of_study, hashedPassword]
    );

    res.json({ success: true, message: 'Student registered successfully.', student_id: result.insertId });
  } catch (error) {
    console.error('Register error:', error);
    sendError(res, 500, 'Unable to register student at this time.');
  }
});

// Student login endpoint.
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 400, 'Email and password are required.');
  }

  try {
    const [rows] = await db.query('SELECT * FROM students WHERE email = ?', [email]);
    const student = rows[0];

    if (!student) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const passwordMatch = await bcrypt.compare(password, student.password);
    if (!passwordMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const safeStudent = {
      student_id: student.student_id,
      full_name: student.full_name,
      email: student.email,
      phone: student.phone,
      department: student.department,
      year_of_study: student.year_of_study,
      created_at: student.created_at
    };

    res.json({ success: true, message: 'Login successful.', student: safeStudent });
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 500, 'Unable to login at this time.');
  }
});

// List all students.
app.get('/api/students', async (req, res) => {
  try {
    const [students] = await db.query(
      'SELECT student_id, full_name, email, phone, department, year_of_study, created_at FROM students ORDER BY created_at DESC'
    );
    res.json({ success: true, students });
  } catch (error) {
    console.error('Students error:', error);
    sendError(res, 500, 'Unable to load students.');
  }
});

// List all internships.
app.get('/api/internships', async (req, res) => {
  try {
    const [internships] = await db.query(
      'SELECT * FROM internships ORDER BY deadline ASC, created_at DESC'
    );
    res.json({ success: true, internships });
  } catch (error) {
    console.error('Internships error:', error);
    sendError(res, 500, 'Unable to load internships.');
  }
});

// Create a new internship.
app.post('/api/internships', async (req, res) => {
  const { company_name, role, location, stipend, description, deadline } = req.body;

  if (!company_name || !role || !location || !stipend || !description || !deadline) {
    return sendError(res, 400, 'All internship fields are required.');
  }

  try {
    const [result] = await db.query(
      'INSERT INTO internships (company_name, role, location, stipend, description, deadline) VALUES (?, ?, ?, ?, ?, ?)',
      [company_name, role, location, stipend, description, deadline]
    );

    res.json({ success: true, message: 'Internship added successfully.', internship_id: result.insertId });
  } catch (error) {
    console.error('Create internship error:', error);
    sendError(res, 500, 'Unable to add internship.');
  }
});

// Update an internship by id.
app.put('/api/internships/:id', async (req, res) => {
  const internshipId = req.params.id;
  const { company_name, role, location, stipend, description, deadline } = req.body;

  if (!company_name || !role || !location || !stipend || !description || !deadline) {
    return sendError(res, 400, 'All internship fields are required.');
  }

  try {
    const [result] = await db.query(
      'UPDATE internships SET company_name = ?, role = ?, location = ?, stipend = ?, description = ?, deadline = ? WHERE internship_id = ?',
      [company_name, role, location, stipend, description, deadline, internshipId]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, 'Internship not found.');
    }

    res.json({ success: true, message: 'Internship updated successfully.' });
  } catch (error) {
    console.error('Update internship error:', error);
    sendError(res, 500, 'Unable to update internship.');
  }
});

// Delete an internship by id.
app.delete('/api/internships/:id', async (req, res) => {
  const internshipId = req.params.id;

  try {
    const [result] = await db.query('DELETE FROM internships WHERE internship_id = ?', [internshipId]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, 'Internship not found.');
    }
    res.json({ success: true, message: 'Internship deleted successfully.' });
  } catch (error) {
    console.error('Delete internship error:', error);
    sendError(res, 500, 'Unable to delete internship.');
  }
});

// Apply for an internship.
app.post('/api/apply', async (req, res) => {
  const { student_id, internship_id } = req.body;

  if (!student_id || !internship_id) {
    return sendError(res, 400, 'Student ID and internship ID are required.');
  }

  try {
    const [existing] = await db.query(
      'SELECT application_id FROM applications WHERE student_id = ? AND internship_id = ?',
      [student_id, internship_id]
    );
    if (existing.length > 0) {
      return sendError(res, 400, 'You have already applied for this internship.');
    }

    const [result] = await db.query(
      'INSERT INTO applications (student_id, internship_id) VALUES (?, ?)',
      [student_id, internship_id]
    );
    res.json({ success: true, message: 'Application submitted successfully.', application_id: result.insertId });
  } catch (error) {
    console.error('Apply error:', error);
    sendError(res, 500, 'Unable to submit application.');
  }
});

// List all applications with related student and internship data.
app.get('/api/applications', async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT a.application_id,
              a.status,
              a.application_date,
              s.student_id,
              s.full_name AS student_name,
              s.email AS student_email,
              i.internship_id,
              i.company_name,
              i.role AS internship_role
       FROM applications a
       JOIN students s ON a.student_id = s.student_id
       JOIN internships i ON a.internship_id = i.internship_id
       ORDER BY a.application_date DESC`
    );
    res.json({ success: true, applications });
  } catch (error) {
    console.error('Applications error:', error);
    sendError(res, 500, 'Unable to load applications.');
  }
});

// Update application status by id.
app.put('/api/applications/:id', async (req, res) => {
  const applicationId = req.params.id;
  const { status } = req.body;

  if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
    return sendError(res, 400, 'Status must be Pending, Approved, or Rejected.');
  }

  try {
    const [result] = await db.query(
      'UPDATE applications SET status = ? WHERE application_id = ?',
      [status, applicationId]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 404, 'Application not found.');
    }
    res.json({ success: true, message: 'Application status updated.' });
  } catch (error) {
    console.error('Update application error:', error);
    sendError(res, 500, 'Unable to update application status.');
  }
});

// Delete an application by id.
app.delete('/api/applications/:id', async (req, res) => {
  const applicationId = req.params.id;

  try {
    const [result] = await db.query('DELETE FROM applications WHERE application_id = ?', [applicationId]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, 'Application not found.');
    }
    res.json({ success: true, message: 'Application deleted successfully.' });
  } catch (error) {
    console.error('Delete application error:', error);
    sendError(res, 500, 'Unable to delete application.');
  }
});

// Start the server.
app.listen(PORT, () => {
  console.log(`CareerConnect DB server is running on http://localhost:${PORT}`);
});
