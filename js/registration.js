'use strict';

const registrationForm = document.getElementById('registrationForm');
const formStatus = document.getElementById('formStatus');
const fields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  confirmPassword: document.getElementById('confirmPassword'),
  role: document.getElementById('role'),
  status: document.getElementById('status'),
};

function validateNewEmail(value) {
  const error = validateEmail(value);
  if (error) return error;
  return findUserByEmail(value) ? 'An account with this email already exists.' : '';
}

registrationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showStatus(formStatus, '');

  const isValid = validateAll([
    [fields.name, validateRequired('Name')],
    [fields.email, validateNewEmail],
    [fields.password, validatePassword],
    [fields.confirmPassword, validateMatch(fields.password, 'Confirm password')],
    [fields.role, validateRequired('Role')],
    [fields.status, validateRequired('Status')],
  ]);
  if (!isValid) return;

  const users = getUsers();
  users.push({
    id: nextUserId(users),
    name: fields.name.value.trim(),
    email: normalizeEmail(fields.email.value),
    role: fields.role.value,
    status: fields.status.value,
    ...(await createPasswordFields(fields.password.value)),
  });
  saveUsers(users);

  registrationForm.reset();
  showStatus(formStatus, 'Registration successful! Redirecting to login…', 'success');
  setTimeout(() => {
    window.location.href = '../index.html';
  }, 1500);
});
