/*
 * Shared helpers for every page: user storage, password hashing,
 * session handling and form validation.
 *
 * NOTE: This is a client-side demo. All data lives in the browser's
 * localStorage, so it is NOT real authentication or real security.
 */
'use strict';

const USERS_KEY = 'users';
const SESSION_KEY = 'currentUserId';

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
// At least 8 characters with one letter, one digit and one special character.
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
const PASSWORD_HINT =
  'Use at least 8 characters with a letter, a number and one of @ $ ! % * # ? &';

/* ---------- Storage ---------- */

function getUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUserById(id) {
  return getUsers().find((user) => user.id === Number(id));
}

function findUserByEmail(email) {
  const wanted = normalizeEmail(email);
  return getUsers().find((user) => normalizeEmail(user.email) === wanted);
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function nextUserId(users) {
  return users.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0) + 1;
}

/* ---------- Password hashing (Web Crypto SHA-256) ---------- */

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await crypto.subtle.digest('SHA-256', data));
}

/** Returns the fields to store on a user record for a new password. */
async function createPasswordFields(password) {
  const salt = createSalt();
  return { salt, passwordHash: await hashPassword(password, salt) };
}

/**
 * Checks a password against a stored user. Users saved by the old version
 * of this app have a plain-text `password` field; those are upgraded to a
 * salted hash the first time they verify successfully.
 */
async function verifyPassword(user, password) {
  if (user.passwordHash && user.salt) {
    return (await hashPassword(password, user.salt)) === user.passwordHash;
  }
  if (typeof user.password === 'string' && user.password === password) {
    const users = getUsers();
    const stored = users.find((u) => u.id === user.id);
    if (stored) {
      Object.assign(stored, await createPasswordFields(password));
      delete stored.password;
      saveUsers(users);
    }
    return true;
  }
  return false;
}

/* ---------- Session ---------- */

function setCurrentUser(user) {
  sessionStorage.setItem(SESSION_KEY, String(user.id));
}

function getCurrentUser() {
  const id = sessionStorage.getItem(SESSION_KEY);
  return id ? findUserById(id) : undefined;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

/** Sends visitors who are not logged in back to the login page. */
function requireLogin() {
  const user = getCurrentUser();
  if (!user) {
    window.location.replace('../index.html');
  }
  return user;
}

function isAdmin(user) {
  return Boolean(user) && user.role === 'admin';
}

/* ---------- Form helpers ---------- */

/** Shows (or clears, when message is empty) the error under a field. */
function setFieldError(input, message) {
  const error = document.getElementById(`${input.id}Error`);
  if (error) {
    error.textContent = message;
  }
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
  return !message;
}

/** Writes a message into an aria-live status element. */
function showStatus(element, message, type = 'error') {
  element.textContent = message;
  element.classList.remove('status--error', 'status--success');
  if (message) {
    element.classList.add(`status--${type}`);
  }
}

/** Runs every validator (so all errors show at once) and focuses the first invalid field. */
function validateAll(checks) {
  const results = checks.map(([input, validate]) => setFieldError(input, validate(input.value)));
  const firstInvalid = checks.find((_, i) => !results[i]);
  if (firstInvalid) {
    firstInvalid[0].focus();
  }
  return !firstInvalid;
}

/* Validators return an error message, or '' when the value is valid. */

function validateRequired(label) {
  return (value) => (value.trim() === '' ? `${label} is required.` : '');
}

function validateEmail(value) {
  if (value.trim() === '') return 'Email is required.';
  if (!EMAIL_REGEX.test(value.trim())) return 'Please enter a valid email address.';
  return '';
}

function validatePassword(value) {
  if (value === '') return 'Password is required.';
  if (!PASSWORD_REGEX.test(value)) return PASSWORD_HINT;
  return '';
}

function validateMatch(otherInput, label) {
  return (value) => {
    if (value === '') return `${label} is required.`;
    if (value !== otherInput.value) return 'Passwords do not match.';
    return '';
  };
}
