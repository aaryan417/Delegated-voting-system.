// ===================================
// DISASTER PREPAREDNESS PLATFORM
// Main JavaScript File
// ===================================

// Global State Management
const AppState = {
  currentLanguage: localStorage.getItem('language') || 'en',
  darkMode: localStorage.getItem('darkMode') === 'true',
  notifications: localStorage.getItem('notifications') !== 'false',
  userProgress: JSON.parse(localStorage.getItem('userProgress')) || {},
  leaderboard: JSON.parse(localStorage.getItem('leaderboard')) || [],
  emergencyContacts: JSON.parse(localStorage.getItem('emergencyContacts')) || [],
  translations: {},
  modules: [],
  alerts: [],
  games: []
};

// ===================================
// INITIALIZATION
// ===================================

document.addEventListener('DOMContentLoaded', async () => {
  // Show loading screen
  showLoading();
  
  // Initialize app
  await initializeApp();
  
  // Hide loading screen after 1.5 seconds
  setTimeout(() => {
    hideLoading();
  }, 1500);
  
  // Setup event listeners
  setupEventListeners();
  
  // Apply saved theme
  if (AppState.darkMode) {
    document.body.classList.add('dark-mode');
  }
  
  // Load page-specific content
  loadPageContent();
  
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
      .then(reg => console.log('Service Worker registered'))
      .catch(err => console.log('Service Worker registration failed'));
  }
});

// Initialize application
async function initializeApp() {
  try {
    // Load translations
    const translationsResponse = await fetch('data/translations.json');
    AppState.translations = await translationsResponse.json();
    
    // Load modules
    const modulesResponse = await fetch('data/modules.json');
    AppState.modules = await modulesResponse.json();
    
    // Load alerts
    const alertsResponse = await fetch('data/alerts.json');
    AppState.alerts = await alertsResponse.json();
    
    // Load games
    const gamesResponse = await fetch('data/games.json');
    AppState.games = await gamesResponse.json();
    
    // Apply translations
    applyTranslations();
    
  } catch (error) {
    console.error('Error initializing app:', error);
  }
}

// ===================================
// LOADING SCREEN
// ===================================

function showLoading() {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.classList.remove('hidden');
  }
}

function hideLoading() {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.classList.add('hidden');
  }
}

// ===================================
// EVENT LISTENERS
// ===================================

function setupEventListeners() {
  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
  
  // Theme toggle
  const themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
  
  // Language toggle
  const languageToggle = document.querySelector('.language-toggle');
  if (languageToggle) {
    languageToggle.addEventListener('click', toggleLanguage);
  }
  
  // Voice assistant
  const voiceBtn = document.querySelector('.voice-btn');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', toggleVoiceAssistant);
  }
  
  // Set active nav link
  setActiveNavLink();
}

// ===================================
// THEME MANAGEMENT
// ===================================

function toggleTheme() {
  AppState.darkMode = !AppState.darkMode;
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', AppState.darkMode);
  
  // Update icon
  const themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.textContent = AppState.darkMode ? '☀️' : '🌙';
  }
}

// ===================================
// LANGUAGE MANAGEMENT
// ===================================

function toggleLanguage() {
  AppState.currentLanguage = AppState.currentLanguage === 'en' ? 'hi' : 'en';
  localStorage.setItem('language', AppState.currentLanguage);
  applyTranslations();
  
  // Update button text
  const languageToggle = document.querySelector('.language-toggle');
  if (languageToggle) {
    languageToggle.textContent = AppState.currentLanguage === 'en' ? 'हिंदी' : 'English';
  }
  
  // Reload page content
  loadPageContent();
}

function applyTranslations() {
  const elements = document.querySelectorAll('[data-translate]');
  elements.forEach(element => {
    const key = element.getAttribute('data-translate');
    const translation = AppState.translations[AppState.currentLanguage]?.[key];
    if (translation) {
      element.textContent = translation;
    }
  });
}

// ===================================
// NAVIGATION
// ===================================

function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-links a');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ===================================
// PAGE CONTENT LOADING
// ===================================

function loadPageContent() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  switch (currentPage) {
    case 'index.html':
    case '':
      loadHomePage();
      break;
    case 'modules.html':
      loadModulesPage();
      break;
    case 'alerts.html':
      loadAlertsPage();
      break;
    case 'drills.html':
      loadDrillsPage();
      break;
    case 'emergency.html':
      loadEmergencyPage();
      break;
    case 'games.html':
      loadGamesPage();
      break;
  }
}

