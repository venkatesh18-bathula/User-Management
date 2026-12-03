'use strict';

const changePasswordForm = document.getElementById('changePasswordForm');
const formStatus = document.getElementById('formStatus');
const fields = {
  email: document.getElementById('email'),
  oldPassword: document.getElementById('oldPassword'),
  newPassword: document.getElementById('newPassword'),
  confirmPassword: document.getElementById('confirmPassword'),
};

function validateDifferentPassword(value) {
  const error = validatePassword(value);
  if (error) return error;
  return value === fields.oldPassword.value ? 'The new password must be different from the current one.' : '';
}

changePasswordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showStatus(formStatus, '');

  const isValid = validateAll([
    [fields.email, validateEmail],
    [fields.oldPassword, validateRequired('Current password')],
    [fields.newPassword, validateDifferentPassword],
    [fields.confirmPassword, validateMatch(fields.newPassword, 'Confirm new password')],
  ]);
  if (!isValid) return;

  const user = findUserByEmail(fields.email.value);
  if (!user || !(await verifyPassword(user, fields.oldPassword.value))) {
    showStatus(formStatus, 'Email or current password is incorrect.');
    return;
  }

  // Re-read the list: verifyPassword may have upgraded a legacy record.
  const users = getUsers();
  const stored = users.find((u) => u.id === user.id);
  Object.assign(stored, await createPasswordFields(fields.newPassword.value));
  delete stored.password;
  saveUsers(users);

  changePasswordForm.reset();
  showStatus(formStatus, 'Password updated successfully.', 'success');
});
