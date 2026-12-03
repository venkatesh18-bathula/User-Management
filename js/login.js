'use strict';

const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('email');
const loginPassword = document.getElementById('password');
const loginStatus = document.getElementById('status');

// Already logged in? Go straight to the user list.
if (getCurrentUser()) {
  window.location.replace('pages/userListing.html');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showStatus(loginStatus, '');

  const isValid = validateAll([
    [loginEmail, validateRequired('Email')],
    [loginPassword, validateRequired('Password')],
  ]);
  if (!isValid) return;

  const user = findUserByEmail(loginEmail.value);
  if (user && (await verifyPassword(user, loginPassword.value))) {
    setCurrentUser(user);
    window.location.href = 'pages/userListing.html';
  } else {
    showStatus(loginStatus, 'Invalid email or password.');
    loginPassword.value = '';
    loginPassword.focus();
  }
});
