// main.js — Full-stack connection using Axios
// Ensure your FastAPI backend is running on http://127.0.0.1:8000

const API_URL = "http://127.0.0.1:8000/api";
const LS_SESSION = 'br_session';

function qs(sel) { return document.querySelector(sel) }
function escapeHtml(s) { return String(s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c])) }

// --- Session Management ---
function getSession() {
  const raw = localStorage.getItem(LS_SESSION);
  return raw ? JSON.parse(raw) : null;
}
function setSession(user) { localStorage.setItem(LS_SESSION, JSON.stringify(user)); }
function clearSession() { localStorage.removeItem(LS_SESSION); }

// --- Navigation/UI ---
function tweakNavLinks() {
  const sess = getSession();
  const navProfile = qs('#nav-profile');
  const navLogin = qs('#nav-login');
  const navSignup = qs('#nav-signup');

  // Show/Hide links based on session state
  if (navProfile) navProfile.style.display = sess ? 'inline' : 'none';
  if (navLogin) navLogin.style.display = sess ? 'none' : 'inline';
  if (navSignup) navSignup.style.display = sess ? 'none' : 'inline';
}

// --- Auth Handlers (Axios) ---

async function handleSignup() {
  const form = qs('#signupForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userData = {
      name: qs('#signupName').value,
      email: qs('#signupEmail').value,
      password: qs('#signupPassword').value
    };

    try {
      // POST to /api/signup
      const res = await axios.post(`${API_URL}/signup`, userData);
      setSession(res.data);
      alert("Signup successful! Welcome to ShineNet.");
      window.location.href = '../index.html';
    } catch (err) {
      alert("Signup failed: " + (err.response?.data?.detail || "Network Error"));
    }
  });
}

async function handleLogin() {
  const form = qs('#loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const credentials = {
      email: qs('#loginEmail').value,
      password: qs('#loginPassword').value
    };

    try {
      // POST to /api/login
      const res = await axios.post(`${API_URL}/login`, credentials);
      setSession(res.data);
      window.location.href = '../index.html';
    } catch (err) {
      alert("Login failed. Invalid credentials.");
    }
  });
}

// --- Post Handlers (Axios) ---

async function renderPosts(targetContainerId = '#postsContainer', filterUserId = null) {
  const container = qs(targetContainerId);
  if (!container) return;
  const sess = getSession();

  try {
    // GET all posts from /api/posts
    const response = await axios.get(`${API_URL}/posts`);
    let posts = response.data;
    
    // Filter for profile page
    if (filterUserId) {
        posts = posts.filter(p => p.userId === filterUserId);
    }

    container.innerHTML = '';

    posts.forEach(p => {
      const isOwner = sess && sess.id === p.userId;
      const el = document.createElement('div');
      el.className = 'card insta-post';
      
      const createdDate = new Date(p.created).toLocaleString();

      el.innerHTML = `
        <div class="insta-header">
          <div class="insta-user">
            <span class="username">${escapeHtml(p.userName)}</span>
          </div>
          ${isOwner ? `
            <button class="btn-delete" onclick="deletePost(${p.id})">Delete</button>
          ` : ''}
        </div>
        <div class="insta-caption">${escapeHtml(p.content)}</div>
        <div class="insta-time">${createdDate}</div>
      `;
      container.appendChild(el);
    });

  } catch (err) {
    console.error("Error loading posts:", err);
    container.innerHTML = '<p class="hint">Could not load posts from the server. Is the backend running?</p>';
  }
}

async function handleCreatePost() {
  const btn = qs('#btnPost');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const sess = getSession();
    const postContent = qs('#postContent');
    const text = postContent.value.trim();
    
    if (!sess) return alert("Please login to post.");
    if (!text) return;

    try {
      // POST to /api/posts
      await axios.post(`${API_URL}/posts`, {
        content: text,
        userId: sess.id,
        userName: sess.name
      });
      postContent.value = '';
      renderPosts(); // Refresh the feed
    } catch (err) {
      alert("Failed to create post.");
      console.error(err);
    }
  });
}

async function deletePost(postId) {
  const sess = getSession();
  if (!sess) return alert("You must be logged in.");
  if (!confirm("Are you sure you want to delete this post?")) return;

  try {
    // DELETE to /api/posts/{post_id}?userId={sess.id}
    await axios.delete(`${API_URL}/posts/${postId}?userId=${sess.id}`);
    
    // Refresh the appropriate view
    if (qs('#profilePosts')) {
        renderProfile();
    } else {
        renderPosts();
    }
  } catch (err) {
    alert(err.response?.data?.detail || "Could not delete post.");
  }
}


// --- Profile Page Logic ---
function renderProfile() {
  const profileNameEl = qs('#profileName');
  if (!profileNameEl) return; // Not on the profile page

  const sess = getSession();
  if (!sess) {
    alert('Please login to see your profile.');
    window.location.href = 'login.html';
    return;
  }

  // Display user details
  profileNameEl.textContent = sess.name;
  qs('#profileEmail').textContent = sess.email;

  // Render only the current user's posts
  renderPosts('#profilePosts', sess.id);

  // Logout button handler
  const logout = qs('#logoutBtn');
  if (logout) {
    logout.addEventListener('click', () => {
      clearSession();
      window.location.href = 'login.html';
    });
  }
}


// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  // Global actions
  tweakNavLinks();

  // Page-specific handlers
  handleSignup();
  handleLogin();
  handleCreatePost();
  
  // Render feed on index.html or feed.html
  if (qs('#postsContainer')) {
    renderPosts();
  }
  
  // Render profile on profile.html
  renderProfile();
});