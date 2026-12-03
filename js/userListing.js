'use strict';

const currentUser = requireLogin();
const userTableBody = document.getElementById('userTableBody');
const listStatus = document.getElementById('listStatus');

function createCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

function createLink(text, href, label) {
  const link = document.createElement('a');
  link.textContent = text;
  link.href = href;
  link.setAttribute('aria-label', label);
  return link;
}

function createActions(user) {
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(createLink('View', `userDetails.html?id=${user.id}`, `View ${user.name}`));

  // Admins can edit anyone; regular users can edit only themselves.
  if (isAdmin(currentUser) || user.id === currentUser.id) {
    actions.append(createLink('Edit', `editUser.html?id=${user.id}`, `Edit ${user.name}`));
  }

  // Only admins can delete, and never their own account.
  if (isAdmin(currentUser) && user.id !== currentUser.id) {
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'link-btn link-btn--danger';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete ${user.name}`);
    deleteButton.addEventListener('click', () => deleteUser(user));
    actions.append(deleteButton);
  }

  const cell = document.createElement('td');
  cell.append(actions);
  return cell;
}

function renderUsers() {
  const users = getUsers();
  userTableBody.replaceChildren();

  if (users.length === 0) {
    const row = document.createElement('tr');
    const cell = createCell('No users found.');
    cell.colSpan = 6;
    cell.className = 'empty';
    row.append(cell);
    userTableBody.append(row);
    return;
  }

  for (const user of users) {
    const row = document.createElement('tr');
    row.append(
      createCell(user.id),
      createCell(user.name),
      createCell(user.email),
      createCell(user.role),
      createCell(user.status),
      createActions(user),
    );
    userTableBody.append(row);
  }
}

function deleteUser(user) {
  if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
  saveUsers(getUsers().filter((u) => u.id !== user.id));
  showStatus(listStatus, `${user.name} was deleted.`, 'success');
  renderUsers();
}

if (currentUser) {
  document.getElementById('welcome').textContent = `Logged in as ${currentUser.name} (${currentUser.role})`;
  document.getElementById('logoutButton').addEventListener('click', () => {
    logout();
    window.location.href = '../index.html';
  });
  renderUsers();
}
