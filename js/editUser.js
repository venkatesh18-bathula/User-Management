'use strict';

const editForm = document.getElementById('editForm');
const editFields = document.getElementById('editFields');
const formStatus = document.getElementById('formStatus');
const fields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  role: document.getElementById('role'),
  status: document.getElementById('status'),
};
const editedUserId = Number(new URLSearchParams(window.location.search).get('id'));

function canEdit(currentUser, userId) {
  return isAdmin(currentUser) || currentUser.id === userId;
}

function fillForm(user, currentUser) {
  fields.name.value = user.name;
  fields.email.value = user.email;
  fields.role.value = user.role;
  fields.status.value = user.status;

  // Regular users may edit their own name and email, but not their role or status.
  const adminOnly = !isAdmin(currentUser);
  fields.role.disabled = adminOnly;
  fields.status.disabled = adminOnly;
}

function validateEditedEmail(value) {
  const error = validateEmail(value);
  if (error) return error;
  const owner = findUserByEmail(value);
  return owner && owner.id !== editedUserId ? 'Another user already uses this email.' : '';
}

function init() {
  const currentUser = requireLogin();
  if (!currentUser) return;

  const user = findUserById(editedUserId);
  if (!user) {
    editFields.disabled = true;
    showStatus(formStatus, 'User not found.');
    return;
  }
  if (!canEdit(currentUser, user.id)) {
    editFields.disabled = true;
    showStatus(formStatus, 'You can only edit your own profile.');
    return;
  }
  fillForm(user, currentUser);

  editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showStatus(formStatus, '');

    const isValid = validateAll([
      [fields.name, validateRequired('Name')],
      [fields.email, validateEditedEmail],
      [fields.role, validateRequired('Role')],
      [fields.status, validateRequired('Status')],
    ]);
    if (!isValid) return;

    const users = getUsers();
    const stored = users.find((u) => u.id === editedUserId);
    if (!stored) {
      showStatus(formStatus, 'User not found. It may have been deleted.');
      return;
    }

    stored.name = fields.name.value.trim();
    stored.email = normalizeEmail(fields.email.value);
    if (isAdmin(currentUser)) {
      stored.role = fields.role.value;
      stored.status = fields.status.value;
    }
    saveUsers(users);

    showStatus(formStatus, 'User updated successfully! Returning to the list…', 'success');
    setTimeout(() => {
      window.location.href = 'userListing.html';
    }, 1200);
  });
}

init();
