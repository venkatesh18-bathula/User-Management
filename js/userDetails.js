'use strict';

function showUserDetails() {
  const userId = new URLSearchParams(window.location.search).get('id');
  const user = findUserById(userId);

  if (!user) {
    document.getElementById('detailsTable').hidden = true;
    showStatus(document.getElementById('detailsStatus'), 'User not found.');
    return;
  }

  for (const field of ['name', 'email', 'role', 'status']) {
    document.getElementById(field).textContent = user[field];
  }
}

if (requireLogin()) {
  showUserDetails();
}
