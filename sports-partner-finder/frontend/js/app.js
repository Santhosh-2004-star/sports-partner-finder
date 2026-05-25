// ==================== STORAGE KEYS ====================
const STORAGE_KEYS = {
    USERS: 'sports_partner_users',
    CURRENT_USER: 'sports_partner_current_user',
    PLAY_REQUESTS: 'sports_partner_requests'
};

// ==================== INITIALIZE DEFAULT DATA ====================
function initData() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const defaultUsers = [
            {
                id: 1, name: "John Doe", email: "john@example.com", password: "123456",
                phone: "9876543210", gender: "Male", reliabilityScore: 95,
                preferredGames: [{ gameId: "1", skillLevel: "intermediate" }],
                availability: [], playLocations: ["home", "society_clubhouse"],
                totalMatches: 5, createdAt: new Date().toISOString(),
                homeAddress: "A-123, Green Society, Near City Mall, Delhi - 110001",
                homeLandmark: "Near Water Tank, 3rd Floor",
                homePlayEnabled: true
            },
            {
                id: 2, name: "Jane Smith", email: "jane@example.com", password: "123456",
                phone: "9876543211", gender: "Female", reliabilityScore: 98,
                preferredGames: [{ gameId: "2", skillLevel: "advanced" }, { gameId: "3", skillLevel: "intermediate" }],
                availability: [{ day: "Saturday", timeSlots: ["16:00-18:00", "18:00-20:00"] }],
                playLocations: ["society_clubhouse"], totalMatches: 8, createdAt: new Date().toISOString(),
                homeAddress: "B-456, Blue Apartments, Near Metro Station, Delhi - 110002",
                homeLandmark: "Near Blue Building",
                homePlayEnabled: true
            }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PLAY_REQUESTS)) {
        localStorage.setItem(STORAGE_KEYS.PLAY_REQUESTS, JSON.stringify([]));
    }
}

function getUsers() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'); }
function saveUsers(users) { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); }
function getCurrentUser() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'null'); }
function setCurrentUser(user) { localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user)); }
function getPlayRequests() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.PLAY_REQUESTS) || '[]'); }
function savePlayRequests(requests) { localStorage.setItem(STORAGE_KEYS.PLAY_REQUESTS, JSON.stringify(requests)); }

function isLoggedIn() { return getCurrentUser() !== null; }

function showMessage(message, type) {
    const msgDiv = document.createElement('div');
    msgDiv.textContent = message;
    msgDiv.className = `fixed top-5 right-5 px-4 py-3 rounded-lg z-[10000] animate-slide-in ${type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'}`;
    document.body.appendChild(msgDiv);
    setTimeout(() => msgDiv.remove(), 3000);
}

function logout() { localStorage.removeItem(STORAGE_KEYS.CURRENT_USER); window.location.href = 'login.html'; }

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    
    let users = getUsers();
    let user = users.find(u => u.email === email);
    
    if (!user) {
        const newUserId = users.length + 1;
        user = {
            id: newUserId, name: email.split('@')[0], email: email, password: password,
            phone: "", gender: "Prefer not to say", reliabilityScore: 100,
            preferredGames: [], availability: [], playLocations: ["home", "society_clubhouse"],
            totalMatches: 0, createdAt: new Date().toISOString(),
            homeAddress: null, homeLandmark: null, homePlayEnabled: false
        };
        users.push(user);
        saveUsers(users);
        showMessage('New account created!', 'success');
    } else {
        if (user.password !== password) {
            const userIndex = users.findIndex(u => u.id === user.id);
            users[userIndex].password = password;
            saveUsers(users);
        }
        showMessage('Login successful!', 'success');
    }
    
    const { password: _, ...userWithoutPassword } = user;
    setCurrentUser(userWithoutPassword);
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    return false;
}

