const toast = document.getElementById('toast');
const sections = document.querySelectorAll('main section');
const navButtons = document.querySelectorAll('nav button');
const sectionButtons = document.querySelectorAll('[data-section]');
let currentStudent = null;

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => {
    toast.className = 'toast';
  }, 2800);
}

function showSection(sectionId) {
  sections.forEach((section) => {
    section.classList.toggle('section-hidden', section.id !== sectionId);
  });
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

async function fetchInternships() {
  try {
    const response = await fetch('/api/internships');
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    renderInternships(result.internships);
    document.getElementById('count-internships').textContent = result.internships.length;
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Unable to load internships.', 'error');
  }
}

async function fetchApplications() {
  try {
    const response = await fetch('/api/applications');
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    renderApplications(result.applications);
    document.getElementById('count-applications').textContent = result.applications.length;
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Unable to load applications.', 'error');
  }
}

async function fetchStudents() {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    const latest = result.students[0];
    document.getElementById('latest-student').textContent = latest ? latest.full_name : 'N/A';
  } catch (error) {
    console.error(error);
  }
}

function renderInternships(internships) {
  const list = document.getElementById('internship-list');
  const adminList = document.getElementById('admin-internship-list');
  list.innerHTML = '';
  adminList.innerHTML = '';

  internships.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'internship-card';
    card.innerHTML = `
      <h3>${item.role}</h3>
      <h4>${item.company_name}</h4>
      <div class="internship-meta">
        <span class="property-pill">${item.location}</span>
        <span class="property-pill">${item.stipend}</span>
        <span class="property-pill">Deadline: ${formatDate(item.deadline)}</span>
      </div>
      <p>${item.description}</p>
      <div class="action-group">
        <button class="secondary-button" data-action="apply" data-id="${item.internship_id}">Apply</button>
      </div>
    `;
    list.appendChild(card);

    const adminCard = document.createElement('article');
    adminCard.className = 'internship-card admin-card';
    adminCard.innerHTML = `
      <h3>${item.role}</h3>
      <h4>${item.company_name}</h4>
      <div class="internship-meta">
        <span class="property-pill">${item.location}</span>
        <span class="property-pill">${item.stipend}</span>
        <span class="property-pill">Deadline: ${formatDate(item.deadline)}</span>
      </div>
      <p>${item.description}</p>
      <div class="action-group">
        <button class="secondary-button" data-action="edit" data-id="${item.internship_id}">Edit</button>
        <button class="ghost-button" data-action="delete" data-id="${item.internship_id}">Delete</button>
      </div>
    `;
    adminList.appendChild(adminCard);
  });
}

