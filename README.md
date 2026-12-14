# Campus Parking System

A campus parking management project featuring an interactive web dashboard (HTML/CSS/JavaScript) and a standalone Python CLI version.

## Features

### Web Dashboard (`index.html`, `login.html`, `signup.html`)
- **Authentication:** Sign up and log in with role-based access (`login.html`, `signup.html`).
- **Live Parking Grid:** View slot statuses (**Available**, **Booked**, **Occupied**) in real time.
- **User Dashboard:** Book available parking slots and view current booking details.
- **Staff Dashboard:** Check out occupied vehicles, view the live parking list, and calculate billing.
- **Admin Dashboard:** Monitor total revenue, update hourly parking rates, add parking slots, reset the system, and view check-out history logs.

### Python CLI (`parking_system.py`)
- Terminal-based campus parking tracker (50 total spots by default).
- Park a car by license plate number, remove a car, view available spots, and list currently parked cars.

## Project Structure

```text
├── index.html          # Main parking dashboard
├── style.css           # Dashboard styles
├── script.js           # Dashboard logic (booking, billing, roles)
├── login.html          # Login page
├── login-style.css     # Login/signup page styles
├── login-script.js     # Login logic
├── signup.html         # Sign-up page
├── signup-script.js    # Sign-up logic
├── parking_system.py   # Standalone Python CLI parking system
├── .gitignore          # Git ignore rules
└── README.md           # Project documentation
```

## How to Run

### Web App
1. Open `login.html` (or `index.html`) directly in any modern web browser.
2. Create an account via `signup.html` and sign in to access the dashboard.

### Python CLI
Make sure Python 3 is installed, then run:
```bash
python parking_system.py
```
