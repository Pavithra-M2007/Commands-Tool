// Authentication Module - CyberTools
// Manages user authentication and session state using localStorage

/**
 * Get the currently logged-in user
 * @returns {string|null} Username or null if not logged in
 */
function getCurrentUser() {
  return localStorage.getItem('ct_session_v1');
}

/**
 * Check if user is authenticated and redirect if not
 * @param {boolean} redirectIfMissing - Whether to redirect to login if not authenticated
 * @returns {string|null} Current username or null
 */
function requireAuth(redirectIfMissing = true) {
  const user = getCurrentUser();
  if (!user && redirectIfMissing) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

/**
 * Log out the current user and redirect to login
 */
function logout() {
  localStorage.removeItem('ct_session_v1');
  window.location.href = 'index.html';
}

/**
 * Register a new user
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {boolean} Success status
 */
function registerUser(username, password) {
  const users = JSON.parse(localStorage.getItem('ct_users_v1') || '{}');
  
  if (users[username]) {
    return false; // User already exists
  }
  
  users[username] = { password };
  localStorage.setItem('ct_users_v1', JSON.stringify(users));
  return true;
}

/**
 * Login a user
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {boolean} Success status
 */
function loginUser(username, password) {
  const users = JSON.parse(localStorage.getItem('ct_users_v1') || '{}');
  
  if (users[username] && users[username].password === password) {
    localStorage.setItem('ct_session_v1', username);
    return true;
  }
  
  return false;
}
