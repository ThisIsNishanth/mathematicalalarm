// Smart Alarm App - Main JavaScript

// Initialize
let alarms = [];
let editingAlarmId = null;
let deferredPrompt;
let alarmCheckInterval;
let currentRingingAlarm = null;

// Load alarms from localStorage on startup
document.addEventListener('DOMContentLoaded', () => {
    loadAlarms();
    renderAlarms();
    updateNextAlarmInfo();
    setupEventListeners();
    checkAlarms();
    requestNotificationPermission();
    scheduleAlarmNotifications(); // Schedule all alarm notifications
    
    // Check for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        document.getElementById('installPrompt').classList.remove('hidden');
    });
    
    // Check alarms every second
    alarmCheckInterval = setInterval(checkAlarms, 1000);
    
    // Re-schedule alarms when app becomes visible
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            checkAlarms();
            scheduleAlarmNotifications();
        }
    });
});

// Load alarms from localStorage
function loadAlarms() {
    const stored = localStorage.getItem('smartAlarms');
    if (stored) {
        alarms = JSON.parse(stored);
    }
}

// Save alarms to localStorage
function saveAlarms() {
    localStorage.setItem('smartAlarms', JSON.stringify(alarms));
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('addAlarmBtn').addEventListener('click', openNewAlarmModal);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('saveAlarmBtn').addEventListener('click', saveAlarm);
    document.getElementById('installBtn').addEventListener('click', installApp);
    
    // Day selector
    document.querySelectorAll('.day-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('selected');
        });
    });
    
    // Puzzle options
    document.querySelectorAll('.puzzle-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.puzzle-option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
        });
    });
    
    // Close modal on overlay click
    document.getElementById('alarmModal').addEventListener('click', (e) => {
        if (e.target.id === 'alarmModal') {
            closeModal();
        }
    });
    
    // Initialize iOS time picker
    initializeTimePicker();
}

// Request notification permission
async function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            console.log('Notification permission granted');
        }
    }
}

// Initialize iOS-style time picker
let selectedHour = 7;
let selectedMinute = 0;
let selectedPeriod = 'AM';

function initializeTimePicker() {
    const hourWheel = document.getElementById('hourWheel');
    const minuteWheel = document.getElementById('minuteWheel');
    const periodWheel = document.getElementById('periodWheel');
    
    // Create padding items for proper centering
    const createPadding = () => {
        const padding = [];
        for (let i = 0; i < 4; i++) {
            padding.push('<div class="time-wheel-item"></div>');
        }
        return padding.join('');
    };
    
    // Populate hours (1-12)
    const hours = [];
    for (let i = 1; i <= 12; i++) {
        hours.push(`<div class="time-wheel-item" data-value="${i}">${i}</div>`);
    }
    hourWheel.innerHTML = createPadding() + hours.join('') + createPadding();
    
    // Populate minutes (00-59)
    const minutes = [];
    for (let i = 0; i < 60; i++) {
        const min = i.toString().padStart(2, '0');
        minutes.push(`<div class="time-wheel-item" data-value="${i}">${min}</div>`);
    }
    minuteWheel.innerHTML = createPadding() + minutes.join('') + createPadding();
    
    // Populate period (AM/PM)
    periodWheel.innerHTML = createPadding() + 
        '<div class="time-wheel-item" data-value="AM">AM</div>' +
        '<div class="time-wheel-item" data-value="PM">PM</div>' +
        createPadding();
    
    // Set initial scroll positions
    setTimeout(() => {
        scrollToValue(hourWheel, selectedHour);
        scrollToValue(minuteWheel, selectedMinute);
        scrollToValue(periodWheel, selectedPeriod);
    }, 100);
    
    // Add scroll listeners
    let hourTimeout, minuteTimeout, periodTimeout;
    
    hourWheel.addEventListener('scroll', () => {
        clearTimeout(hourTimeout);
        hourTimeout = setTimeout(() => {
            snapToNearest(hourWheel, (value) => {
                selectedHour = parseInt(value);
                updateSelectedItems();
            });
        }, 100);
    });
    
    minuteWheel.addEventListener('scroll', () => {
        clearTimeout(minuteTimeout);
        minuteTimeout = setTimeout(() => {
            snapToNearest(minuteWheel, (value) => {
                selectedMinute = parseInt(value);
                updateSelectedItems();
            });
        }, 100);
    });
    
    periodWheel.addEventListener('scroll', () => {
        clearTimeout(periodTimeout);
        periodTimeout = setTimeout(() => {
            snapToNearest(periodWheel, (value) => {
                selectedPeriod = value;
                updateSelectedItems();
            });
        }, 100);
    });
    
    updateSelectedItems();
}