// ===================================
// HOME PAGE
// ===================================

function loadHomePage() {
  // Calculate progress
  const totalModules = AppState.modules.length;
  const completedModules = Object.keys(AppState.userProgress).filter(
    key => AppState.userProgress[key].completed
  ).length;
  const progressPercentage = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
  
  // Update progress display
  const progressFill = document.querySelector('.progress-fill');
  const progressText = document.querySelector('.progress-text');
  
  if (progressFill) {
    progressFill.style.width = `${progressPercentage}%`;
  }
  
  if (progressText) {
    progressText.textContent = `${completedModules} / ${totalModules} modules completed`;
  }
}

// ===================================
// MODULES PAGE
// ===================================

function loadModulesPage() {
  const modulesContainer = document.getElementById('modules-container');
  if (!modulesContainer) return;
  
  modulesContainer.innerHTML = '';
  
  AppState.modules.forEach(module => {
    const progress = AppState.userProgress[module.id] || { completed: false, score: 0 };
    
    const moduleCard = document.createElement('div');
    moduleCard.className = 'card';
    moduleCard.innerHTML = `
      <div class="card-icon">${module.icon}</div>
      <h3>${module.title}</h3>
      <p>${module.description}</p>
      <div class="card-meta">
        <span>⏱️ ${module.duration}</span>
        ${progress.completed ? '<span class="badge badge-success">Completed</span>' : '<span class="badge badge-warning">Not Started</span>'}
      </div>
      ${progress.completed ? `<p>Score: ${progress.score}%</p>` : ''}
      <button class="btn btn-primary" onclick="openModule('${module.id}')">
        ${progress.completed ? 'Review Module' : 'Start Module'}
      </button>
    `;
    
    modulesContainer.appendChild(moduleCard);
  });
  
  // Update overall progress
  updateModuleProgress();
}

function updateModuleProgress() {
  const totalModules = AppState.modules.length;
  const completedModules = Object.keys(AppState.userProgress).filter(
    key => AppState.userProgress[key].completed
  ).length;
  const progressPercentage = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
  
  const progressFill = document.querySelector('.progress-fill');
  const progressText = document.querySelector('.progress-text');
  
  if (progressFill) {
    progressFill.style.width = `${progressPercentage}%`;
  }
  
  if (progressText) {
    progressText.textContent = `${Math.round(progressPercentage)}% Complete (${completedModules}/${totalModules})`;
  }
}

function openModule(moduleId) {
  const module = AppState.modules.find(m => m.id === moduleId);
  if (!module) return;
  
  const modal = document.getElementById('module-modal');
  if (!modal) return;
  
  // Populate modal content
  document.getElementById('modal-module-title').textContent = module.title;
  document.getElementById('modal-module-content').textContent = module.content;
  
  // Set video
  const videoContainer = document.getElementById('modal-video-container');
  videoContainer.innerHTML = `
    <div class="video-container">
      <iframe src="${module.videoUrl}" allowfullscreen></iframe>
    </div>
  `;
  
  // Setup quiz
  setupQuiz(module);
  
  // Show modal
  modal.classList.add('active');
}

