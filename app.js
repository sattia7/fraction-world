/**
 * Fraction World - Core Application Logic
 */

const APP_STORAGE_KEY = 'fraction_world_data';
const BADGES = [
    { id: 'pizza-chef', name: 'Pizza Chef', icon: '🍕', requirement: 'Get 3 stars in Pizza Builder' },
    { id: 'math-wiz', name: 'Math Wiz', icon: '🧙', requirement: 'Get 3 stars in Quiz' },
    { id: 'comparer', name: 'Great Comparer', icon: '⚖️', requirement: 'Get 3 stars in Compare-O-Matic' },
    { id: 'master', name: 'Fraction Master', icon: '👑', requirement: 'Reach Level 5' },
];

// State Management
let state = {
    currentUser: null,
    users: {}
};

function loadState() {
    const saved = localStorage.getItem(APP_STORAGE_KEY);
    if (saved) {
        state = JSON.parse(saved);
    }
}

function saveState() {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
}

function createStudent(name, avatar) {
    const id = 'u' + Date.now();
    const user = {
        id,
        name,
        avatar,
        xp: 0,
        level: 1,
        stars: { pizza: 0, compare: 0, quiz: 0 },
        badges: [],
        createdAt: new Date().toISOString()
    };
    state.users[id] = user;
    state.currentUser = id;
    saveState();
    return user;
}

function addXP(amount) {
    const user = state.users[state.currentUser];
    if (!user) return;

    user.xp += amount;
    const xpNext = user.level * 100;
    if (user.xp >= xpNext) {
        user.level++;
        checkBadge('master');
    }
    saveState();
    updateUI();
}

function updateStars(game, stars) {
    const user = state.users[state.currentUser];
    if (!user) return;
    user.stars[game] = Math.max(user.stars[game], stars);

    if (stars === 3) {
        if (game === 'pizza') checkBadge('pizza-chef');
        if (game === 'compare') checkBadge('comparer');
        if (game === 'quiz') checkBadge('math-wiz');
    }
    saveState();
}

function checkBadge(badgeId) {
    const user = state.users[state.currentUser];
    if (!user) return;
    if (!user.badges.includes(badgeId)) {
        user.badges.push(badgeId);
    }
}

function updateUI() {
    const user = state.users[state.currentUser];
    if (!user) return;

    // Nav updates
    const navName = document.getElementById('nav-name');
    const navAvatar = document.getElementById('nav-avatar');
    if (navName) navName.textContent = user.name;
    if (navAvatar) navAvatar.textContent = user.avatar;

    const levelVal = document.getElementById('level-val');
    const xpVal = document.getElementById('xp-val');
    const xpNext = document.getElementById('xp-next');
    const xpFill = document.getElementById('xp-bar-fill');

    if (levelVal) levelVal.textContent = user.level;
    if (xpVal) xpVal.textContent = user.xp;
    if (xpNext) xpNext.textContent = user.level * 100;
    if (xpFill) {
        const percent = (user.xp / (user.level * 100)) * 100;
        xpFill.style.width = `${percent}%`;
    }

    // Dashboard updates
    const pStars = document.getElementById('pizza-stars');
    const cStars = document.getElementById('compare-stars');
    const qStars = document.getElementById('quiz-stars');
    if (pStars) pStars.textContent = '★'.repeat(user.stars.pizza) + '☆'.repeat(3 - user.stars.pizza);
    if (cStars) cStars.textContent = '★'.repeat(user.stars.compare) + '☆'.repeat(3 - user.stars.compare);
    if (qStars) qStars.textContent = '★'.repeat(user.stars.quiz) + '☆'.repeat(3 - user.stars.quiz);

    const badgeContainer = document.getElementById('badges-container');
    if (badgeContainer) {
        badgeContainer.innerHTML = BADGES.map(b => `
            <div class="badge-item ${user.badges.includes(b.id) ? 'unlocked' : ''}">
                <div class="badge-icon">${b.icon}</div>
                <div class="badge-name">${b.name}</div>
            </div>
        `).join('');
    }
}

// Page Controllers
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/') {
        initLanding();
    } else if (path.includes('dashboard.html')) {
        initDashboard();
    } else if (path.includes('game.html')) {
        initGame();
    } else if (path.includes('teacher.html')) {
        initTeacher();
    }
});