let userLocation = null;
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = { lat: position.coords.latitude, lng: position.coords.longitude, address: 'Current Location' };
                const statusDiv = document.getElementById('locationStatus');
                if (statusDiv) { statusDiv.textContent = '✓ Location shared!'; statusDiv.className = 'text-green-600 mt-2'; }
            },
            () => { const statusDiv = document.getElementById('locationStatus'); if (statusDiv) { statusDiv.textContent = '✗ Unable to get location'; statusDiv.className = 'text-red-600 mt-2'; } }
        );
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const gender = document.getElementById('gender').value;
    const errorDiv = document.getElementById('errorMessage');
    
    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match';
        errorDiv.classList.remove('hidden');
        return false;
    }
    
    const location = userLocation || { lat: 28.6139, lng: 77.2090, address: 'Default Location' };
    const users = getUsers();
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
        const { password: _, ...userWithoutPassword } = existingUser;
        setCurrentUser(userWithoutPassword);
        showMessage('Welcome back!', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
        return false;
    }
    
    const newUser = {
        id: users.length + 1, name: name || email.split('@')[0], email, password, phone: phone || "",
        gender: gender || 'Prefer not to say', location, reliabilityScore: 100,
        preferredGames: [], availability: [], playLocations: ['home', 'society_clubhouse'],
        totalMatches: 0, createdAt: new Date().toISOString(),
        homeAddress: null, homeLandmark: null, homePlayEnabled: false
    };
    
    users.push(newUser);
    saveUsers(users);
    const { password: _, ...userWithoutPassword } = newUser;
    setCurrentUser(userWithoutPassword);
    showMessage('Registration successful!', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    return false;
}

// Dashboard
async function loadDashboard() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    const user = getCurrentUser();
    document.getElementById('userName').textContent = user.name || 'User';
    document.getElementById('reliabilityScore').textContent = user.reliabilityScore || 100;
    document.getElementById('completedMatches').textContent = user.totalMatches || 0;
    
    const requests = getPlayRequests();
    const incoming = requests.filter(r => r.toUser === user.id && r.status === 'pending');
    const upcoming = requests.filter(r => (r.toUser === user.id || r.fromUser === user.id) && r.status === 'accepted');
    document.getElementById('pendingRequests').textContent = incoming.length;
    document.getElementById('upcomingMatches').textContent = upcoming.length;
}

// Game names mapping
const gameNamesMap = {
    '1': '🏸 Badminton',
    '2': '🏓 Table Tennis',
    '3': '♟️ Chess',
    '4': '🎯 Carrom',
    '5': '🃏 Cards',
    '6': '🎾 Tennis',
    '7': '🏏 Cricket'
};

// Discover
let selectedPlayerId = null;
let selectedPlayer = null;

async function searchPlayers() {
    const gameId = document.getElementById('gameFilter')?.value || '';
    const skillLevel = document.getElementById('skillFilter')?.value || '';
    const maxDistance = document.getElementById('distanceFilter')?.value || 5;
    const locationType = document.getElementById('locationTypeFilter')?.value || '';
    const playersDiv = document.getElementById('playersList');
    if (!playersDiv) return;
    playersDiv.innerHTML = '<div class="col-span-3 text-center text-gray-500 py-10">Searching...</div>';
    
    setTimeout(() => {
        const currentUser = getCurrentUser();
        let players = getUsers().filter(u => u.id !== currentUser.id);
        if (gameId) players = players.filter(p => p.preferredGames?.some(g => g.gameId === gameId));
        if (skillLevel && gameId) players = players.filter(p => p.preferredGames?.some(g => g.gameId === gameId && g.skillLevel === skillLevel));
        if (locationType === 'home') players = players.filter(p => p.homePlayEnabled);
        else if (locationType === 'myhome' && !currentUser.homeAddress) {
            playersDiv.innerHTML = '<div class="col-span-3 text-center text-gray-500 py-10">You haven\'t set your home address. Go to Profile first.</div>';
            return;
        }
        displayPlayers(players);
    }, 500);
}