function setupQuiz(module) {
  const quizContainer = document.getElementById('quiz-container');
  quizContainer.innerHTML = '';
  
  let currentQuestion = 0;
  let score = 0;
  
  function showQuestion() {
    if (currentQuestion >= module.quiz.length) {
      showQuizResults();
      return;
    }
    
    const question = module.quiz[currentQuestion];
    quizContainer.innerHTML = `
      <div class="quiz-container">
        <h3 class="quiz-question">Question ${currentQuestion + 1}: ${question.question}</h3>
        <div class="quiz-options">
          ${question.options.map((option, index) => `
            <div class="quiz-option" data-index="${index}">
              ${option}
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    // Add click handlers
    const options = quizContainer.querySelectorAll('.quiz-option');
    options.forEach(option => {
      option.addEventListener('click', () => handleQuizAnswer(option, question.correct));
    });
  }
  
  function handleQuizAnswer(selectedOption, correctIndex) {
    const options = quizContainer.querySelectorAll('.quiz-option');
    const selectedIndex = parseInt(selectedOption.getAttribute('data-index'));
    
    // Disable all options
    options.forEach(opt => opt.classList.add('disabled'));
    
    // Mark correct/incorrect
    if (selectedIndex === correctIndex) {
      selectedOption.classList.add('correct');
      score++;
      playSound('success');
    } else {
      selectedOption.classList.add('incorrect');
      options[correctIndex].classList.add('correct');
      playSound('error');
    }
    
    // Move to next question after delay
    setTimeout(() => {
      currentQuestion++;
      showQuestion();
    }, 1500);
  }
  
  function showQuizResults() {
    const percentage = Math.round((score / module.quiz.length) * 100);
    const passed = percentage >= 70;
    
    quizContainer.innerHTML = `
      <div class="quiz-container text-center">
        <h3>Quiz Complete!</h3>
        <div style="font-size: 3rem; margin: 1rem 0;">
          ${passed ? '🎉' : '📚'}
        </div>
        <p style="font-size: 1.5rem; font-weight: bold;">
          Score: ${score} / ${module.quiz.length} (${percentage}%)
        </p>
        <p>${passed ? 'Congratulations! You passed!' : 'Keep learning and try again!'}</p>
        ${passed ? '<div class="badge badge-success" style="font-size: 1.2rem; margin-top: 1rem;">🏆 Badge Earned</div>' : ''}
        <button class="btn btn-primary mt-3" onclick="closeModule()">Close</button>
      </div>
    `;
    
    // Save progress
    if (passed) {
      AppState.userProgress[module.id] = {
        completed: true,
        score: percentage,
        date: new Date().toISOString()
      };
      localStorage.setItem('userProgress', JSON.stringify(AppState.userProgress));
      
      // Update leaderboard
      updateLeaderboard(module.title, score);
      
      // Show notification
      showNotification('Module completed! Badge earned! 🏆', 'success');
    }
  }
  
  showQuestion();
}

function closeModule() {
  const modal = document.getElementById('module-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  
  // Reload modules to show updated progress
  loadModulesPage();
}

// ===================================
// ALERTS PAGE
// ===================================

function loadAlertsPage() {
  const alertsContainer = document.getElementById('alerts-container');
  if (!alertsContainer) return;
  
  alertsContainer.innerHTML = '';
  
  const activeAlerts = AppState.alerts.filter(alert => alert.active);
  
  if (activeAlerts.length === 0) {
    alertsContainer.innerHTML = '<p class="text-center">No active alerts at this time. Stay safe!</p>';
    return;
  }
  
  activeAlerts.forEach(alert => {
    const alertElement = document.createElement('div');
    alertElement.className = `alert alert-${alert.severity}`;
    alertElement.innerHTML = `
      <div class="alert-icon">${getAlertIcon(alert.type)}</div>
      <div class="alert-content">
        <div class="alert-title">${alert.type.toUpperCase()} - ${alert.location}</div>
        <div class="alert-message">${alert.message}</div>
        <small>${new Date(alert.timestamp).toLocaleString()}</small>
      </div>
      <span class="badge badge-${getSeverityBadge(alert.severity)}">${alert.severity}</span>
    `;
    
    alertsContainer.appendChild(alertElement);
    
    // Play notification sound for high/critical alerts
    if ((alert.severity === 'high' || alert.severity === 'critical') && AppState.notifications) {
      playSound('alert');
    }
  });
  
  // Initialize map
  initializeMap();
  
  // Simulate real-time alerts
  startAlertSimulation();
}

function getAlertIcon(type) {
  const icons = {
    earthquake: '🏚️',
    flood: '🌊',
    fire: '🔥',
    hurricane: '🌀',
    tornado: '🌪️',
    tsunami: '🌊'
  };
  return icons[type] || '⚠️';
}

function getSeverityBadge(severity) {
  const badges = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  };
  return badges[severity] || 'info';
}

function initializeMap() {
  const mapContainer = document.getElementById('map');
  if (!mapContainer) return;
  
  // Simple map implementation using CSS
  mapContainer.innerHTML = `
    <div style="width: 100%; height: 100%; background: linear-gradient(to bottom, #87ceeb, #90ee90); position: relative; border-radius: 12px;">
      ${AppState.alerts.filter(a => a.active).map(alert => `
        <div style="position: absolute; left: ${Math.random() * 80 + 10}%; top: ${Math.random() * 80 + 10}%; 
             background: ${alert.severity === 'critical' ? '#8b0000' : alert.severity === 'high' ? '#ef4444' : '#f59e0b'}; 
             color: white; padding: 0.5rem; border-radius: 8px; font-size: 0.8rem; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
          ${getAlertIcon(alert.type)} ${alert.location}
        </div>
      `).join('')}
    </div>
  `;
}

