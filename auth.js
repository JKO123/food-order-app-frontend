// ---------------------------------------------------------------
// auth.js — handles login form validation and a simulated AJAX
// authentication request (no page reload).
//
// In production, replace `fakeLoginRequest()` with a real fetch()
// call to your backend's /api/login endpoint. The surrounding
// validation, error handling, and redirect logic stay the same.
// ---------------------------------------------------------------

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const statusEl = document.getElementById('auth-status');
const loginBtn = document.getElementById('login-btn');

function setFieldError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (message) {
    field.classList.add('has-error');
    error.textContent = message;
  } else {
    field.classList.remove('has-error');
    error.textContent = '';
  }
}

function validateEmail(value) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value.trim()) return 'Email is required.';
  if (!pattern.test(value)) return 'Enter a valid email address.';
  return '';
}

function validatePassword(value) {
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

// Simulated AJAX call. Returns a Promise, just like fetch() would,
// so swapping in a real network request later requires no changes
// to the calling code below.
function fakeLoginRequest(email, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (password.length >= 6) {
        resolve({ ok: true, user: { email } });
      } else {
        reject(new Error('Invalid email or password.'));
      }
    }, 700); // simulated network latency
  });
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // stop full-page submit/reload

  const emailError = validateEmail(emailInput.value);
  const passwordError = validatePassword(passwordInput.value);

  setFieldError('email-field', 'email-error', emailError);
  setFieldError('password-field', 'password-error', passwordError);

  if (emailError || passwordError) {
    statusEl.textContent = '';
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = 'Logging in…';
  statusEl.className = 'auth-status';
  statusEl.textContent = '';

  try {
    // Real implementation would look like:
    // const res = await fetch('/api/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email: emailInput.value, password: passwordInput.value })
    // });
    // if (!res.ok) throw new Error('Invalid email or password.');
    // const data = await res.json();

    const data = await fakeLoginRequest(emailInput.value, passwordInput.value);

    statusEl.classList.add('success');
    statusEl.textContent = 'Login successful — redirecting…';
    sessionStorage.setItem('quickbite_user', JSON.stringify(data.user));

    setTimeout(() => {
      window.location.href = 'menu.html';
    }, 500);
  } catch (err) {
    statusEl.classList.add('error');
    statusEl.textContent = err.message || 'Something went wrong. Please try again.';
    loginBtn.disabled = false;
    loginBtn.textContent = 'Log in';
  }
});

// Clear inline errors when the user starts fixing a field
emailInput.addEventListener('input', () => setFieldError('email-field', 'email-error', ''));
passwordInput.addEventListener('input', () => setFieldError('password-field', 'password-error', ''));
