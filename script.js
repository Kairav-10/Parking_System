// ADVANCED CAMPUS PARKING SYSTEM LOGIC

// --- A. INITIALIZATION & SESSION ---
const loggedInRole = sessionStorage.getItem('loggedInRole');
const loggedInUsername = sessionStorage.getItem('loggedInUsername') || "DemoUser";

if (!loggedInRole) {
    window.location.href = 'login.html';
}

// Set up default data in localStorage if it doesn't exist
function initDatabase() {
    if (!localStorage.getItem('parkingSlots')) {
        const slots = [];
        // Generate 30 slots (A1, A2... B1, B2...)
        const letters = ['A', 'B', 'C'];
        for (let l of letters) {
            for (let i = 1; i <= 10; i++) {
                slots.push({
                    id: `${l}${i}`,
                    status: 'Available', // Available, Booked, Occupied
                    bookedBy: null,
                    checkInTime: null
                });
            }
        }
        localStorage.setItem('parkingSlots', JSON.stringify(slots));
    }
    
    if (!localStorage.getItem('parkingSettings')) {
        localStorage.setItem('parkingSettings', JSON.stringify({ hourlyRate: 5.0 }));
    }
    if (!localStorage.getItem('parkingRevenue')) {
        localStorage.setItem('parkingRevenue', '0');
    }
    if (!localStorage.getItem('parkingHistory')) {
        localStorage.setItem('parkingHistory', JSON.stringify([]));
    }
}
initDatabase();

// --- B. DOM ELEMENTS ---
// Role and Dashboards
const roleDisplay = document.getElementById('role-display');
const msgBoard = document.getElementById('message-board');
const msgText = document.getElementById('message-text');
const grid = document.getElementById('parking-grid');
const userDashboard = document.getElementById('user-dashboard');
const staffDashboard = document.getElementById('staff-dashboard');
const adminDashboard = document.getElementById('admin-dashboard');

// Admin Elements
const elTotalRevenue = document.getElementById('total-revenue');
const elCurrentRate = document.getElementById('current-rate');
const inputNewRate = document.getElementById('new-rate-input');
const tbodyHistory = document.getElementById('history-tbody');

// Modal Elements
const modal = document.getElementById('checkout-modal');
const modalSlotId = document.getElementById('modal-slot-id');
const modalUser = document.getElementById('modal-user');
const modalDuration = document.getElementById('modal-duration');
const modalBill = document.getElementById('modal-bill');
let currentCheckOutSlotId = null; // Memory for modal

// --- C. HELPER FUNCTIONS ---
function showMsg(text, isError) {
    msgText.textContent = text;
    msgBoard.className = 'message-board';
    msgBoard.classList.add(isError ? 'error-msg' : 'success-msg');
    setTimeout(() => msgBoard.classList.add('hidden'), 3000);
}

function getSlots() { return JSON.parse(localStorage.getItem('parkingSlots')); }
function saveSlots(slots) { localStorage.setItem('parkingSlots', JSON.stringify(slots)); }

// --- D. CORE RENDER FUNCTION ---
function renderUI() {
    const slots = getSlots();
    const settings = JSON.parse(localStorage.getItem('parkingSettings'));
    const revenue = parseFloat(localStorage.getItem('parkingRevenue'));
    const history = JSON.parse(localStorage.getItem('parkingHistory'));

    // 1. Setup Header based on Role
    roleDisplay.textContent = `Logged in as: ${loggedInRole.toUpperCase()} (${loggedInUsername})`;
    
    // Hide all panels
    userDashboard.classList.add('hidden');
    staffDashboard.classList.add('hidden');
    adminDashboard.classList.add('hidden');

    // Show correct panel and populate data
    // ALL roles can now see their own bookings!
    renderUserBooking(slots);
    
    if (loggedInRole === 'user') {
        userDashboard.classList.remove('hidden');
    } else if (loggedInRole === 'staff') {
        staffDashboard.classList.remove('hidden');
        renderStaffLiveTable(slots);
    } else if (loggedInRole === 'admin') {
        adminDashboard.classList.remove('hidden');
        elTotalRevenue.textContent = `$${revenue.toFixed(2)}`;
        elCurrentRate.textContent = `$${settings.hourlyRate.toFixed(2)}`;
        inputNewRate.value = settings.hourlyRate;
        renderHistoryTable(history);
    }

    // 2. Render Parking Grid
    grid.innerHTML = ''; // clear
    slots.forEach(slot => {
        const div = document.createElement('div');
        div.className = `slot ${slot.status}`;
        if (slot.bookedBy === loggedInUsername) div.classList.add('my-slot');
        div.textContent = slot.id;
        
        // Add click events based on role and slot status
        div.addEventListener('click', () => handleSlotClick(slot));
        grid.appendChild(div);
    });
}