function startAlertSimulation() {
  // Simulate new alert every 30 seconds
  setInterval(() => {
    if (Math.random() > 0.7) { // 30% chance
      const newAlert = generateRandomAlert();
      AppState.alerts.unshift(newAlert);
      
      if (window.location.pathname.includes('alerts.html')) {
        loadAlertsPage();
        showNotification(`New ${newAlert.type} alert in ${newAlert.location}!`, 'warning');
        speakText(`New ${newAlert.type} alert in ${newAlert.location}`);
      }
    }
  }, 30000);
}

function generateRandomAlert() {
  const types = ['earthquake', 'flood', 'fire', 'tornado'];
  const locations = ['New York', 'Chicago', 'Seattle', 'Denver', 'Boston'];
  const severities = ['low', 'medium', 'high'];
  
  const type = types[Math.floor(Math.random() * types.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];
  const severity = severities[Math.floor(Math.random() * severities.length)];
  
  return {
    id: 'alert' + Date.now(),
    type,
    severity,
    location,
    lat: Math.random() * 50 + 25,
    lng: Math.random() * 100 - 120,
    message: `${type.charAt(0).toUpperCase() + type.slice(1)} detected in ${location}. Take necessary precautions.`,
    timestamp: new Date().toISOString(),
    active: true
  };
}

// ===================================
// DRILLS PAGE
// ===================================

function loadDrillsPage() {
  setupDrillSimulator();
}

function setupDrillSimulator() {
  const drillTypes = document.querySelectorAll('.drill-type');
  
  drillTypes.forEach(type => {
    type.addEventListener('click', () => {
      const drillType = type.getAttribute('data-drill');
      startDrill(drillType);
    });
  });
}

function startDrill(type) {
  const modal = document.getElementById('drill-modal');
  if (!modal) return;
  
  const drillScene = document.getElementById('drill-scene');
  const drillTimer = document.getElementById('drill-timer');
  const drillTips = document.getElementById('drill-tips');
  const startBtn = document.getElementById('start-drill');
  const pauseBtn = document.getElementById('pause-drill');
  const resetBtn = document.getElementById('reset-drill');
  
  let timeElapsed = 0;
  let timerInterval;
  let isPaused = false;
  
  // Set drill content
  const drillContent = getDrillContent(type);
  document.getElementById('drill-title').textContent = drillContent.title;
  drillTips.innerHTML = `<h4>Safety Tips:</h4><ul>${drillContent.tips.map(tip => `<li>${tip}</li>`).join('')}</ul>`;
  
  // Show modal
  modal.classList.add('active');
  
  // Start button
  startBtn.onclick = () => {
    if (!timerInterval) {
      timerInterval = setInterval(() => {
        if (!isPaused) {
          timeElapsed++;
          drillTimer.textContent = formatTime(timeElapsed);
          animateDrill(type, timeElapsed);
        }
      }, 1000);
      startBtn.disabled = true;
      pauseBtn.disabled = false;
    }
  };
  
  // Pause button
  pauseBtn.onclick = () => {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
  };
  
  // Reset button
  resetBtn.onclick = () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timeElapsed = 0;
    isPaused = false;
    drillTimer.textContent = '00:00';
    drillScene.innerHTML = '';
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Pause';
  };
  
  // Initialize scene
  initializeDrillScene(type);
}

function getDrillContent(type) {
  const content = {
    earthquake: {
      title: 'Earthquake Drill',
      tips: [
        'Drop, Cover, and Hold On',
        'Stay away from windows',
        'If outdoors, move to open area',
        'After shaking stops, check for injuries'
      ]
    },
    flood: {
      title: 'Flood Evacuation Drill',
      tips: [
        'Move to higher ground immediately',
        'Never walk through flood water',
        'Avoid driving through flooded areas',
        'Listen to emergency broadcasts'
      ]
    },
    fire: {
      title: 'Fire Evacuation Drill',
      tips: [
        'Stay low and crawl under smoke',
        'Feel doors before opening',
        'Use stairs, never elevators',
        'Meet at designated assembly point'
      ]
    },
    tornado: {
      title: 'Tornado Shelter Drill',
      tips: [
        'Go to basement or interior room',
        'Stay away from windows',
        'Cover your head and neck',
        'Wait for all-clear signal'
      ]
    }
  };
  
  return content[type] || content.earthquake;
}

