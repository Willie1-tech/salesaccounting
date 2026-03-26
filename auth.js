// Description: This file contains the code for login and signup page.

const authFormComponent = {
  loginForm: document.getElementById("loginForm"),
  signupForm: document.getElementById("signupForm"),

  emailInput: document.getElementById("email"),
  usernameInput: document.getElementById("username"),
  passwordInput: document.getElementById("password"),
  confirmPasswordInput: document.getElementById("confirmPassword"),
  remember: document.getElementById("Remember"),
  term: document.getElementById("term"),
};

const validateFunction = {
  email: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email) || email === "" ? "" : "Invalid email format!";
  },
  username: (username) => {
    const regex = /^[a-zA-Z0-9_]+$/;
    if (username === "") {
      return "";
    } else if (!regex.test(username)) {
      return "Username can only contain letters, numbers and _";
    } else if (username.length < 6 || username.length > 20) {
      return "Username must be between 6 and 20 characters!";
    }
  },
  password: (password) => {
    return password.length > 6 || password === ""
      ? ""
      : "Password must be at least 6 characters!";
  },
  confirmPassword: (password, confirmPassword) => {
    password === confirmPassword || confirmPassword === ""
      ? ""
      : "Password does not match!";
  },
};

function presentError(errorMsg, message, input) {
  if (errorMsg) {
    errorMsg.textContent = message;
    errorMsg.style.display = "block";
  }
  if (input) {
    input.closest(".form-group").style.border = "1px solid red";
    input.closest(".form-group").style.boxShadow = "0 0 4px 1px red";
    input.focus();
  }
}

// hide error message when click input
function hideError(errorMsg, input) {
  if (errorMsg) {
    errorMsg.style.display = "none";
  }
  if (input) {
    input.closest(".form-group").style.border = "";
    input.closest(".form-group").style.boxShadow = "";
  }
}

function validateForm(input, idError) {
  let errorMsg = document.getElementById(idError);
  if (!input || !errorMsg) return;

  input.addEventListener("input", () => hideError(errorMsg, input));

  input.addEventListener("blur", () => {
    const value = input.value;
    let message = "";

    switch (input.id) {
      case "email":
        message = validateFunction.email(value);
        break;
      case "username":
        message = validateFunction.username(value);
        break;
      case "password":
        message = validateFunction.password(value);
        break;
      case "confirmPassword":
        message = validateFunction.confirmPassword(
          authFormComponent.passwordInput.value,
          value
        );
        break;
    }
    console.log(message);
    if (message) {
      presentError(errorMsg, message, input);
    } else {
      hideError(errorMsg, input);
    }
  });
}

const passwordInput = document.getElementById("password");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const confirmPasswordInput = document.getElementById("confirmPassword");

// localStorage helpers for users (persists across sessions)
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('users') || '[]');
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users || []));
}

function setCurrentUser(user) {
  sessionStorage.setItem('currentUser', JSON.stringify(user));
}

function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem('currentUser') || 'null');
  } catch (e) {
    return null;
  }
}

// Login handler — uses sessionStorage users
if (authFormComponent.loginForm) {
  authFormComponent.loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const { usernameInput, passwordInput, remember } = authFormComponent;

    const username = usernameInput.value.trim();
    const password = passwordInput.value || '';
    const users = getUsers();
    const user = users.find(u => u.username === username);
    const errorMsg = document.getElementById('errorValid');

    if (!user || user.password !== btoa(password)) {
      presentError(errorMsg, '', usernameInput);
      presentError(errorMsg, 'Invalid username or password!', passwordInput);
      return;
    }

    // Successful login
    setCurrentUser({ username: user.username, role: user.role || 'user' });
    
    // Save to localStorage
    localStorage.setItem('username', username);
    localStorage.setItem('email', user.email || '');
    localStorage.setItem('password', password);
    
    if (remember && remember.checked) {
      sessionStorage.setItem('rememberedUsername', user.username);
    } else {
      sessionStorage.removeItem('rememberedUsername');
    }

    // Redirect to index or refresh page
    window.location.replace('index.html');
  });

  // Prefill username if remembered
  document.addEventListener('DOMContentLoaded', function () {
    try {
      const remembered = sessionStorage.getItem('rememberedUsername');
      if (remembered && authFormComponent.usernameInput) {
        authFormComponent.usernameInput.value = remembered;
      }
    } catch (e) {
      // ignore
    }
  });
}