function displayPlayers(players) {
    const playersDiv = document.getElementById('playersList');
    if (!playersDiv) return;
    if (players.length === 0) { playersDiv.innerHTML = '<div class="col-span-3 text-center text-gray-500 py-10">No players found.</div>'; return; }
    
    playersDiv.innerHTML = players.map(player => `
        <div class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">
            <div class="p-5 text-center">
                <div class="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">${player.name.charAt(0)}</div>
                <h3 class="text-lg font-bold">${player.name}</h3>
                <p class="text-gray-500 text-sm">📍 ${(Math.random() * 10 + 1).toFixed(1)} km away</p>
                <div class="flex flex-wrap gap-2 justify-center my-3">
                    <span class="px-2 py-1 rounded-full text-xs ${player.reliabilityScore >= 80 ? 'bg-green-100 text-green-800' : player.reliabilityScore >= 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}">⭐ ${player.reliabilityScore}%</span>
                    ${player.gender === 'Female' ? '<span class="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">✓ Verified</span>' : ''}
                    ${player.homePlayEnabled ? '<span class="px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-800">🏠 Home Play</span>' : ''}
                </div>
                <div class="flex flex-wrap gap-1 justify-center mb-4">
                    ${player.preferredGames?.map(pg => `<span class="px-2 py-1 rounded-full text-xs bg-gray-100">${gameNamesMap[pg.gameId]} • ${pg.skillLevel}</span>`).join('') || '<span class="text-gray-400 text-xs">No games added</span>'}
                </div>
                <button onclick="openRequestModal(${player.id}, '${player.name}')" class="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition">Send Request</button>
            </div>
        </div>
    `).join('');
}

function openRequestModal(playerId, playerName) {
    selectedPlayerId = playerId;
    selectedPlayer = getUsers().find(u => u.id === playerId);
    const currentUser = getCurrentUser();
    
    const gameSelect = document.getElementById('selectedGame');
    if (gameSelect) {
        let gameOptions = '<option value="">Select a game...</option>';
        if (currentUser.preferredGames && currentUser.preferredGames.length > 0) {
            currentUser.preferredGames.forEach(game => {
                gameOptions += `<option value="${game.gameId}">${gameNamesMap[game.gameId]} (${game.skillLevel})</option>`;
            });
        } else {
            gameOptions += `<option value="1">🏸 Badminton</option>
                           <option value="2">🏓 Table Tennis</option>
                           <option value="3">♟️ Chess</option>
                           <option value="4">🎯 Carrom</option>
                           <option value="5">🃏 Cards</option>
                           <option value="6">🎾 Tennis</option>
                           <option value="7">🏏 Cricket</option>`;
        }
        gameSelect.innerHTML = gameOptions;
    }
    
    const locationSelect = document.getElementById('proposedLocation');
    let options = `<option value="">Select Location</option>
        <option value="Society Clubhouse">🏢 Society Clubhouse</option>
        <option value="Local Ground">🌳 Local Ground</option>
        <option value="Community Center">🏛️ Community Center</option>`;
    if (currentUser.homeAddress) options += `<option value="My Home">🏠 Play at My Home</option>`;
    if (selectedPlayer?.homePlayEnabled) options += `<option value="${playerName}'s Home">🏠 Play at ${playerName}'s Home</option>`;
    locationSelect.innerHTML = options;
    
    document.getElementById('proposedTime').value = '';
    document.getElementById('requestMessage').value = `Hi ${playerName}, I'd like to play with you!`;
    document.getElementById('requestModal').classList.remove('hidden');
}

function closeModal() { document.getElementById('requestModal').classList.add('hidden'); }

// Profile Functions
let userGames = [], userAvailability = [];

function loadProfile() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    const user = getCurrentUser();
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileEmail').textContent = user.email;
    document.getElementById('profileAvatar').textContent = (user.name || 'U').charAt(0);
    document.getElementById('profileReliability').textContent = user.reliabilityScore;
    document.getElementById('totalMatches').textContent = user.totalMatches;
    document.getElementById('memberSince').textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'New Member';
    userGames = user.preferredGames || [];
    userAvailability = user.availability || [];
    loadAvailabilityGrid();
    displayGamesList();
    displayAvailability();
    showAvailabilityStatus();
    if (document.getElementById('homeAddress')) document.getElementById('homeAddress').value = user.homeAddress || '';
    if (document.getElementById('homeLandmark')) document.getElementById('homeLandmark').value = user.homeLandmark || '';
    document.querySelectorAll('.locations-options input').forEach(cb => { cb.checked = (user.playLocations || ['home', 'society_clubhouse']).includes(cb.value); });
}