function initializeDrillScene(type) {
  const drillScene = document.getElementById('drill-scene');
  
  // Create simple 3D-like scene
  drillScene.innerHTML = `
    <div style="width: 100%; height: 100%; background: linear-gradient(to bottom, #87ceeb, #f0f0f0); position: relative; overflow: hidden;">
      <div id="drill-animation" style="position: absolute; width: 100%; height: 100%;"></div>
    </div>
  `;
}

function animateDrill(type, time) {
  const animationContainer = document.getElementById('drill-animation');
  if (!animationContainer) return;
  
  switch (type) {
    case 'earthquake':
      if (time % 2 === 0) {
        animationContainer.style.transform = `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)`;
      }
      break;
    case 'flood':
      const waterLevel = Math.min(time * 5, 80);
      animationContainer.innerHTML = `
        <div style="position: absolute; bottom: 0; width: 100%; height: ${waterLevel}%; 
             background: linear-gradient(to top, #1e90ff, #87ceeb); opacity: 0.7;"></div>
      `;
      break;
    case 'fire':
      animationContainer.innerHTML = `
        <div style="position: absolute; bottom: 0; left: ${Math.random() * 80}%; width: 50px; height: ${Math.random() * 100 + 50}px; 
             background: linear-gradient(to top, #ff4500, #ffa500, #ffff00); 
             border-radius: 50% 50% 0 0; animation: flicker 0.5s infinite;"></div>
      `;
      break;
    case 'tornado':
      animationContainer.innerHTML = `
        <div style="position: absolute; top: 0; left: 50%; transform: translateX(-50%); 
             width: 0; height: 0; border-left: 50px solid transparent; border-right: 50px solid transparent; 
             border-top: ${time * 10}px solid #696969; animation: spin 2s linear infinite;"></div>
      `;
      break;
  }
}

function closeDrill() {
  const modal = document.getElementById('drill-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ===================================
// EMERGENCY PAGE
// ===================================

function loadEmergencyPage() {
  loadEmergencyContacts();
  loadUserContacts();
  setupSOSButton();
  showUserLocation();
}

function loadEmergencyContacts() {
  const emergencyGrid = document.getElementById('emergency-grid');
  if (!emergencyGrid) return;
  
  const contacts = [
    { name: 'Police', number: '911', icon: '👮' },
    { name: 'Fire Department', number: '911', icon: '🚒' },
    { name: 'Ambulance', number: '911', icon: '🚑' },
    { name: 'Disaster Helpline', number: '1-800-HELP', icon: '📞' }
  ];
  
  emergencyGrid.innerHTML = contacts.map(contact => `
    <div class="emergency-card">
      <div class="emergency-icon">${contact.icon}</div>
      <h3>${contact.name}</h3>
      <div class="emergency-number">${contact.number}</div>
      <button class="btn btn-primary" onclick="callEmergency('${contact.number}')">Call Now</button>
    </div>
  `).join('');
}

function loadUserContacts() {
  const userContactsList = document.getElementById('user-contacts-list');
  if (!userContactsList) return;
  
  userContactsList.innerHTML = '';
  
  AppState.emergencyContacts.forEach((contact, index) => {
    const contactElement = document.createElement('div');
    contactElement.className = 'card';
    contactElement.innerHTML = `
      <h4>${contact.name}</h4>
      <p>${contact.phone}</p>
      <p>${contact.relationship}</p>
      <button class="btn btn-danger" onclick="removeContact(${index})">Remove</button>
    `;
    userContactsList.appendChild(contactElement);
  });
}

function addEmergencyContact() {
  const name = document.getElementById('contact-name').value;
  const phone = document.getElementById('contact-phone').value;
  const relationship = document.getElementById('contact-relationship').value;
  
  if (!name || !phone) {
    showNotification('Please fill in all fields', 'error');
    return;
  }
  
  AppState.emergencyContacts.push({ name, phone, relationship });
  localStorage.setItem('emergencyContacts', JSON.stringify(AppState.emergencyContacts));
  
  // Clear form
  document.getElementById('contact-name').value = '';
  document.getElementById('contact-phone').value = '';
  document.getElementById('contact-relationship').value = '';
  
  loadUserContacts();
  showNotification('Contact added successfully', 'success');
}

function removeContact(index) {
  AppState.emergencyContacts.splice(index, 1);
  localStorage.setItem('emergencyContacts', JSON.stringify(AppState.emergencyContacts));
  loadUserContacts();
  showNotification('Contact removed', 'success');
}

function setupSOSButton() {
  const sosButton = document.getElementById('sos-button');
  if (sosButton) {
    sosButton.addEventListener('click', triggerSOS);
  }
}

function triggerSOS() {
  // Show confirmation
  if (confirm('This will send an SOS alert to your emergency contacts. Continue?')) {
    showNotification('SOS Alert Sent! 🚨', 'danger');
    playSound('alert');
    
    // Simulate sending alerts
    AppState.emergencyContacts.forEach(contact => {
      console.log(`Sending SOS to ${contact.name} at ${contact.phone}`);
    });
    
    // Show success modal
    alert('SOS alert has been sent to all your emergency contacts with your location!');
  }
}

function callEmergency(number) {
  alert(`Calling ${number}...\n\nIn a real emergency, this would dial the number.`);
}

function showUserLocation() {
  const locationDiv = document.getElementById('user-location');
  if (!locationDiv) return;
  
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        locationDiv.innerHTML = `
          <p><strong>Your Location:</strong></p>
          <p>Latitude: ${position.coords.latitude.toFixed(4)}</p>
          <p>Longitude: ${position.coords.longitude.toFixed(4)}</p>
          <p>📍 Nearest Help Center: 2.3 miles away</p>
        `;
      },
      (error) => {
        locationDiv.innerHTML = '<p>Location access denied. Please enable location services.</p>';
      }
    );
  } else {
    locationDiv.innerHTML = '<p>Geolocation not supported by your browser.</p>';
  }
}

