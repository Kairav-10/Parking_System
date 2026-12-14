// Logic for the Login Page

// 1. Get references to the form elements
const loginForm = document.getElementById('login-form');
const roleSelect = document.getElementById('role');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const messageBoard = document.getElementById('login-message');

// 2. We no longer use hardcoded fake passwords!
// Instead, we will grab the users that have signed up and saved their info 
// in the browser's localStorage.

// 3. A helper function to show messages
function showMessage(text, isError) {
    messageBoard.textContent = text;
    messageBoard.className = 'message-board'; // Reset classes
    
    if (isError) {
        messageBoard.classList.add('error-message');
    } else {
        messageBoard.classList.add('success-message');
    }
}

// 4. Listen for when the user clicks the "Log In" button
loginForm.addEventListener('submit', function(event) {
    // Prevent the page from refreshing when the form is submitted
    event.preventDefault();
    
    const selectedRole = roleSelect.value;
    const enteredUsername = usernameInput.value.trim();
    const enteredPassword = passwordInput.value;
    
    // Check if they forgot to pick a role
    if (!selectedRole) {
        showMessage("Please select a role first.", true);
        return;
    }

    // --- NEW LOGIC: Check against saved users ---
    // 1. Get the list of registered users from the browser's memory
    // If no one is registered yet, it returns an empty list []
    const savedUsers = JSON.parse(localStorage.getItem('parkingSystemUsers')) || [];

    // 2. Look for a user that matches all three details exactly
    const matchingUser = savedUsers.find(
        (user) => user.role === selectedRole && 
                  user.username === enteredUsername && 
                  user.password === enteredPassword
    );
    
    // Check if we found a match
    if (matchingUser) {
        
        // SUCCESS! 
        showMessage(`Welcome, ${selectedRole}! Redirecting...`, false);
        
        // We will save their role and username so the main page knows who logged in
        // sessionStorage simply saves data while the browser tab is open
        sessionStorage.setItem('loggedInRole', selectedRole);
        sessionStorage.setItem('loggedInUsername', enteredUsername);
        
        // After 1.5 seconds, send them to the main parking system page (index.html)
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        
    } else {
        // ERROR: Wrong username or password
        showMessage("Invalid username or password for the selected role.", true);
    }
});