if (authFormComponent.signupForm) {
  authFormComponent.signupForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const {
      emailInput,
      usernameInput,
      passwordInput,
      confirmPasswordInput,
      remember,
      term,
    } = authFormComponent;

    const errorTerm = document.getElementById('errorTerm');
    if (!term || !term.checked) {
      presentError(errorTerm, 'Please accept the terms!');
      return;
    }

    const email = (emailInput && emailInput.value || '').trim();
    const username = (usernameInput && usernameInput.value || '').trim();
    const password = (passwordInput && passwordInput.value) || '';
    const confirm = (confirmPasswordInput && confirmPasswordInput.value) || '';

    // Basic validation
    if (!email) {
      presentError(document.getElementById('errorEmail'), 'Email is required', emailInput);
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      presentError(document.getElementById('errorEmail'), 'Invalid email format', emailInput);
      return;
    }
    
    if (!username) {
      presentError(document.getElementById('errorUsername'), 'Username is required', usernameInput);
      return;
    }
    if (password.length < 6) {
      presentError(document.getElementById('errorPassword'), 'Password must be at least 6 characters', passwordInput);
      return;
    }
    if (password !== confirm) {
      presentError(document.getElementById('errorMsg'), 'Password does not match', confirmPasswordInput);
      return;
    }

    const users = getUsers();
    if (users.find(u => u.username === username)) {
      presentError(document.getElementById('errorUsername'), 'Username already exists', usernameInput);
      return;
    }
    if (email && users.find(u => u.email === email)) {
      presentError(document.getElementById('errorEmail'), 'Email already in use', emailInput);
      return;
    }

    // Create user — first user becomes admin
    const role = users.length === 0 ? 'admin' : 'user';
    const newUser = {
      id: Date.now(),
      email,
      username,
      password: btoa(password),
      role,
      created: new Date().toISOString(),
    };
    users.push(newUser);
    saveUsers(users);

    // Generate a 6-character alphanumeric verification code and "send" via mailto (client-side)
    function genVerificationCode(len = 6){
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let out = '';
      for(let i=0;i<len;i++) out += chars.charAt(Math.floor(Math.random()*chars.length));
      return out;
    }

    const verificationCode = genVerificationCode(6);
    try{
      const store = JSON.parse(sessionStorage.getItem('verificationCodes') || '{}');
      store[email] = { code: verificationCode, username: username, created: Date.now() };
      sessionStorage.setItem('verificationCodes', JSON.stringify(store));
      
      // Also store in localStorage for persistence
      const localStore = JSON.parse(localStorage.getItem('verificationCodes') || '{}');
      localStore[email] = store[email];
      localStorage.setItem('verificationCodes', JSON.stringify(localStore));
    }catch(e){}

    // If email provided, open user's mail client with a prefilled message. This is the best client-side option
    if(email){
      try{
        const subject = encodeURIComponent('Your verification code');
        const body = encodeURIComponent(`Hello ${username},\n\nThank you for registering. Your verification code is: ${verificationCode}\n\nIf you did not request this, ignore this message.`);
        const mailto = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
        // open in a new window which will hand off to the mail client
        window.open(mailto);
      }catch(e){ }
    }

    // Auto-login after signup
    setCurrentUser({ username: newUser.username, role: newUser.role });
    
    // Save to localStorage
    localStorage.setItem('username', username);
    localStorage.setItem('email', email);
    localStorage.setItem('password', password);
    
    if (remember && remember.checked) {
      sessionStorage.setItem('rememberedUsername', newUser.username);
    }

    window.location.replace('index.html');
  });

  // hide term error on change
  const termEl = document.getElementById('term');
  if (termEl) termEl.addEventListener('change', () => hideError(document.getElementById('errorTerm')));
}

// Deprecated helper: kept for compatibility
function authenticateUser(username, password) {
  const users = getUsers();
  const user = users.find(u => u.username === (username || '').trim());
  if (!user) return false;
  return user.password === btoa(password || '');
}

[authFormComponent.usernameInput, authFormComponent.passwordInput].forEach((input) => {
  if (!input) return;
  input.addEventListener('click', () => {
    const err = document.getElementById('errorValid');
    hideError(err, input);
  });
});

validateForm(authFormComponent.emailInput, "errorEmail");
validateForm(authFormComponent.usernameInput, "errorUsername");
validateForm(authFormComponent.passwordInput, "errorPassword");
validateForm(authFormComponent.confirmPasswordInput, "errorMsg");

const showPassword = document.querySelectorAll("#toggleIcon");

showPassword.forEach((icon) => {
  icon.addEventListener("click", () => {
    const targetInput = document.getElementById(
      icon.getAttribute("data-target")
    );

    const isPassword = targetInput.type === "password";
    targetInput.type = isPassword ? "text" : "password";

    icon.style.opacity = 0;
    setTimeout(() => {
      icon.classList.toggle("fa-eye", isPassword);
      icon.classList.toggle("fa-eye-slash", !isPassword);
      icon.style.opacity = 1;
    }, 100);
  });
});