// ===================================
// GAMES PAGE
// ===================================

function loadGamesPage() {
  const gamesContainer = document.getElementById('games-container');
  if (!gamesContainer) return;
  
  gamesContainer.innerHTML = '';
  
  AppState.games.forEach(game => {
    const gameCard = document.createElement('div');
    gameCard.className = 'card';
    gameCard.innerHTML = `
      <div class="card-icon">${game.icon}</div>
      <h3>${game.title}</h3>
      <p>${game.description}</p>
      <button class="btn btn-primary" onclick="startGame('${game.id}')">Play Now</button>
    `;
    
    gamesContainer.appendChild(gameCard);
  });
  
  // Load leaderboard
  loadLeaderboard();
}

function startGame(gameId) {
  const game = AppState.games.find(g => g.id === gameId);
  if (!game) return;
  
  const modal = document.getElementById('game-modal');
  if (!modal) return;
  
  document.getElementById('game-title').textContent = game.title;
  
  const gameCanvas = document.getElementById('game-canvas');
  gameCanvas.innerHTML = '';
  
  switch (gameId) {
    case 'safe-spot':
      initSafeSpotGame(gameCanvas, game);
      break;
    case 'emergency-kit':
      initEmergencyKitGame(gameCanvas, game);
      break;
    case 'evacuation-route':
      initEvacuationGame(gameCanvas, game);
      break;
  }
  
  modal.classList.add('active');
}

function initSafeSpotGame(canvas, game) {
  let score = 0;
  const scenario = game.scenarios[0];
  
  canvas.innerHTML = `
    <div class="game-score">Score: <span id="game-score-value">0</span></div>
    <div style="width: 100%; height: 100%; background: url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 500\"><rect fill=\"%23f0f0f0\" width=\"800\" height=\"500\"/><rect fill=\"%23d0d0d0\" x=\"50\" y=\"350\" width=\"200\" height=\"100\"/><rect fill=\"%23a0a0a0\" x=\"300\" y=\"50\" width=\"150\" height=\"200\"/><circle fill=\"%23ffcc00\" cx=\"600\" cy=\"100\" r=\"30\"/></svg>') center/cover; position: relative;">
      ${scenario.safeSpots.map(spot => `
        <div class="game-spot safe" data-safe="true" style="position: absolute; left: ${spot.x}%; top: ${spot.y}%; width: 60px; height: 60px; background: rgba(16, 185, 129, 0.3); border: 3px solid #10b981; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: bold;">
          ${spot.label}
        </div>
      `).join('')}
      ${scenario.dangerSpots.map(spot => `
        <div class="game-spot danger" data-safe="false" style="position: absolute; left: ${spot.x}%; top: ${spot.y}%; width: 60px; height: 60px; background: rgba(239, 68, 68, 0.3); border: 3px solid #ef4444; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: bold;">
          ${spot.label}
        </div>
      `).join('')}
    </div>
  `;
  
  const spots = canvas.querySelectorAll('.game-spot');
  spots.forEach(spot => {
    spot.addEventListener('click', () => {
      const isSafe = spot.getAttribute('data-safe') === 'true';
      
      if (isSafe) {
        score += 10;
        spot.style.background = 'rgba(16, 185, 129, 0.8)';
        playSound('success');
      } else {
        score -= 5;
        spot.style.background = 'rgba(239, 68, 68, 0.8)';
        playSound('error');
      }
      
      document.getElementById('game-score-value').textContent = score;
      spot.style.pointerEvents = 'none';
      
      // Check if game complete
      const remaining = Array.from(spots).filter(s => s.style.pointerEvents !== 'none');
      if (remaining.length === 0) {
        setTimeout(() => {
          alert(`Game Over! Final Score: ${score}`);
          updateLeaderboard('Safe Spot Game', score);
          closeGame();
        }, 500);
      }
    });
  });
}