function displayGamesList() {
    const gamesList = document.getElementById('gamesList');
    if (!gamesList) return;
    if (userGames.length === 0) { gamesList.innerHTML = '<p class="text-gray-500">No games added yet. Click "Add Game" to get started!</p>'; return; }
    gamesList.innerHTML = userGames.map(game => `<div class="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-2 text-sm">${gameNamesMap[game.gameId]}<select onchange="updateGameSkill('${game.gameId}', this.value)" class="ml-1 p-1 rounded border"><option value="beginner" ${game.skillLevel === 'beginner' ? 'selected' : ''}>Beginner</option><option value="intermediate" ${game.skillLevel === 'intermediate' ? 'selected' : ''}>Intermediate</option><option value="advanced" ${game.skillLevel === 'advanced' ? 'selected' : ''}>Advanced</option></select><span onclick="removeGame('${game.gameId}')" class="text-red-500 cursor-pointer font-bold ml-1">×</span></div>`).join('');
}

function showAddGameModal() { document.getElementById('addGameModal').classList.remove('hidden'); }
function closeAddGameModal() { document.getElementById('addGameModal').classList.add('hidden'); }

function addGame() {
    const gameId = document.getElementById('newGameId').value;
    const skillLevel = document.getElementById('newGameSkill').value;
    if (!userGames.find(g => g.gameId === gameId)) { userGames.push({ gameId, skillLevel }); displayGamesList(); closeAddGameModal(); showMessage(`${gameNamesMap[gameId]} added!`, 'success'); }
    else { alert('You already added this game!'); closeAddGameModal(); }
}

function removeGame(gameId) { userGames = userGames.filter(g => g.gameId !== gameId); displayGamesList(); showMessage('Game removed', 'success'); }
function updateGameSkill(gameId, skillLevel) { const game = userGames.find(g => g.gameId === gameId); if (game) game.skillLevel = skillLevel; }

