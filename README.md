# User Management

A small multi-page user management app built with plain HTML, CSS and JavaScript.
Users can register, log in, view the list of users, view and edit user details,
change their password and (as an admin) delete users. All data is stored in the
browser's `localStorage`, so there is no server or database.

> **Demo only:** this is a client-side learning project, not real authentication.
> See [Known limitations](#known-limitations).

## Features

- **Registration** with validation: required fields, email format, password rules
  (8+ characters with a letter, a number and a special character), matching
  confirmation, and no duplicate emails.
- **Login / logout** using a per-tab session (`sessionStorage`). The user list,
  details and edit pages redirect to the login page when nobody is logged in.
- **User list** showing ID, name, email, role and status, with View / Edit / Delete actions.
- **Roles:**
  - *Admins* can edit any user (including role and status) and delete other users.
  - *Regular users* can view everyone but edit only their own name and email.
- **User details** page.
- **Change password** (requires email and current password).
- **Hashed passwords:** passwords are salted and hashed with SHA-256 via the
  Web Crypto API before being saved. Accounts created by older versions of the
  app (plain-text passwords) are upgraded automatically on their next login.
- Accessible forms: labelled inputs, inline error messages linked with
  `aria-describedby`, `aria-live` status messages, visible keyboard focus.
- Responsive layout that works on phones and desktops.

## Tech used

- HTML5 (semantic markup)
- CSS3 (custom properties, flexbox, grid)
- JavaScript (ES2020+, no frameworks or build step)
- Web Storage API (`localStorage`, `sessionStorage`) and Web Crypto API

## Project structure

```
User-Management/
├── index.html              # Login page (entry point)
├── pages/
│   ├── registration.html
│   ├── userListing.html
│   ├── userDetails.html
│   ├── editUser.html
│   └── changePassword.html
├── js/
│   ├── common.js           # Shared: storage, hashing, session, validation helpers
│   ├── login.js
│   ├── registration.js
│   ├── userListing.js
│   ├── userDetails.js
│   ├── editUser.js
│   └── changePassword.js
└── css/
    └── styles.css          # Shared styles for every page
```

## How to run

No installation is needed.

- **Option 1:** open `index.html` in a modern browser.
- **Option 2:** serve the folder locally (recommended), for example:

  ```bash
  npx serve .
  ```

  then open the URL it prints.

Start by creating an account on the registration page. Choose the **Admin**
role if you want to try editing and deleting other users.

## Known limitations

- **Not secure authentication.** Everything runs in the browser. Anyone with
  access to the browser can open DevTools, read or change `localStorage`, and
  give themselves any role. Hashing the passwords only avoids storing them as
  plain text; it does not make this a safe login system. Real apps must verify
  passwords on a server using a slow password hash (e.g. bcrypt or Argon2).
- Data is stored per browser and per device; clearing site data deletes all users.
- Anyone can register as an admin (there is no approval step).
- The "Change password" page asks for the current password instead of offering
  a real "forgot password" reset (that would need email and a server).

## Next steps

- Move users and authentication to a small backend (e.g. Node.js + a database).
- Block log in for users whose status is "inactive".
- Add search, sorting and pagination to the user list.
- Add automated tests (e.g. Playwright) for the main flows.