function initEmergencyKitGame(canvas, game) {
  let score = 0;
  let currentItem = 0;
  const items = game.items;
  
  function showItem() {
    if (currentItem >= items.length) {
      setTimeout(() => {
        alert(`Game Complete! Score: ${score}/${items.length}`);
        updateLeaderboard('Emergency Kit Quiz', score);
        closeGame();
      }, 500);
      return;
    }
    
    const item = items[currentItem];
    canvas.innerHTML = `
      <div class="game-score">Score: <span id="game-score-value">${score}</span></div>
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 2rem;">
        <div style="font-size: 5rem;">${item.icon}</div>
        <h3 style="font-size: 2rem;">${item.name}</h3>
        <p style="font-size: 1.2rem;">Should this be in your emergency kit?</p>
        <div style="display: flex; gap: 2rem;">
          <button class="btn btn-success" onclick="answerKit(true)">Yes ✓</button>
          <button class="btn btn-danger" onclick="answerKit(false)">No ✗</button>
        </div>
      </div>
    `;
  }
  
  window.answerKit = (answer) => {
    const item = items[currentItem];
    const correct = answer === item.correct;
    
    if (correct) {
      score++;
      playSound('success');
      showNotification('Correct! ✓', 'success');
    } else {
      playSound('error');
      showNotification('Wrong! ✗', 'error');
    }
    
    currentItem++;
    setTimeout(showItem, 800);
  };
  
  showItem();
}

function initEvacuationGame(canvas, game) {
  let score = 0;
  let playerX = 10;
  let playerY = 10;
  const exitX = 90;
  const exitY = 90;
  
  canvas.innerHTML = `
    <div class="game-score">Score: <span id="game-score-value">0</span></div>
    <div id="maze-container" style="width: 100%; height: 100%; background: #f0f0f0; position: relative;">
      <div id="player" style="position: absolute; left: ${playerX}%; top: ${playerY}%; width: 30px; height: 30px; background: #2563eb; border-radius: 50%; transition: all 0.2s;"></div>
      <div id="exit" style="position: absolute; left: ${exitX}%; top: ${exitY}%; width: 40px; height: 40px; background: #10b981; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">🚪</div>
      <div style="position: absolute; left: 30%; top: 20%; width: 40%; height: 10px; background: #ef4444;"></div>
      <div style="position: absolute; left: 20%; top: 50%; width: 10px; height: 30%; background: #ef4444;"></div>
      <div style="position: absolute; left: 60%; top: 40%; width: 10px; height: 40%; background: #ef4444;"></div>
    </div>
    <div style="text-align: center; margin-top: 1rem;">
      <p>Use arrow keys to navigate to the exit! Avoid obstacles!</p>
    </div>
  `;
  
  const player = document.getElementById('player');
  
  document.addEventListener('keydown', (e) => {
    const step = 5;
    
    switch(e.key) {
      case 'ArrowUp':
        playerY = Math.max(0, playerY - step);
        break;
      case 'ArrowDown':
        playerY = Math.min(95, playerY + step);
        break;
      case 'ArrowLeft':
        playerX = Math.max(0, playerX - step);
        break;
      case 'ArrowRight':
        playerX = Math.min(95, playerX + step);
        break;
    }
    
    player.style.left = playerX + '%';
    player.style.top = playerY + '%';
    
    score++;
    document.getElementById('game-score-value').textContent = score;
    
    // Check if reached exit
    if (Math.abs(playerX - exitX) < 5 && Math.abs(playerY - exitY) < 5) {
      playSound('success');
      alert(`Congratulations! You escaped in ${score} moves!`);
      updateLeaderboard('Evacuation Route', 1000 - score);
      closeGame();
    }
  });
}