function scrollToValue(wheel, value) {
    const items = wheel.querySelectorAll('.time-wheel-item[data-value]');
    items.forEach(item => {
        if (item.dataset.value == value) {
            const itemTop = item.offsetTop;
            const wheelHeight = wheel.offsetHeight;
            const itemHeight = item.offsetHeight;
            wheel.scrollTop = itemTop - (wheelHeight / 2) + (itemHeight / 2);
        }
    });
}

function snapToNearest(wheel, callback) {
    const items = wheel.querySelectorAll('.time-wheel-item[data-value]');
    const wheelRect = wheel.getBoundingClientRect();
    const wheelCenter = wheelRect.top + wheelRect.height / 2;
    
    let nearest = null;
    let minDistance = Infinity;
    
    items.forEach(item => {
        const itemRect = item.getBoundingClientRect();
        const itemCenter = itemRect.top + itemRect.height / 2;
        const distance = Math.abs(itemCenter - wheelCenter);
        
        if (distance < minDistance) {
            minDistance = distance;
            nearest = item;
        }
    });
    
    if (nearest) {
        const itemTop = nearest.offsetTop;
        const wheelHeight = wheel.offsetHeight;
        const itemHeight = nearest.offsetHeight;
        wheel.scrollTo({
            top: itemTop - (wheelHeight / 2) + (itemHeight / 2),
            behavior: 'smooth'
        });
        callback(nearest.dataset.value);
    }
}

function updateSelectedItems() {
    // Update hour selection
    document.querySelectorAll('#hourWheel .time-wheel-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.value == selectedHour);
    });
    
    // Update minute selection
    document.querySelectorAll('#minuteWheel .time-wheel-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.value == selectedMinute);
    });
    
    // Update period selection
    document.querySelectorAll('#periodWheel .time-wheel-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.value === selectedPeriod);
    });
}

// Install PWA
async function installApp() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            document.getElementById('installPrompt').classList.add('hidden');
        }
        deferredPrompt = null;
    }
}

// Open new alarm modal
function openNewAlarmModal() {
    editingAlarmId = null;
    document.getElementById('modalTitle').textContent = 'New Alarm';
    resetForm();
    document.getElementById('alarmModal').classList.add('active');
}