function renderApplications(applications) {
  const tableBody = document.getElementById('applications-table');
  tableBody.innerHTML = '';
  applications.forEach((item) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.application_id}</td>
      <td>${item.student_name}<br/><span class="note">${item.student_email}</span></td>
      <td>${item.company_name} - ${item.internship_role}</td>
      <td><span class="status-pill status-${item.status.toLowerCase()}">${item.status}</span></td>
      <td>${formatDate(item.application_date)}</td>
      <td>
        <button class="secondary-button" data-action="approve" data-id="${item.application_id}">Approve</button>
        <button class="secondary-button" data-action="reject" data-id="${item.application_id}">Reject</button>
        <button class="ghost-button" data-action="delete-app" data-id="${item.application_id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

async function submitRegister(event) {
  event.preventDefault();
  const student = {
    full_name: document.getElementById('register-name').value.trim(),
    email: document.getElementById('register-email').value.trim(),
    phone: document.getElementById('register-phone').value.trim(),
    department: document.getElementById('register-department').value.trim(),
    year_of_study: document.getElementById('register-year').value.trim(),
    password: document.getElementById('register-password').value
  };

  if (!student.full_name || !student.email || !student.phone || !student.department || !student.year_of_study || !student.password) {
    showToast('Please complete all registration fields.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student)
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    document.getElementById('register-form').reset();
    await fetchStudents();
  } catch (error) {
    showToast(error.message || 'Registration failed.', 'error');
  }
}

async function submitLogin(event) {
  event.preventDefault();
  const credentials = {
    email: document.getElementById('login-email').value.trim(),
    password: document.getElementById('login-password').value
  };

  if (!credentials.email || !credentials.password) {
    showToast('Email and password are required.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    currentStudent = result.student;
    showSection('internships-section');
  } catch (error) {
    showToast(error.message || 'Login failed.', 'error');
  }
}

async function submitInternship(event) {
  event.preventDefault();
  const payload = {
    company_name: document.getElementById('internship-company').value.trim(),
    role: document.getElementById('internship-role').value.trim(),
    location: document.getElementById('internship-location').value.trim(),
    stipend: document.getElementById('internship-stipend').value.trim(),
    description: document.getElementById('internship-description').value.trim(),
    deadline: document.getElementById('internship-deadline').value
  };

  if (!payload.company_name || !payload.role || !payload.location || !payload.stipend || !payload.description || !payload.deadline) {
    showToast('Please complete all internship fields.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/internships', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    document.getElementById('internship-form').reset();
    await fetchInternships();
  } catch (error) {
    showToast(error.message || 'Unable to save internship.', 'error');
  }
}

async function applyForInternship(internshipId) {
  if (!currentStudent) {
    showToast('Please login before applying.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: currentStudent.student_id, internship_id: internshipId })
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    fetchApplications();
  } catch (error) {
    showToast(error.message || 'Application failed.', 'error');
  }
}

async function updateApplicationStatus(applicationId, status) {
  try {
    const response = await fetch(`/api/applications/${applicationId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    fetchApplications();
  } catch (error) {
    showToast(error.message || 'Unable to update status.', 'error');
  }
}

async function deleteApplication(applicationId) {
  try {
    const response = await fetch(`/api/applications/${applicationId}`, { method: 'DELETE' });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    fetchApplications();
  } catch (error) {
    showToast(error.message || 'Unable to delete application.', 'error');
  }
}

async function deleteInternship(internshipId) {
  try {
    const response = await fetch(`/api/internships/${internshipId}`, { method: 'DELETE' });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    fetchInternships();
  } catch (error) {
    showToast(error.message || 'Unable to delete internship.', 'error');
  }
}

async function handleAdminEdit(internshipId) {
  const company = prompt('Company name:');
  if (!company) return;
  const role = prompt('Role title:');
  if (!role) return;
  const location = prompt('Location:');
  if (!location) return;
  const stipend = prompt('Stipend:');
  if (!stipend) return;
  const description = prompt('Description:');
  if (!description) return;
  const deadline = prompt('Deadline (YYYY-MM-DD):');
  if (!deadline) return;

  try {
    const response = await fetch(`/api/internships/${internshipId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_name: company, role, location, stipend, description, deadline })
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    showToast(result.message, 'success');
    fetchInternships();
  } catch (error) {
    showToast(error.message || 'Unable to update internship.', 'error');
  }
}

function bindEvents() {
  document.getElementById('register-form').addEventListener('submit', submitRegister);
  document.getElementById('login-form').addEventListener('submit', submitLogin);
  document.getElementById('internship-form').addEventListener('submit', submitInternship);

  sectionButtons.forEach((button) => {
    button.addEventListener('click', () => showSection(button.dataset.section));
  });

  document.getElementById('refresh-internships').addEventListener('click', fetchInternships);
  document.getElementById('refresh-applications').addEventListener('click', fetchApplications);
  document.getElementById('refresh-admin').addEventListener('click', fetchInternships);

  document.addEventListener('click', async (event) => {
    const target = event.target;
    if (!target.dataset.action) return;

    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === 'apply') {
      await applyForInternship(id);
    }
    if (action === 'approve') {
      await updateApplicationStatus(id, 'Approved');
    }
    if (action === 'reject') {
      await updateApplicationStatus(id, 'Rejected');
    }
    if (action === 'delete-app') {
      await deleteApplication(id);
    }
    if (action === 'delete') {
      await deleteInternship(id);
    }
    if (action === 'edit') {
      await handleAdminEdit(id);
    }
  });
}

async function initPage() {
  bindEvents();
  showSection('register-section');
  await fetchInternships();
  await fetchApplications();
  await fetchStudents();
}

initPage();