function closeGame() {
  const modal = document.getElementById('game-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  loadGamesPage();
}

function updateLeaderboard(gameName, score) {
  const entry = {
    name: 'Player',
    game: gameName,
    score: score,
    date: new Date().toISOString()
  };
  
  AppState.leaderboard.push(entry);
  AppState.leaderboard.sort((a, b) => b.score - a.score);
  AppState.leaderboard = AppState.leaderboard.slice(0, 10); // Keep top 10
  
  localStorage.setItem('leaderboard', JSON.stringify(AppState.leaderboard));
}

function loadLeaderboard() {
  const leaderboardContainer = document.getElementById('leaderboard-container');
  if (!leaderboardContainer) return;
  
  leaderboardContainer.innerHTML = '';
  
  if (AppState.leaderboard.length === 0) {
    leaderboardContainer.innerHTML = '<p class="text-center">No scores yet. Play games to get on the leaderboard!</p>';
    return;
  }
  
  AppState.leaderboard.forEach((entry, index) => {
    const item = document.createElement('div');
    item.className = 'leaderboard-item';
    item.innerHTML = `
      <div class="leaderboard-rank">#${index + 1}</div>
      <div class="leaderboard-name">${entry.game}</div>
      <div class="leaderboard-score">${entry.score}</div>
    `;
    leaderboardContainer.appendChild(item);
  });
}

// ===================================
// VOICE ASSISTANT
// ===================================

let voiceActive = false;
let recognition;

function toggleVoiceAssistant() {
  const voiceBtn = document.querySelector('.voice-btn');
  
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert('Voice recognition not supported in your browser');
    return;
  }
  
  if (!voiceActive) {
    startVoiceRecognition();
    voiceBtn.classList.add('active');
    voiceActive = true;
  } else {
    stopVoiceRecognition();
    voiceBtn.classList.remove('active');
    voiceActive = false;
  }
}

function startVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  
  recognition.continuous = true;
  recognition.interimResults = false;
  
  recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
    handleVoiceCommand(transcript);
  };
  
  recognition.start();
  speakText('Voice assistant activated. How can I help you?');
}

function stopVoiceRecognition() {
  if (recognition) {
    recognition.stop();
    speakText('Voice assistant deactivated');
  }
}

function handleVoiceCommand(command) {
  console.log('Voice command:', command);
  
  if (command.includes('alert') || command.includes('warning')) {
    speakText('Checking for active alerts');
    window.location.href = 'alerts.html';
  } else if (command.includes('learn') || command.includes('module')) {
    speakText('Opening learning modules');
    window.location.href = 'modules.html';
  } else if (command.includes('drill') || command.includes('practice')) {
    speakText('Opening virtual drills');
    window.location.href = 'drills.html';
  } else if (command.includes('emergency') || command.includes('help')) {
    speakText('Opening emergency contacts');
    window.location.href = 'emergency.html';
  } else if (command.includes('game') || command.includes('play')) {
    speakText('Opening games section');
    window.location.href = 'games.html';
  } else if (command.includes('home')) {
    speakText('Going to home page');
    window.location.href = 'index.html';
  } else {
    speakText('Sorry, I did not understand that command');
  }
}

function speakText(text) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    speechSynthesis.speak(utterance);
  }
}

// ===================================
// NOTIFICATIONS
// ===================================

function showNotification(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s ease reverse';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// ===================================
// SOUND EFFECTS
// ===================================

function playSound(type) {
  if (!AppState.notifications) return;
  
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'success':
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
    case 'error':
      oscillator.frequency.value = 200;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      break;
    case 'alert':
      oscillator.frequency.value = 440;
      oscillator.type = 'square';
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
      setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        osc2.connect(gainNode);
        osc2.frequency.value = 880;
        osc2.type = 'square';
        osc2.start(audioContext.currentTime);
        osc2.stop(audioContext.currentTime + 0.2);
      }, 200);
      break;
  }
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('active');
  }
});

// Export functions for HTML onclick handlers
window.openModule = openModule;
window.closeModule = closeModule;
window.startGame = startGame;
window.closeGame = closeGame;
window.startDrill = startDrill;
window.closeDrill = closeDrill;
window.addEmergencyContact = addEmergencyContact;
window.removeContact = removeContact;
window.callEmergency = callEmergency;
window.triggerSOS = triggerSOS;
window.closeModal = closeModal;