function initLanding() {
    const profileSetup = document.getElementById('profile-setup');
    const existingProfile = document.getElementById('existing-profile');
    const startBtn = document.getElementById('start-btn');
    const enterBtn = document.getElementById('enter-dashboard-btn');
    const switchBtn = document.getElementById('switch-profile-btn');
    const avatarOptions = document.querySelectorAll('.avatar-option');

    let selectedAvatar = '🦁';

    avatarOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            avatarOptions.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            selectedAvatar = opt.dataset.avatar;
        });
    });

    if (state.currentUser && state.users[state.currentUser]) {
        profileSetup.classList.add('hidden');
        existingProfile.classList.remove('hidden');
        document.getElementById('welcome-back').textContent = `Welcome back, ${state.users[state.currentUser].name}!`;
    }

    startBtn.addEventListener('click', () => {
        const name = document.getElementById('student-name').value.trim();
        if (!name) return alert('Please enter your name!');
        createStudent(name, selectedAvatar);
        window.location.href = 'dashboard.html';
    });

    enterBtn.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });

    switchBtn.addEventListener('click', () => {
        state.currentUser = null;
        saveState();
        profileSetup.classList.remove('hidden');
        existingProfile.classList.add('hidden');
    });
}

function initDashboard() {
    if (!state.currentUser) window.location.href = 'index.html';
    updateUI();

    document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('click', () => {
            const game = card.dataset.game;
            localStorage.setItem('active_game', game);
            window.location.href = 'game.html';
        });
    });
}

function initTeacher() {
    const tableBody = document.getElementById('teacher-table-body');
    const exportBtn = document.getElementById('export-btn');
    const resetBtn = document.getElementById('reset-btn');

    if (!tableBody) return;

    const renderTable = () => {
        tableBody.innerHTML = Object.values(state.users).map(u => `
            <tr>
                <td>${u.name}</td>
                <td>${u.avatar}</td>
                <td>${u.level}</td>
                <td>${u.xp}</td>
                <td>${u.stars.pizza} ★</td>
                <td>${u.stars.compare} ★</td>
                <td>${u.stars.quiz} ★</td>
            </tr>
        `).join('');
    };

    renderTable();

    exportBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state.users, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'fraction_world_export.json';
        a.click();
    });

    resetBtn.addEventListener('click', () => {
        if (confirm('Reset all student data? This cannot be undone!')) {
            state.users = {};
            state.currentUser = null;
            saveState();
            renderTable();
        }
    });
}

// Game Logic
function initGame() {
    if (!state.currentUser) window.location.href = 'index.html';
    const activeGame = localStorage.getItem('active_game');
    const gameArea = document.getElementById('game-area');
    const gameTitle = document.getElementById('game-title');

    if (activeGame === 'pizza') {
        gameTitle.textContent = 'Pizza Fraction Builder';
        startPizzaGame(gameArea);
    } else if (activeGame === 'compare') {
        gameTitle.textContent = 'Compare-O-Matic';
        startCompareGame(gameArea);
    } else if (activeGame === 'quiz') {
        gameTitle.textContent = 'Fraction Quiz';
        startQuizGame(gameArea);
    }
}