// --- E. ROLE-SPECIFIC LOGIC ---

// What happens when you click a slot?
function handleSlotClick(slot) {
    if (loggedInRole === 'user' || loggedInRole === 'admin') {
        // Users & Admins can book available slots
        if (slot.status === 'Available') bookSlot(slot.id);
        // And they can see if it's their own parked car
        else if (slot.status === 'Occupied' && slot.bookedBy === loggedInUsername) showMsg("Your car is safely parked here. See staff to check out.", false);
        // But they can't touch other people's cars or check out themselves
        else showMsg("This slot is occupied by someone else.", true);
    } 
    else if (loggedInRole === 'staff') {
        // Staff can book available slots for themselves too
        if (slot.status === 'Available') {
             if (confirm("Do you want to park your OWN car here?")) {
                 bookSlot(slot.id);
             }
        }
        // Staff check out occupied slots
        else if (slot.status === 'Occupied') {
             // If a staff clicks their OWN car, they can still check it out through the modal
             openCheckOutModal(slot.id);
        }
    }
}

// USER: Book a slot (Directly Checks-In)
function bookSlot(slotId) {
    const slots = getSlots();
    
    // Check if user already has a booking (Admins and Staff can book multiple)
    if (loggedInRole === 'user') {
        if (slots.some(s => s.bookedBy === loggedInUsername)) {
            showMsg("You have already parked a car! Check out first.", true);
            return;
        }
    }

    const index = slots.findIndex(s => s.id === slotId);
    slots[index].status = 'Occupied';
    slots[index].bookedBy = loggedInUsername;
    slots[index].checkInTime = Date.now(); // Start the billing clock instantly!
    saveSlots(slots);
    showMsg(`Successfully parked in slot ${slotId}!`, false);
    renderUI();
}