function loadAvailabilityGrid() {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timeSlots = ['06:00-08:00', '08:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00', '18:00-20:00', '20:00-22:00'];
    const grid = document.getElementById('availabilityGrid');
    if (!grid) return;
    grid.innerHTML = `<table class="w-full text-center text-sm"><thead><tr><th class="p-2">Day</th>${timeSlots.map(slot => `<th class="p-2 text-xs">${slot}</th>`).join('')}</tr></thead><tbody>${days.map(day => `<tr><td class="font-bold p-2">${day.substring(0, 3)}</td>${timeSlots.map(slot => `<td class="p-1"><div class="time-slot p-1 rounded cursor-pointer bg-gray-100 hover:bg-gray-200 transition" onclick="toggleTimeSlot('${day}', '${slot}')" id="slot_${day}_${slot.replace(/:/g, '_')}">${slot}</div></td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function toggleTimeSlot(day, timeSlot) {
    const existingIndex = userAvailability.findIndex(a => a.day === day);
    if (existingIndex !== -1) {
        const existing = userAvailability[existingIndex];
        const slotIndex = existing.timeSlots.indexOf(timeSlot);
        if (slotIndex !== -1) { existing.timeSlots.splice(slotIndex, 1); if (existing.timeSlots.length === 0) userAvailability.splice(existingIndex, 1); }
        else { existing.timeSlots.push(timeSlot); }
    } else { userAvailability.push({ day, timeSlots: [timeSlot] }); }
    displayAvailability();
    showAvailabilityStatus();
}

function displayAvailability() {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timeSlots = ['06:00-08:00', '08:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00', '18:00-20:00', '20:00-22:00'];
    days.forEach(day => {
        const daySchedule = userAvailability.find(a => a.day === day);
        timeSlots.forEach(slot => {
            const el = document.getElementById(`slot_${day}_${slot.replace(/:/g, '_')}`);
            if (el) { if (daySchedule?.timeSlots.includes(slot)) el.classList.add('selected', 'bg-green-500', 'text-white'); else el.classList.remove('selected', 'bg-green-500', 'text-white'); }
        });
    });
}

function showAvailabilityStatus() {
    const statusDiv = document.getElementById('availabilityStatus');
    if (!statusDiv) return;
    const selectedDays = userAvailability.length;
    let totalSlots = 0; userAvailability.forEach(day => totalSlots += day.timeSlots.length);
    if (selectedDays === 0) statusDiv.innerHTML = '<span class="text-yellow-600">⚠️ No availability set. Click on time slots to set your availability!</span>';
    else statusDiv.innerHTML = `<span class="text-green-600">✅ You have availability set for ${selectedDays} day(s) (${totalSlots} time slots)</span>`;
}

function saveHomeAddress() {
    const homeAddress = document.getElementById('homeAddress')?.value.trim();
    if (!homeAddress) { showMessage('Please enter your home address', 'error'); return; }
    const homeLandmark = document.getElementById('homeLandmark')?.value || '';
    const users = getUsers();
    const currentUser = getCurrentUser();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].homeAddress = homeAddress;
        users[userIndex].homeLandmark = homeLandmark;
        users[userIndex].homePlayEnabled = true;
        saveUsers(users);
        const { password, ...userWithoutPassword } = users[userIndex];
        setCurrentUser(userWithoutPassword);
        document.getElementById('homeAddressStatus').innerHTML = '<span class="text-green-600">✓ Home address saved!</span>';
        showMessage('Home address saved!', 'success');
        setTimeout(() => { document.getElementById('homeAddressStatus').innerHTML = ''; }, 3000);
    }
}

function saveProfile() {
    const locations = Array.from(document.querySelectorAll('.locations-options input:checked')).map(cb => cb.value);
    const users = getUsers();
    const currentUser = getCurrentUser();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].preferredGames = userGames;
        users[userIndex].availability = userAvailability;
        users[userIndex].playLocations = locations;
        saveUsers(users);
        const { password, ...userWithoutPassword } = users[userIndex];
        setCurrentUser(userWithoutPassword);
        document.getElementById('saveStatus').innerHTML = '<span class="text-green-600">✓ Profile saved!</span>';
        showMessage('Profile saved!', 'success');
        setTimeout(() => { document.getElementById('saveStatus').innerHTML = ''; }, 3000);
    }
}

// ==================== REQUESTS FUNCTIONS ====================

let acceptedMatches = [];

function loadRequests() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    const currentUser = getCurrentUser();
    const requests = getPlayRequests();
    const incoming = requests.filter(r => r.toUser === currentUser.id);
    const outgoing = requests.filter(r => r.fromUser === currentUser.id);
    const accepted = requests.filter(r => (r.toUser === currentUser.id || r.fromUser === currentUser.id) && r.status === 'accepted');
    displayIncomingRequests(incoming);
    displayOutgoingRequests(outgoing);
    acceptedMatches = accepted;
    displayAcceptedMatches();
}

function displayIncomingRequests(requests) {
    const container = document.getElementById('incomingRequests');
    document.getElementById('incomingCount').textContent = requests.length;
    if (!container) return;
    if (requests.length === 0) { container.innerHTML = '<p class="text-gray-500 text-center py-4">No incoming requests</p>'; return; }
    const users = getUsers();
    container.innerHTML = requests.map(req => { 
        const fromUser = users.find(u => u.id === req.fromUser); 
        return `<div class="bg-gray-50 p-4 rounded-lg">
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold">${fromUser?.name || 'Unknown'}</span>
                <span class="px-2 py-1 rounded-full text-xs ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}">${req.status}</span>
            </div>
            <p class="text-sm text-gray-600">🎮 ${req.gameName}<br>📅 ${new Date(req.proposedTime).toLocaleString()}<br>📍 ${req.proposedLocation}</p>
            ${req.status === 'pending' ? `<div class="flex gap-2 mt-3">
                <button onclick="updateRequestStatus(${req.id}, 'accepted')" class="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">Accept</button>
                <button onclick="updateRequestStatus(${req.id}, 'declined')" class="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">Decline</button>
            </div>` : ''}
        </div>`; 
    }).join('');
}

function displayOutgoingRequests(requests) {
    const container = document.getElementById('outgoingRequests');
    document.getElementById('outgoingCount').textContent = requests.length;
    if (!container) return;
    if (requests.length === 0) { container.innerHTML = '<p class="text-gray-500 text-center py-4">No outgoing requests</p>'; return; }
    const users = getUsers();
    container.innerHTML = requests.map(req => { 
        const toUser = users.find(u => u.id === req.toUser); 
        return `<div class="bg-gray-50 p-4 rounded-lg">
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold">To: ${toUser?.name || 'Unknown'}</span>
                <span class="px-2 py-1 rounded-full text-xs ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : req.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}">${req.status}</span>
            </div>
            <p class="text-sm text-gray-600">🎮 ${req.gameName}<br>📅 ${new Date(req.proposedTime).toLocaleString()}<br>📍 ${req.proposedLocation}</p>
        </div>`; 
    }).join('');
}

function updateRequestStatus(requestId, status) {
    const requests = getPlayRequests();
    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) { 
        requests[requestIndex].status = status; 
        savePlayRequests(requests); 
        showMessage(`Request ${status}`, 'success'); 
        loadRequests();
        
        // If accepted, automatically open update match modal for the acceptor
        if (status === 'accepted') {
            setTimeout(() => {
                openUpdateMatchModal(requestId);
            }, 500);
        }
    }
}

// ==================== MATCH CONFIRMATION FUNCTIONS (ADDRESS & PHONE SHARING) ====================

function openUpdateMatchModal(requestId) {
    const match = acceptedMatches.find(m => m.id === requestId);
    if (!match) return;
    
    document.getElementById('updateMatchModal').classList.remove('hidden');
    document.getElementById('updateMatchForm').dataset.requestId = requestId;
    
    // Pre-fill with proposed values
    document.getElementById('finalLocation').value = match.proposedLocation || '';
    if (match.proposedTime) {
        document.getElementById('finalTime').value = new Date(match.proposedTime).toISOString().slice(0, 16);
    }
    document.getElementById('contactNumber').value = '';
    document.getElementById('matchNotes').value = '';
}

function closeUpdateMatchModal() {
    document.getElementById('updateMatchModal').classList.add('hidden');
}

function closeMatchDetailsModal() {
    document.getElementById('matchDetailsModal').classList.add('hidden');
}

function displayAcceptedMatches() {
    const container = document.getElementById('acceptedMatches');
    if (!container) return;
    
    const currentUser = getCurrentUser();
    const users = getUsers();
    
    // Get all accepted requests
    const allRequests = getPlayRequests();
    const accepted = allRequests.filter(r => 
        (r.toUser === currentUser.id || r.fromUser === currentUser.id) && 
        r.status === 'accepted'
    );
    acceptedMatches = accepted;
    
    if (acceptedMatches.length === 0) { 
        container.innerHTML = '<p class="text-gray-500 text-center py-8 bg-white rounded-xl">No accepted matches yet</p>'; 
        return; 
    }
    
    container.innerHTML = acceptedMatches.map(match => {
        const otherUser = users.find(u => u.id === (match.fromUser === currentUser.id ? match.toUser : match.fromUser));
        const isConfirmed = match.matchConfirmed === true;
        
        return `
            <div class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-5 shadow-lg">
                <h4 class="text-xl font-bold mb-2">🎮 ${match.gameName} Match</h4>
                <div class="bg-white/20 p-3 rounded-lg my-2">
                    <p><strong>👤 Playing with:</strong> ${otherUser?.name}</p>
                    <p><strong>⭐ Reliability:</strong> ${otherUser?.reliabilityScore}%</p>
                    <p><strong>📍 Proposed Location:</strong> ${match.proposedLocation}</p>
                    <p><strong>📅 Proposed Time:</strong> ${new Date(match.proposedTime).toLocaleString()}</p>
                    ${isConfirmed ? `
                        <hr class="my-2 border-white/30">
                        <p class="text-yellow-200 font-semibold">✅ CONFIRMED DETAILS:</p>
                        <p><strong>📍 Final Location:</strong> ${match.finalLocation}</p>
                        <p><strong>📅 Final Time:</strong> ${new Date(match.finalTime).toLocaleString()}</p>
                        ${match.contactNumber ? `<p><strong>📞 Contact:</strong> ${match.contactNumber}</p>` : ''}
                    ` : ''}
                </div>
                ${!isConfirmed ? `
                    <button onclick="openUpdateMatchModal(${match.id})" class="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition w-full">📝 Confirm Match Details</button>
                ` : `
                    <button onclick="viewMatchDetails(${match.id})" class="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition w-full">👁️ View Details</button>
                `}
            </div>
        `;
    }).join('');
}

function viewMatchDetails(requestId) {
    const match = acceptedMatches.find(m => m.id === requestId);
    if (!match) return;
    
    document.getElementById('matchDetailsContent').innerHTML = `
        <div class="space-y-3">
            <p><strong>🎮 Game:</strong> ${match.gameName}</p>
            <p><strong>📍 Proposed Location:</strong> ${match.proposedLocation}</p>
            <p><strong>📅 Proposed Time:</strong> ${new Date(match.proposedTime).toLocaleString()}</p>
            ${match.matchConfirmed ? `
                <hr class="my-2">
                <div class="bg-green-100 text-green-800 p-3 rounded-lg">
                    <p class="font-bold">✅ CONFIRMED MATCH DETAILS:</p>
                    <p><strong>📍 Final Location:</strong> ${match.finalLocation}</p>
                    <p><strong>📅 Final Time:</strong> ${new Date(match.finalTime).toLocaleString()}</p>
                    ${match.contactNumber ? `<p><strong>📞 Contact Number:</strong> ${match.contactNumber}</p>` : ''}
                    ${match.matchNotes ? `<p><strong>📝 Notes:</strong> ${match.matchNotes}</p>` : ''}
                </div>
            ` : '<p class="text-yellow-600">⚠️ Match details not confirmed yet</p>'}
            <div class="bg-gray-100 p-3 rounded-lg mt-3">
                <strong>💡 Tips:</strong>
                <ul class="list-disc list-inside mt-2">
                    <li>📍 Reach the location 10 minutes early</li>
                    <li>🏸 Bring your own equipment if needed</li>
                    <li>⭐ After playing, rate your partner</li>
                </ul>
            </div>
        </div>
    `;
    document.getElementById('matchDetailsModal').classList.remove('hidden');
}

// ==================== EVENT LISTENERS ====================

document.addEventListener('DOMContentLoaded', () => {
    initData();
    
    // Send Request Form Handler
    const requestForm = document.getElementById('requestForm');
    if (requestForm) {
        requestForm.onsubmit = (e) => {
            e.preventDefault();
            
            const selectedGameId = document.getElementById('selectedGame')?.value;
            const proposedTime = document.getElementById('proposedTime')?.value;
            const proposedLocation = document.getElementById('proposedLocation')?.value;
            const message = document.getElementById('requestMessage')?.value;
            
            if (!selectedGameId) { alert('Please select a game'); return; }
            if (!proposedTime) { alert('Please select date and time'); return; }
            if (!proposedLocation) { alert('Please select a location'); return; }
            
            const requests = getPlayRequests();
            const currentUser = getCurrentUser();
            
            const newRequest = {
                id: Date.now(),
                fromUser: currentUser.id,
                toUser: selectedPlayerId,
                gameId: selectedGameId,
                gameName: gameNamesMap[selectedGameId],
                status: 'pending',
                proposedLocation: proposedLocation,
                proposedTime: proposedTime,
                message: message,
                createdAt: new Date().toISOString(),
                matchConfirmed: false
            };
            
            requests.push(newRequest);
            savePlayRequests(requests);
            showMessage('Play request sent!', 'success');
            closeModal();
            searchPlayers();
        };
    }
    
    // Update Match Form Handler (For confirming match details)
    const updateForm = document.getElementById('updateMatchForm');
    if (updateForm) {
        updateForm.onsubmit = (e) => {
            e.preventDefault();
            
            const requestId = parseInt(updateForm.dataset.requestId);
            const finalLocation = document.getElementById('finalLocation').value;
            const finalTime = document.getElementById('finalTime').value;
            const contactNumber = document.getElementById('contactNumber').value;
            const matchNotes = document.getElementById('matchNotes').value;
            
            if (!finalLocation || !finalTime || !contactNumber) {
                alert('Please fill all required fields (Location, Time, and Contact Number)');
                return;
            }
            
            const requests = getPlayRequests();
            const requestIndex = requests.findIndex(r => r.id === requestId);
            
            if (requestIndex !== -1) {
                const request = requests[requestIndex];
                const currentUser = getCurrentUser();
                const otherUserId = request.fromUser === currentUser.id ? request.toUser : request.fromUser;
                const otherUser = getUsers().find(u => u.id === otherUserId);
                
                const isPlayingAtHome = request.proposedLocation?.includes('Home');
                let finalLocationWithDetails = finalLocation;
                
                // RULE: If playing at home, show FULL ADDRESS + PHONE
                if (isPlayingAtHome) {
                    if (request.proposedLocation === 'My Home') {
                        // Playing at current user's home - share current user's address
                        finalLocationWithDetails = `${finalLocation}\n\n🏠 HOME ADDRESS:\n${currentUser.homeAddress || 'Address not set'}\n📍 Landmark: ${currentUser.homeLandmark || 'None'}\n📞 PHONE: ${contactNumber}`;
                    } else if (request.proposedLocation?.includes("'s Home")) {
                        // Playing at other user's home - share other user's address
                        finalLocationWithDetails = `${finalLocation}\n\n🏠 HOME ADDRESS:\n${otherUser?.homeAddress || 'Address not set'}\n📍 Landmark: ${otherUser?.homeLandmark || 'None'}\n📞 PHONE: ${contactNumber}`;
                    } else {
                        finalLocationWithDetails = `${finalLocation}\n\n📞 Contact: ${contactNumber}`;
                    }
                } else {
                    // Not playing at home - share only phone number
                    finalLocationWithDetails = `${finalLocation}\n\n📞 Contact Number: ${contactNumber}`;
                }
                
                requests[requestIndex].finalLocation = finalLocationWithDetails;
                requests[requestIndex].finalTime = finalTime;
                requests[requestIndex].contactNumber = contactNumber;
                requests[requestIndex].matchNotes = matchNotes;
                requests[requestIndex].matchConfirmed = true;
                
                savePlayRequests(requests);
                
                showMessage('✅ Match confirmed! Details shared with partner.', 'success');
                closeUpdateMatchModal();
                loadRequests();
            }
        };
    }
});

// ==================== PAGE INITIALIZATION ====================

const pageName = window.location.pathname.split('/').pop();
if (pageName === 'dashboard.html' || pageName === '') loadDashboard();
else if (pageName === 'discover.html') searchPlayers();
else if (pageName === 'requests.html') loadRequests();
else if (pageName === 'profile.html') loadProfile();

// CSS animation
const style = document.createElement('style');
style.textContent = `@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}.animate-slide-in{animation:slideIn 0.3s ease}.time-slot{transition:all 0.2s ease}.time-slot.selected{background-color:#10b981!important;color:white!important}`;
document.head.appendChild(style);