function showGameModal(title, stars, xp) {
    const overlay = document.getElementById('game-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalStars = document.getElementById('modal-stars');
    const modalMsg = document.getElementById('modal-msg');
    const modalBtn = document.getElementById('modal-btn');

    overlay.classList.remove('hidden');
    modalTitle.textContent = title;
    modalStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    modalMsg.textContent = `You earned ${xp} XP!`;

    modalBtn.onclick = () => {
        overlay.classList.add('hidden');
        window.location.href = 'dashboard.html';
    };
}

// --- Pizza Game ---
function startPizzaGame(container) {
    let target = 0;
    let current = 0;
    let totalAttempts = 0;
    let round = 1;
    const maxRounds = 5;

    const targets = [0.25, 0.5, 0.75, 0.125, 0.625, 0.875];

    function setupRound() {
        target = targets[Math.floor(Math.random() * targets.length)];
        const targetText = target === 0.25 ? '1/4' : target === 0.5 ? '1/2' : target === 0.75 ? '3/4' :
                            target === 0.125 ? '1/8' : target === 0.625 ? '5/8' : '7/8';

        container.innerHTML = `
            <div class="pizza-target">Round ${round}/${maxRounds} | Target: ${targetText}</div>
            <div class="pizza-workspace" id="workspace"></div>
            <div class="slice-controls">
                <button class="slice-btn" data-val="0.5">Add 1/2</button>
                <button class="slice-btn" data-val="0.25">Add 1/4</button>
                <button class="slice-btn" data-val="0.125">Add 1/8</button>
                <button class="slice-btn" id="reset-pizza" style="border-color: var(--secondary)">Clear</button>
            </div>
        `;

        current = 0;
        updateWorkspace();
    }

    function updateWorkspace() {
        const workspace = document.getElementById('workspace');
        if (!workspace) return;
        workspace.style.background = `conic-gradient(#FFD600 0deg ${current * 360}deg, #f0f0f0 ${current * 360}deg 360deg)`;
        workspace.style.border = '8px solid #e0e0e0';
    }

    setupRound();

    function addSlice(val) {
        totalAttempts++;
        current += val;
        updateWorkspace();

        if (Math.abs(current - target) < 0.001) {
            const targetEl = document.querySelector('.pizza-target');
            if (targetEl) targetEl.textContent = 'Correct! 🎉';

            // Disable buttons during celebration
            container.querySelectorAll('.slice-btn').forEach(b => b.disabled = true);

            setTimeout(() => {
                if (round < maxRounds) {
                    round++;
                    setupRound();
                } else {
                    const stars = totalAttempts <= 15 ? 3 : totalAttempts <= 30 ? 2 : 1;
                    updateStars('pizza', stars);
                    addXP(50 * stars);
                    showGameModal('Pizza Master!', stars, 50 * stars);
                }
            }, 1500);
        } else if (current > target) {
            alert('Too much pizza! Try again.');
            current = 0;
            updateWorkspace();
        }
    }

    // Event delegation for buttons
    container.addEventListener('click', (e) => {
        if (e.target.classList.contains('slice-btn') && e.target.dataset.val) {
            addSlice(parseFloat(e.target.dataset.val));
        }
        if (e.target.id === 'reset-pizza') {
            current = 0;
            updateWorkspace();
        }
    });
}

// --- Compare Game ---
function startCompareGame(container) {
    let score = 0;
    let rounds = 0;
    const maxRounds = 5;

    function nextRound() {
        rounds++;
        if (rounds > maxRounds) {
            const stars = score >= 4 ? 3 : score >= 2 ? 2 : 1;
            updateStars('compare', stars);
            addXP(50 * stars);
            showGameModal('Comparison Champ!', stars, 50 * stars);
            return;
        }

        const f1 = Math.random() * 1;
        const f2 = Math.random() * 1;

        container.innerHTML = `
            <div class="compare-container">
                <div class="fraction-box" data-val="${f1}">
                    <div class="frac-num">${Math.floor(f1 * 10)}</div>
                    <div class="frac-den">10</div>
                </div>
                <div class="fraction-box" data-val="${f2}">
                    <div class="frac-num">${Math.floor(f2 * 10)}</div>
                    <div class="frac-den">10</div>
                </div>
            </div>
            <p style="margin-top: 2rem; font-size: 1.5rem;">Click the <b>Bigger</b> Fraction!</p>
            <div class="score-pill" style="margin-top: 1rem;">Round ${rounds}/${maxRounds} | Correct: ${score}</div>
        `;

        container.querySelectorAll('.fraction-box').forEach(box => {
            box.onclick = () => {
                const val = parseFloat(box.dataset.val);
                const boxes = container.querySelectorAll('.fraction-box');
                boxes.forEach(b => b.style.pointerEvents = 'none');

                if (val === Math.max(f1, f2)) {
                    score++;
                    container.querySelector('p').textContent = 'Correct! 🎉';
                } else {
                    alert('Oops! That one is smaller.');
                }
                setTimeout(nextRound, 1500);
            };
        });
    }

    nextRound();
}

// --- Quiz Game ---
function startQuizGame(container) {
    let score = 0;
    let rounds = 0;
    const maxRounds = 5;

    function nextRound() {
        rounds++;
        if (rounds > maxRounds) {
            const stars = score >= 4 ? 3 : score >= 2 ? 2 : 1;
            updateStars('quiz', stars);
            addXP(50 * stars);
            showGameModal('Math Wizard!', stars, 50 * stars);
            return;
        }

        const n1 = Math.floor(Math.random() * 5) + 1;
        const n2 = Math.floor(Math.random() * 4) + 1;
        const correct = n1 + n2;

        const options = [correct, correct + 1, correct - 1, correct + 2];
        const shuffled = options.sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <div class="quiz-container">
                <div class="quiz-question">${n1}/10 + ${n2}/10 = ?</div>
                <div class="quiz-options">
                    ${shuffled.map(opt => `<button class="option-btn" data-val="${opt}">${opt}/10</button>`).join('')}
                </div>
                <div class="score-pill" style="margin-top: 2rem;">Round ${rounds}/${maxRounds} | Correct: ${score}</div>
            </div>
        `;

        container.querySelectorAll('.option-btn').forEach(btn => {
            btn.onclick = () => {
                container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
                if (parseInt(btn.dataset.val) === correct) {
                    score++;
                    container.querySelector('.quiz-question').textContent = 'Correct! 🎉';
                    btn.style.background = 'var(--success)';
                    btn.style.color = 'white';
                } else {
                    alert(`Wrong! The answer was ${correct}/10`);
                }
                setTimeout(nextRound, 1500);
            };
        });
    }

    nextRound();
}