// USER/STAFF/ADMIN: Show their current booking and check-in time in their dashboard
function renderUserBooking(slots) {
    // Determine which info box to update based on role
    let userInfoBox;
    if (loggedInRole === 'user') userInfoBox = document.getElementById('user-booking-info');
    else if (loggedInRole === 'staff') userInfoBox = document.getElementById('staff-booking-info');
    else if (loggedInRole === 'admin') userInfoBox = document.getElementById('admin-booking-info');
    
    if(!userInfoBox) return; // safety check
    
    // Find ALL slots booked by this user, not just the first one
    const mySlots = slots.filter(s => s.bookedBy === loggedInUsername);
    
    if (mySlots.length > 0) {
        let htmlContent = '<h3>Your Parked Vehicles</h3><div style="display:flex; flex-direction:column; gap:15px; margin-top:10px;">';
        
        const settings = JSON.parse(localStorage.getItem('parkingSettings'));
        const now = Date.now();

        mySlots.forEach(mySlot => {
            const timeString = new Date(mySlot.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            // Calculate Current Accrued Bill
            const billableHours = Math.max(1, Math.ceil((now - mySlot.checkInTime) / 3600000));
            const currentBill = billableHours * settings.hourlyRate;
            
            htmlContent += `
                <div style="background-color: #ecf0f1; padding: 15px; border-radius: 8px; border-left: 4px solid #2ecc71;">
                    <p style="margin:0 0 5px 0;"><strong>Slot:</strong> ${mySlot.id} | <span class="occupied">${mySlot.status}</span></p>
                    <p style="margin:0 0 5px 0;"><strong>Check-In Time:</strong> ${timeString}</p>
                    <p style="margin:0 0 5px 0; font-size:1.1em;"><strong>Current Bill:</strong> <span class="money" style="font-size:1em;">$${currentBill.toFixed(2)}</span></p>
                    <p class="hint" style="margin:0 0 10px 0;">(Rate: $${settings.hourlyRate}/hr. Minimum 1 hour charge.)</p>
                    <button onclick="selfCheckOut('${mySlot.id}')" class="btn-primary" style="font-size: 0.8em; padding: 6px 12px;">Check Out & Pay $${currentBill.toFixed(2)}</button>
                </div>
            `;
        });
        
        htmlContent += '</div>';
        userInfoBox.innerHTML = htmlContent;
    } else {
        userInfoBox.innerHTML = `
            <p>You have no current bookings.</p>
            <p class="hint">Click on any <strong style="color:#27ae60">Available</strong> spot in the grid to park a car.</p>
        `;
    }
}

// NEW FUNCTION: Allow ANY user to checkout their OWN car directly.
window.selfCheckOut = function(slotId) {
    if(confirm("Are you sure you want to Check-Out and pay the bill now?")) {
        const slots = getSlots();
        const slotIndex = slots.findIndex(s => s.id === slotId);
        const slot = slots[slotIndex];
        const settings = JSON.parse(localStorage.getItem('parkingSettings'));
        
        // Calculate Bill
        const billableHours = Math.max(1, Math.ceil((Date.now() - slot.checkInTime) / 3600000));
        const totalBill = billableHours * settings.hourlyRate;
        
        // 1. Update Revenue
        let revenue = parseFloat(localStorage.getItem('parkingRevenue'));
        revenue += totalBill;
        localStorage.setItem('parkingRevenue', revenue.toString());

        // 2. Add to History Log
        const history = JSON.parse(localStorage.getItem('parkingHistory'));
        history.push({
            slotId: slot.id,
            username: slot.bookedBy,
            checkInDate: new Date(slot.checkInTime).toLocaleString(),
            checkOutDate: new Date().toLocaleString(),
            amountPaid: totalBill.toFixed(2)
        });
        localStorage.setItem('parkingHistory', JSON.stringify(history));

        // 3. Reset Slot
        slots[slotIndex].status = 'Available';
        slots[slotIndex].bookedBy = null;
        slots[slotIndex].checkInTime = null;
        saveSlots(slots);

        showMsg(`You have successfully checked out. Total paid: $${totalBill.toFixed(2)}.`, false);
        renderUI();
    }
}

// STAFF: Render the live active parking table
function renderStaffLiveTable(slots) {
    const tbody = document.getElementById('staff-live-tbody');
    if(!tbody) return;
    
    tbody.innerHTML = '';
    
    // Get all occupied slots
    const occupiedSlots = slots.filter(s => s.status === 'Occupied');
    
    if (occupiedSlots.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#7f8c8d;">No cars are currently parked.</td></tr>`;
        return;
    }
    
    const now = Date.now();
    
    occupiedSlots.forEach(slot => {
        const timeString = new Date(slot.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Calculate how long it's been parked here (roughly)
        const diffMs = now - slot.checkInTime;
        const diffMins = Math.floor(diffMs / 60000);
        let durationText = `${diffMins} mins`;
        if (diffMins > 60) {
            durationText = `${Math.floor(diffMins/60)} hrs ${diffMins%60} mins`;
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${slot.id}</strong></td>
            <td>${slot.bookedBy}</td>
            <td class="hint">${timeString}</td>
            <td class="hint">${durationText} (<button onclick="openCheckOutModal('${slot.id}')" style="background:none; border:none; color:#3498db; cursor:pointer; text-decoration:underline;">Checkout</button>)</td>
        `;
        tbody.appendChild(tr);
    });
}

// STAFF: Check Out (Opens Modal)
function openCheckOutModal(slotId) {
    const slots = getSlots();
    const slot = slots.find(s => s.id === slotId);
    const settings = JSON.parse(localStorage.getItem('parkingSettings'));
    
    // Calculate Time Difference
    const now = Date.now();
    const diffMs = now - slot.checkInTime;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    // Logic: Minimum 1 hour charge
    const billableHours = Math.max(1, Math.ceil(diffHours));
    const totalBill = billableHours * settings.hourlyRate;
    
    // Populate Modal
    currentCheckOutSlotId = slotId;
    modalSlotId.textContent = slot.id;
    modalUser.textContent = slot.bookedBy;
    modalDuration.textContent = `${diffHours.toFixed(2)} hours (Billed as ${billableHours} hrs)`;
    modalBill.textContent = `$${totalBill.toFixed(2)}`;
    
    modal.classList.remove('hidden'); // Show Modal
}

// STAFF: Confirm Checkout inside Modal
document.getElementById('btn-confirm-checkout').addEventListener('click', () => {
    const slots = getSlots();
    const slotIndex = slots.findIndex(s => s.id === currentCheckOutSlotId);
    const slot = slots[slotIndex];
    const settings = JSON.parse(localStorage.getItem('parkingSettings'));
    
    // Quick recalc for the record
    const billableHours = Math.max(1, Math.ceil((Date.now() - slot.checkInTime) / 3600000));
    const totalBill = billableHours * settings.hourlyRate;
    
    // 1. Update Revenue
    let revenue = parseFloat(localStorage.getItem('parkingRevenue'));
    revenue += totalBill;
    localStorage.setItem('parkingRevenue', revenue.toString());

    // 2. Add to History Log
    const history = JSON.parse(localStorage.getItem('parkingHistory'));
    history.push({
        slotId: slot.id,
        username: slot.bookedBy,
        checkInDate: new Date(slot.checkInTime).toLocaleString(),
        checkOutDate: new Date().toLocaleString(),
        amountPaid: totalBill.toFixed(2)
    });
    localStorage.setItem('parkingHistory', JSON.stringify(history));

    // 3. Reset Slot
    slots[slotIndex].status = 'Available';
    slots[slotIndex].bookedBy = null;
    slots[slotIndex].checkInTime = null;
    saveSlots(slots);

    // 4. Close Modal and refresh
    modal.classList.add('hidden');
    currentCheckOutSlotId = null;
    showMsg(`Checkout complete. Collected $${totalBill.toFixed(2)}.`, false);
    renderUI();
});

// STAFF: Cancel Checkout (Close Modal)
document.getElementById('btn-cancel-checkout').addEventListener('click', () => {
    modal.classList.add('hidden');
    currentCheckOutSlotId = null;
});

// ADMIN: Update Rate
document.getElementById('btn-update-rate').addEventListener('click', () => {
    const newRate = parseFloat(inputNewRate.value);
    if (newRate && newRate >= 1) {
        localStorage.setItem('parkingSettings', JSON.stringify({ hourlyRate: newRate }));
        showMsg("Hourly rate updated successfully!", false);
        renderUI();
    } else {
        showMsg("Please enter a valid rate greater than 0.", true);
    }
});

// ADMIN: Add Slots
document.getElementById('btn-add-slot').addEventListener('click', () => {
    const slots = getSlots();
    const currentCount = slots.length;
    for(let i = 1; i <= 5; i++) {
        slots.push({
            id: `N${currentCount + i}`,
            status: 'Available',
            bookedBy: null,
            checkInTime: null
        });
    }
    saveSlots(slots);
    showMsg("Added 5 new slots!", false);
    renderUI();
});

// ADMIN: Reset Data (Danger)
document.getElementById('btn-reset-system').addEventListener('click', () => {
    if(confirm("DANGER! This will wipe all slots, revenue, and history. Continue?")) {
        localStorage.removeItem('parkingSlots');
        localStorage.removeItem('parkingRevenue');
        localStorage.removeItem('parkingHistory');
        initDatabase();
        renderUI();
        showMsg("System Reset Completely.", false);
    }
});

// ADMIN: Render History Table
function renderHistoryTable(history) {
    tbodyHistory.innerHTML = '';
    
    // Reverse so newest is at the top
    const reversedHistory = [...history].reverse();
    
    if (reversedHistory.length === 0) {
        tbodyHistory.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#7f8c8d;">No history available yet.</td></tr>`;
        return;
    }

    reversedHistory.forEach(record => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${record.slotId}</strong></td>
            <td>${record.username}</td>
            <td class="hint">${record.checkInDate}</td>
            <td class="hint">${record.checkOutDate}</td>
            <td class="money">$${record.amountPaid}</td>
        `;
        tbodyHistory.appendChild(tr);
    });
}

// Logout
document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.removeItem('loggedInRole');
    sessionStorage.removeItem('loggedInUsername'); // We will add this to login page
    window.location.href = 'login.html';
});

// --- F. START THE APP ---
renderUI();