// Open edit alarm modal
function openEditAlarmModal(alarmId) {
    editingAlarmId = alarmId;
    const alarm = alarms.find(a => a.id === alarmId);
    if (!alarm) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Alarm';
    
    // Set time in picker
    selectedHour = alarm.hour;
    selectedMinute = alarm.minute;
    selectedPeriod = alarm.period;
    
    // Scroll to values after modal opens
    setTimeout(() => {
        scrollToValue(document.getElementById('hourWheel'), selectedHour);
        scrollToValue(document.getElementById('minuteWheel'), selectedMinute);
        scrollToValue(document.getElementById('periodWheel'), selectedPeriod);
        updateSelectedItems();
    }, 300);
    
    // Set label
    document.getElementById('labelInput').value = alarm.label || '';
    
    // Set days
    document.querySelectorAll('.day-btn').forEach((btn, index) => {
        if (alarm.days.includes(index)) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });
    
    // Set puzzle
    document.querySelectorAll('.puzzle-option').forEach(option => {
        if (option.dataset.puzzle === alarm.puzzle) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    document.getElementById('alarmModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('alarmModal').classList.remove('active');
    resetForm();
}

// Reset form
function resetForm() {
    selectedHour = 7;
    selectedMinute = 0;
    selectedPeriod = 'AM';
    
    setTimeout(() => {
        scrollToValue(document.getElementById('hourWheel'), selectedHour);
        scrollToValue(document.getElementById('minuteWheel'), selectedMinute);
        scrollToValue(document.getElementById('periodWheel'), selectedPeriod);
        updateSelectedItems();
    }, 100);
    
    document.getElementById('labelInput').value = '';
    document.querySelectorAll('.day-btn').forEach(btn => btn.classList.remove('selected'));
    document.querySelectorAll('.puzzle-option').forEach(option => option.classList.remove('selected'));
    document.querySelector('.puzzle-option[data-puzzle="math"]').classList.add('selected');
}

// Save alarm
function saveAlarm() {
    const hour = selectedHour;
    const minute = selectedMinute;
    const period = selectedPeriod;
    const label = document.getElementById('labelInput').value || 'Alarm';
    
    const selectedDays = [];
    document.querySelectorAll('.day-btn.selected').forEach(btn => {
        selectedDays.push(parseInt(btn.dataset.day));
    });
    
    if (selectedDays.length === 0) {
        alert('Please select at least one day');
        return;
    }
    
    const selectedPuzzle = document.querySelector('.puzzle-option.selected')?.dataset.puzzle || 'math';
    
    const alarmData = {
        id: editingAlarmId || Date.now(),
        hour,
        minute,
        period,
        label,
        days: selectedDays,
        puzzle: selectedPuzzle,
        enabled: true,
        lastTriggered: null
    };
    
    if (editingAlarmId) {
        const index = alarms.findIndex(a => a.id === editingAlarmId);
        alarms[index] = alarmData;
    } else {
        alarms.push(alarmData);
    }
    
    saveAlarms();
    renderAlarms();
    updateNextAlarmInfo();
    scheduleAlarmNotifications(); // Schedule background notifications
    closeModal();
    
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// Toggle alarm
function toggleAlarm(alarmId) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (alarm) {
        alarm.enabled = !alarm.enabled;
        saveAlarms();
        renderAlarms();
        updateNextAlarmInfo();
        scheduleAlarmNotifications(); // Reschedule notifications
    }
}

// Delete alarm
function deleteAlarm(alarmId) {
    if (confirm('Delete this alarm?')) {
        alarms = alarms.filter(a => a.id !== alarmId);
        saveAlarms();
        renderAlarms();
        updateNextAlarmInfo();
        scheduleAlarmNotifications(); // Reschedule notifications
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
}

// Schedule alarm notifications for background
function scheduleAlarmNotifications() {
    // Cancel all existing scheduled notifications
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
            type: 'CANCEL_ALL_ALARMS'
        });
    }
    
    // Schedule new notifications for each enabled alarm
    const enabledAlarms = alarms.filter(a => a.enabled);
    
    enabledAlarms.forEach(alarm => {
        alarm.days.forEach(day => {
            const alarmTime = getNextAlarmTime(alarm, day);
            const now = new Date();
            const timeUntilAlarm = alarmTime - now;
            
            if (timeUntilAlarm > 0 && timeUntilAlarm < 7 * 24 * 60 * 60 * 1000) {
                // Schedule notification via setTimeout and service worker
                scheduleNotification(alarm, alarmTime);
            }
        });
    });
}

// Schedule a single notification
function scheduleNotification(alarm, alarmTime) {
    const now = new Date();
    const timeUntilAlarm = alarmTime - now;
    
    if (timeUntilAlarm <= 0) return;
    
    // Store alarm trigger in localStorage for service worker to pick up
    const scheduledAlarms = JSON.parse(localStorage.getItem('scheduledAlarms') || '[]');
    scheduledAlarms.push({
        alarmId: alarm.id,
        triggerTime: alarmTime.getTime(),
        label: alarm.label,
        puzzle: alarm.puzzle
    });
    localStorage.setItem('scheduledAlarms', JSON.stringify(scheduledAlarms));
    
    // Use setTimeout for immediate alarms (next 24 hours)
    if (timeUntilAlarm < 24 * 60 * 60 * 1000) {
        setTimeout(() => {
            triggerAlarmNotification(alarm);
        }, timeUntilAlarm);
    }
}

// Trigger alarm notification (works even when app is in background)
function triggerAlarmNotification(alarm) {
    // Check if already triggered today
    const lastTriggered = alarm.lastTriggered ? new Date(alarm.lastTriggered) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (lastTriggered && lastTriggered >= today) {
        return; // Already triggered today
    }
    
    // Update last triggered
    const alarmIndex = alarms.findIndex(a => a.id === alarm.id);
    if (alarmIndex !== -1) {
        alarms[alarmIndex].lastTriggered = new Date().toISOString();
        saveAlarms();
    }
    
    // Show notification with actions
    if ('Notification' in window && Notification.permission === 'granted') {
        const notification = new Notification('⏰ ' + alarm.label, {
            body: 'Tap to solve puzzle and turn off alarm',
            icon: 'icon-192.png',
            badge: 'icon-192.png',
            vibrate: [500, 200, 500, 200, 500, 200, 500],
            tag: 'alarm-' + alarm.id,
            requireInteraction: true,
            silent: false,
            actions: [
                {
                    action: 'solve',
                    title: 'Turn Off'
                },
                {
                    action: 'snooze',
                    title: 'Snooze 5min'
                }
            ],
            data: {
                alarmId: alarm.id,
                puzzle: alarm.puzzle
            }
        });
        
        notification.onclick = () => {
            window.focus();
            notification.close();
            triggerAlarm(alarm);
        };
        
        // Continuous vibration until solved
        const vibrateInterval = setInterval(() => {
            if (navigator.vibrate) {
                navigator.vibrate([500, 200, 500]);
            }
        }, 3000);
        
        // Store interval ID
        notification.addEventListener('close', () => {
            clearInterval(vibrateInterval);
        });
    }
    
    // If app is open, show alarm screen
    if (document.visibilityState === 'visible') {
        triggerAlarm(alarm);
    }
}

// Duplicate alarm
function duplicateAlarm(alarmId) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (alarm) {
        const newAlarm = {
            ...alarm,
            id: Date.now(),
            label: alarm.label + ' (Copy)'
        };
        alarms.push(newAlarm);
        saveAlarms();
        renderAlarms();
        updateNextAlarmInfo();
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
}

// Render alarms
function renderAlarms() {
    const container = document.getElementById('alarmsList');
    const emptyState = document.getElementById('emptyState');
    
    if (alarms.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Sort alarms by time
    const sortedAlarms = [...alarms].sort((a, b) => {
        const aTime = convertTo24Hour(a.hour, a.period) * 60 + a.minute;
        const bTime = convertTo24Hour(b.hour, b.period) * 60 + b.minute;
        return aTime - bTime;
    });
    
    container.innerHTML = sortedAlarms.map(alarm => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const daysText = alarm.days.length === 7 
            ? 'Every day' 
            : alarm.days.map(d => dayNames[d]).join(', ');
        
        const puzzleNames = {
            math: '🧮 Math Challenge',
            sequence: '🔢 Number Sequence',
            memory: '🧠 Memory Game'
        };
        
        return `
            <div class="alarm-card ${!alarm.enabled ? 'inactive' : ''}">
                <div class="alarm-header">
                    <div class="alarm-time-section">
                        <div class="alarm-label">${alarm.label}</div>
                        <div class="alarm-time">
                            ${alarm.hour}:${alarm.minute.toString().padStart(2, '0')} 
                            <span class="alarm-period">${alarm.period}</span>
                        </div>
                    </div>
                    <div class="toggle-switch ${alarm.enabled ? 'active' : ''}" onclick="toggleAlarm(${alarm.id})">
                        <div class="slider"></div>
                    </div>
                </div>
                
                <div class="alarm-schedule">
                    <span>📅</span>
                    <span>${daysText}</span>
                </div>
                
                <div class="alarm-features">
                    <span class="feature-badge puzzle">${puzzleNames[alarm.puzzle]}</span>
                </div>
                
                <div class="alarm-actions">
                    <button class="action-btn" onclick="openEditAlarmModal(${alarm.id})">✏️ Edit</button>
                    <button class="action-btn" onclick="duplicateAlarm(${alarm.id})">📋 Duplicate</button>
                    <button class="action-btn delete" onclick="deleteAlarm(${alarm.id})">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Update next alarm info
function updateNextAlarmInfo() {
    const nextAlarmInfo = document.getElementById('nextAlarmInfo');
    const timeUntilEl = document.getElementById('timeUntil');
    
    const enabledAlarms = alarms.filter(a => a.enabled);
    
    if (enabledAlarms.length === 0) {
        nextAlarmInfo.classList.add('no-alarm');
        timeUntilEl.textContent = 'No active alarms';
        return;
    }
    
    nextAlarmInfo.classList.remove('no-alarm');
    
    const now = new Date();
    let nextAlarm = null;
    let minDiff = Infinity;
    
    enabledAlarms.forEach(alarm => {
        alarm.days.forEach(day => {
            const alarmTime = getNextAlarmTime(alarm, day);
            const diff = alarmTime - now;
            
            if (diff > 0 && diff < minDiff) {
                minDiff = diff;
                nextAlarm = { ...alarm, nextTime: alarmTime };
            }
        });
    });
    
    if (nextAlarm) {
        const hours = Math.floor(minDiff / (1000 * 60 * 60));
        const minutes = Math.floor((minDiff % (1000 * 60 * 60)) / (1000 * 60));
        
        if (hours > 0) {
            timeUntilEl.textContent = `${hours}h ${minutes}m`;
        } else {
            timeUntilEl.textContent = `${minutes} minutes`;
        }
    }
}

// Get next alarm time
function getNextAlarmTime(alarm, day) {
    const now = new Date();
    const alarmDate = new Date();
    
    const hour24 = convertTo24Hour(alarm.hour, alarm.period);
    alarmDate.setHours(hour24, alarm.minute, 0, 0);
    
    // Calculate days until the target day
    const currentDay = now.getDay();
    let daysUntil = day - currentDay;
    
    if (daysUntil < 0 || (daysUntil === 0 && alarmDate <= now)) {
        daysUntil += 7;
    }
    
    alarmDate.setDate(alarmDate.getDate() + daysUntil);
    
    return alarmDate;
}

// Convert to 24 hour format
function convertTo24Hour(hour, period) {
    if (period === 'AM') {
        return hour === 12 ? 0 : hour;
    } else {
        return hour === 12 ? 12 : hour + 12;
    }
}

// Check if any alarm should ring
function checkAlarms() {
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentSecond = now.getSeconds();
    
    // Update time until next alarm every second
    updateNextAlarmInfo();
    
    // Only check at the start of a minute
    if (currentSecond !== 0) return;
    
    alarms.forEach(alarm => {
        if (!alarm.enabled) return;
        if (!alarm.days.includes(currentDay)) return;
        
        const alarmHour24 = convertTo24Hour(alarm.hour, alarm.period);
        
        if (alarmHour24 === currentHour && alarm.minute === currentMinute) {
            // Check if already triggered today
            const lastTriggered = alarm.lastTriggered ? new Date(alarm.lastTriggered) : null;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (!lastTriggered || lastTriggered < today) {
                triggerAlarmNotification(alarm);
                triggerAlarm(alarm);
            }
        }
    });
}

// Handle snooze
function snoozeAlarm(alarmId, minutes = 5) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (!alarm) return;
    
    const snoozeTime = new Date();
    snoozeTime.setMinutes(snoozeTime.getMinutes() + minutes);
    
    setTimeout(() => {
        triggerAlarmNotification(alarm);
    }, minutes * 60 * 1000);
    
    // Close current alarm screen
    stopAlarm();
}

// Trigger alarm
function triggerAlarm(alarm) {
    currentRingingAlarm = alarm;
    
    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Smart Alarm', {
            body: alarm.label,
            icon: 'icon-192.png',
            badge: 'icon-192.png',
            vibrate: [200, 100, 200],
            tag: 'alarm-' + alarm.id
        });
    }
    
    // Show alarm ringing screen
    const ringingScreen = document.getElementById('alarmRinging');
    document.getElementById('ringingTime').textContent = 
        `${alarm.hour}:${alarm.minute.toString().padStart(2, '0')} ${alarm.period}`;
    document.getElementById('ringingLabel').textContent = alarm.label;
    
    // Generate puzzle
    generateRingingPuzzle(alarm.puzzle);
    
    ringingScreen.classList.add('active');
    
    // Play alarm sound (vibrate as fallback)
    if (navigator.vibrate) {
        const vibratePattern = [500, 200, 500, 200, 500];
        const vibrateInterval = setInterval(() => {
            navigator.vibrate(vibratePattern);
        }, 2000);
        
        // Store interval to clear later
        ringingScreen.dataset.vibrateInterval = vibrateInterval;
    }
    
    // Request wake lock to keep screen on
    if ('wakeLock' in navigator) {
        navigator.wakeLock.request('screen').catch(() => {});
    }
}

// Generate puzzle for ringing alarm
function generateRingingPuzzle(puzzleType) {
    const container = document.getElementById('ringingPuzzleContent');
    
    if (puzzleType === 'math') {
        const puzzle = generateMathPuzzle();
        container.innerHTML = `
            <h3 class="puzzle-question">${puzzle.question}</h3>
            <input type="number" class="puzzle-answer-input" id="ringingAnswer" 
                   placeholder="Your answer" autocomplete="off">
            <button class="primary-btn" onclick="checkRingingAnswer(${puzzle.answer})">
                Turn Off Alarm
            </button>
        `;
        
        // Focus on input
        setTimeout(() => {
            document.getElementById('ringingAnswer').focus();
        }, 300);
        
        // Allow Enter key to submit
        document.getElementById('ringingAnswer').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                checkRingingAnswer(puzzle.answer);
            }
        });
    } else if (puzzleType === 'sequence') {
        const puzzle = generateSequencePuzzle();
        container.innerHTML = `
            <h3 class="puzzle-question">Complete the sequence:</h3>
            <p style="font-size: 20px; margin: 20px 0;">${puzzle.sequence.join(', ')}, ?</p>
            <input type="number" class="puzzle-answer-input" id="ringingAnswer" 
                   placeholder="Next number" autocomplete="off">
            <button class="primary-btn" onclick="checkRingingAnswer(${puzzle.answer})">
                Turn Off Alarm
            </button>
        `;
        
        setTimeout(() => {
            document.getElementById('ringingAnswer').focus();
        }, 300);
        
        document.getElementById('ringingAnswer').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                checkRingingAnswer(puzzle.answer);
            }
        });
    } else if (puzzleType === 'memory') {
        const puzzle = generateMemoryPuzzle();
        let attempts = 0;
        const maxAttempts = 3;
        
        container.innerHTML = `
            <h3 class="puzzle-question">Memorize the pattern!</h3>
            <div class="puzzle-memory-grid" id="ringingMemoryGrid"></div>
            <p style="margin-top: 16px; color: var(--text-secondary);">
                Watch the pattern, then repeat it
            </p>
            <button class="primary-btn" id="memoryStartBtn" onclick="startRingingMemoryGame()">
                Start
            </button>
        `;
        
        // Store puzzle data
        container.dataset.pattern = JSON.stringify(puzzle.pattern);
        container.dataset.attempts = 0;
    }
}

// Check ringing answer
function checkRingingAnswer(correctAnswer) {
    const userAnswer = parseInt(document.getElementById('ringingAnswer').value);
    
    if (userAnswer === correctAnswer) {
        stopAlarm();
    } else {
        document.getElementById('ringingAnswer').value = '';
        document.getElementById('ringingAnswer').style.borderColor = 'var(--delete-color)';
        
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
        
        setTimeout(() => {
            document.getElementById('ringingAnswer').style.borderColor = 'var(--border-medium)';
        }, 500);
    }
}

// Stop alarm
function stopAlarm() {
    const ringingScreen = document.getElementById('alarmRinging');
    ringingScreen.classList.remove('active');
    
    // Clear vibration
    const vibrateInterval = ringingScreen.dataset.vibrateInterval;
    if (vibrateInterval) {
        clearInterval(parseInt(vibrateInterval));
        navigator.vibrate(0);
    }
    
    currentRingingAlarm = null;
    
    // Release wake lock
    if ('wakeLock' in navigator) {
        navigator.wakeLock.request('screen').then(lock => lock.release());
    }
}

// Start ringing memory game
function startRingingMemoryGame() {
    const container = document.getElementById('ringingPuzzleContent');
    const pattern = JSON.parse(container.dataset.pattern);
    
    document.getElementById('memoryStartBtn').style.display = 'none';
    
    const grid = document.getElementById('ringingMemoryGrid');
    grid.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'memory-cell';
        cell.dataset.index = i;
        grid.appendChild(cell);
    }
    
    // Show pattern
    pattern.forEach((index, i) => {
        setTimeout(() => {
            const cell = grid.children[index];
            cell.classList.add('revealed');
            
            setTimeout(() => {
                cell.classList.remove('revealed');
                
                // After showing all, enable clicking
                if (i === pattern.length - 1) {
                    setTimeout(() => {
                        enableMemoryInput(pattern);
                    }, 500);
                }
            }, 600);
        }, i * 800);
    });
}

// Enable memory input
function enableMemoryInput(correctPattern) {
    const grid = document.getElementById('ringingMemoryGrid');
    const userPattern = [];
    
    Array.from(grid.children).forEach((cell, index) => {
        cell.addEventListener('click', () => {
            if (cell.classList.contains('correct') || cell.classList.contains('wrong')) return;
            
            userPattern.push(index);
            cell.classList.add('revealed');
            
            // Check if correct
            const currentIndex = userPattern.length - 1;
            if (index === correctPattern[currentIndex]) {
                setTimeout(() => {
                    cell.classList.remove('revealed');
                    cell.classList.add('correct');
                }, 300);
                
                // Check if complete
                if (userPattern.length === correctPattern.length) {
                    setTimeout(() => {
                        stopAlarm();
                    }, 500);
                }
            } else {
                setTimeout(() => {
                    cell.classList.remove('revealed');
                    cell.classList.add('wrong');
                }, 300);
                
                if (navigator.vibrate) {
                    navigator.vibrate([100, 50, 100]);
                }
                
                // Reset after wrong answer
                setTimeout(() => {
                    Array.from(grid.children).forEach(c => {
                        c.classList.remove('correct', 'wrong', 'revealed');
                    });
                    userPattern.length = 0;
                }, 1000);
            }
        });
    });
}

// Try puzzle
function tryPuzzle(puzzleType) {
    const modal = document.getElementById('puzzleTestModal');
    const content = document.getElementById('puzzleTestContent');
    const title = document.getElementById('puzzleTestTitle');
    
    if (puzzleType === 'math') {
        title.textContent = 'Math Challenge';
        const puzzle = generateMathPuzzle();
        content.innerHTML = `
            <h3 class="puzzle-question">${puzzle.question}</h3>
            <input type="number" class="puzzle-answer-input" id="testAnswer" 
                   placeholder="Your answer" autocomplete="off">
            <button class="primary-btn" onclick="checkTestAnswer(${puzzle.answer})">
                Submit
            </button>
            <p id="testResult" style="margin-top: 16px; font-weight: 600;"></p>
        `;
    } else if (puzzleType === 'sequence') {
        title.textContent = 'Number Sequence';
        const puzzle = generateSequencePuzzle();
        content.innerHTML = `
            <h3 class="puzzle-question">Complete the sequence:</h3>
            <p style="font-size: 20px; margin: 20px 0;">${puzzle.sequence.join(', ')}, ?</p>
            <input type="number" class="puzzle-answer-input" id="testAnswer" 
                   placeholder="Next number" autocomplete="off">
            <button class="primary-btn" onclick="checkTestAnswer(${puzzle.answer})">
                Submit
            </button>
            <p id="testResult" style="margin-top: 16px; font-weight: 600;"></p>
        `;
    } else if (puzzleType === 'memory') {
        title.textContent = 'Memory Game';
        const puzzle = generateMemoryPuzzle();
        content.innerHTML = `
            <h3 class="puzzle-question">Memorize the pattern!</h3>
            <div class="puzzle-memory-grid" id="testMemoryGrid"></div>
            <p style="margin-top: 16px; color: var(--text-secondary);">
                Watch carefully, then repeat the pattern
            </p>
            <button class="primary-btn" id="testMemoryStart" onclick="startTestMemoryGame()">
                Start
            </button>
        `;
        
        content.dataset.pattern = JSON.stringify(puzzle.pattern);
    }
    
    modal.classList.add('active');
}

// Close puzzle test
function closePuzzleTest() {
    document.getElementById('puzzleTestModal').classList.remove('active');
}

// Check test answer
function checkTestAnswer(correctAnswer) {
    const userAnswer = parseInt(document.getElementById('testAnswer').value);
    const result = document.getElementById('testResult');
    
    if (userAnswer === correctAnswer) {
        result.textContent = '✓ Correct!';
        result.style.color = '#4caf50';
    } else {
        result.textContent = `✗ Wrong! The answer is ${correctAnswer}`;
        result.style.color = 'var(--delete-color)';
    }
}

// Start test memory game
function startTestMemoryGame() {
    const content = document.getElementById('puzzleTestContent');
    const pattern = JSON.parse(content.dataset.pattern);
    
    document.getElementById('testMemoryStart').style.display = 'none';
    
    const grid = document.getElementById('testMemoryGrid');
    grid.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'memory-cell';
        cell.dataset.index = i;
        grid.appendChild(cell);
    }
    
    // Show pattern
    pattern.forEach((index, i) => {
        setTimeout(() => {
            const cell = grid.children[index];
            cell.classList.add('revealed');
            
            setTimeout(() => {
                cell.classList.remove('revealed');
                
                if (i === pattern.length - 1) {
                    setTimeout(() => {
                        enableTestMemoryInput(pattern);
                    }, 500);
                }
            }, 600);
        }, i * 800);
    });
}

// Enable test memory input
function enableTestMemoryInput(correctPattern) {
    const grid = document.getElementById('testMemoryGrid');
    const userPattern = [];
    
    Array.from(grid.children).forEach((cell, index) => {
        cell.addEventListener('click', () => {
            if (cell.classList.contains('correct') || cell.classList.contains('wrong')) return;
            
            userPattern.push(index);
            cell.classList.add('revealed');
            
            const currentIndex = userPattern.length - 1;
            if (index === correctPattern[currentIndex]) {
                setTimeout(() => {
                    cell.classList.remove('revealed');
                    cell.classList.add('correct');
                }, 300);
                
                if (userPattern.length === correctPattern.length) {
                    setTimeout(() => {
                        alert('✓ Pattern completed correctly!');
                    }, 500);
                }
            } else {
                setTimeout(() => {
                    cell.classList.remove('revealed');
                    cell.classList.add('wrong');
                }, 300);
                
                setTimeout(() => {
                    Array.from(grid.children).forEach(c => {
                        c.classList.remove('correct', 'wrong', 'revealed');
                    });
                    userPattern.length = 0;
                }, 1000);
            }
        });
    });
}

// Generate math puzzle
function generateMathPuzzle() {
    const operations = [
        () => {
            const a = Math.floor(Math.random() * 50) + 10;
            const b = Math.floor(Math.random() * 50) + 10;
            return { question: `${a} + ${b}`, answer: a + b };
        },
        () => {
            const a = Math.floor(Math.random() * 50) + 30;
            const b = Math.floor(Math.random() * 20) + 5;
            return { question: `${a} - ${b}`, answer: a - b };
        },
        () => {
            const a = Math.floor(Math.random() * 12) + 2;
            const b = Math.floor(Math.random() * 12) + 2;
            return { question: `${a} × ${b}`, answer: a * b };
        },
        () => {
            const b = Math.floor(Math.random() * 9) + 2;
            const answer = Math.floor(Math.random() * 15) + 5;
            const a = b * answer;
            return { question: `${a} ÷ ${b}`, answer: answer };
        }
    ];
    
    return operations[Math.floor(Math.random() * operations.length)]();
}

// Generate sequence puzzle
function generateSequencePuzzle() {
    const patterns = [
        // Arithmetic sequences
        () => {
            const start = Math.floor(Math.random() * 10) + 1;
            const diff = Math.floor(Math.random() * 5) + 2;
            const sequence = [start, start + diff, start + diff * 2, start + diff * 3];
            return { sequence, answer: start + diff * 4 };
        },
        // Geometric sequences (multiplying)
        () => {
            const start = Math.floor(Math.random() * 3) + 2;
            const mult = 2;
            const sequence = [start, start * mult, start * mult * mult, start * mult * mult * mult];
            return { sequence, answer: start * mult * mult * mult * mult };
        },
        // Even/odd patterns
        () => {
            const start = Math.floor(Math.random() * 5) * 2 + 2;
            const sequence = [start, start + 2, start + 4, start + 6];
            return { sequence, answer: start + 8 };
        }
    ];
    
    return patterns[Math.floor(Math.random() * patterns.length)]();
}

// Generate memory puzzle
function generateMemoryPuzzle() {
    const length = 4; // Show 4 cells
    const pattern = [];
    
    while (pattern.length < length) {
        const cell = Math.floor(Math.random() * 9);
        if (!pattern.includes(cell)) {
            pattern.push(cell);
        }
    }
    
    return { pattern };
}

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('SW registered:', registration);
            })
            .catch(error => {
                console.log('SW registration failed:', error);
            });
    });
}