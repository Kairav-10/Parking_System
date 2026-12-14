// Logic for the Sign Up Page

const signupForm = document.getElementById('signup-form');
const roleSelect = document.getElementById('new-role');
const usernameInput = document.getElementById('new-username');
const passwordInput = document.getElementById('new-password');
const messageBoard = document.getElementById('signup-message');

function showMessage(text, isError) {
    messageBoard.textContent = text;
    messageBoard.className = 'message-board'; // Reset classes
    
    if (isError) {
        messageBoard.classList.add('error-message');
    } else {
        messageBoard.classList.add('success-message');
    }
}

signupForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Stop normal form submission

    const role = roleSelect.value;
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!role) {
        showMessage("Please select a role.", true);
        return;
    }

    if (username === "" || password === "") {
        showMessage("Please fill out all fields.", true);
        return;
    }

    // 1. Get existing users from localStorage, or create an empty array if there are none
    // localStorage saves data permanently in the user's browser until they clear it!
    let savedUsers = JSON.parse(localStorage.getItem('parkingSystemUsers')) || [];

    // 2. Check if a user with this exact username and role already exists
    const userExists = savedUsers.some(user => user.username === username && user.role === role);
    
    if (userExists) {
        showMessage("This username is already taken for this role! Choose another.", true);
        return;
    }

    // 3. Create a new user object
    const newUser = {
        role: role,
        username: username,
        password: password
    };

    // 4. Add the new user to our list of users
    savedUsers.push(newUser);

    // 5. Save the updated list back into localStorage
    // We have to use JSON.stringify because localStorage can only hold plain text strings
    localStorage.setItem('parkingSystemUsers', JSON.stringify(savedUsers));

    // Success!
    showMessage("Account created successfully! Redirecting to login...", false);

    // Send them to the login page after 1.5 seconds
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
});
