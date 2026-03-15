/* ============================================
   SAHAYAK-2026 — App Logic & Navigation
   Calm · Inclusive · Empowering
   ============================================ */

// ---------- State ----------
const state = {
  currentScreen: 'screen-splash',
  userType: null,           // 'user' or 'caregiver'
  selectedDisability: null, // 'visual', 'hearing', 'motor'
  onboardingSlide: 0,
  screenOrder: [
    'screen-splash',
    'screen-login',
    'screen-usertype',
    'screen-disability',
    'screen-preferences',
    'screen-caregiver',
    'screen-emergency',
    'screen-privacy'
    // dashboard added dynamically
  ],
  progressScreens: [
    'screen-login',
    'screen-usertype',
    'screen-disability',
    'screen-preferences',
    'screen-caregiver',
    'screen-emergency',
    'screen-privacy'
  ]
};

// Onboarding slide data
const onboardingSlides = [
  {
    img: 'assets/onboarding-visual.png',
    alt: 'Person with visual impairment using assistive technology',
    desc: 'Take a deep breath. This app helps you navigate the world more independently using assistive technology.'
  },
  {
    img: 'assets/onboarding-hearing.png',
    alt: 'Person with hearing impairment using transcription features',
    desc: 'Live transcription, emotion tagging, and sound alerts help you stay connected and aware.'
  },
  {
    img: 'assets/onboarding-motor.png',
    alt: 'Person with motor impairment using voice commands',
    desc: 'Voice commands, predictive actions, and simplified interfaces give you full control.'
  }
];

// ---------- Navigation ----------
function navigateTo(targetId) {
  const currentEl = document.getElementById(state.currentScreen);
  const targetEl = document.getElementById(targetId);
  if (!currentEl || !targetEl || targetId === state.currentScreen) return;

  // Build full screen list including dashboards
  const allScreens = [
    ...state.screenOrder,
    'screen-dash-visual',
    'screen-dash-hearing',
    'screen-dash-motor'
  ];

  const currentIndex = allScreens.indexOf(state.currentScreen);
  const targetIndex = allScreens.indexOf(targetId);
  const goingForward = targetIndex > currentIndex || targetIndex === -1;

  // Slide out current
  currentEl.classList.remove('active');
  currentEl.classList.add(goingForward ? 'slide-left' : 'slide-right');

  // Prepare target
  targetEl.classList.remove('slide-left', 'slide-right');
  targetEl.classList.add(goingForward ? 'slide-right' : 'slide-left');
  void targetEl.offsetWidth;

  requestAnimationFrame(() => {
    targetEl.classList.remove('slide-left', 'slide-right');
    targetEl.classList.add('active');
  });

  state.currentScreen = targetId;
  updateProgressBar(targetId);
  updateBottomNav(targetId);
}

// ---------- Progress Bar ----------
function updateProgressBar(screenId) {
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const dotsContainer = document.getElementById('progressDots');

  const stepIndex = state.progressScreens.indexOf(screenId);
  const isDashboard = screenId.startsWith('screen-dash');

  if (screenId === 'screen-splash' || isDashboard) {
    progressBar.style.display = 'none';
    return;
  }

  if (stepIndex === -1) {
    progressBar.style.display = 'none';
    return;
  }

  progressBar.style.display = 'block';

  const total = state.progressScreens.length;
  const fillPercent = ((stepIndex + 1) / total) * 100;
  progressFill.style.width = fillPercent + '%';

  // Render dots
  dotsContainer.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = 'progress-dot';
    if (i < stepIndex) dot.classList.add('done');
    if (i === stepIndex) dot.classList.add('active');
    dotsContainer.appendChild(dot);
  }
}

// ---------- Bottom Nav & FAB ----------
function updateBottomNav(screenId) {
  const isDashboard = screenId.startsWith('screen-dash');
  const bottomNav = document.getElementById('bottomNav');
  const fabMic = document.getElementById('fabMic');

  if (isDashboard) {
    bottomNav.classList.add('visible');
    fabMic.classList.add('visible');
    updateDashboardInfo();
  } else {
    bottomNav.classList.remove('visible');
    fabMic.classList.remove('visible');
  }
}

function setOnboardingSlide(index) {
  state.onboardingSlide = index;
  const slide = onboardingSlides[index];

  document.getElementById('splashImg').src = slide.img;
  document.getElementById('splashImg').alt = slide.alt;
  document.getElementById('splashDesc').textContent = slide.desc;

  // Update dots
  document.querySelectorAll('.onboarding-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
}

// Auto-rotate onboarding
let onboardingInterval = null;

function startOnboardingRotation() {
  onboardingInterval = setInterval(() => {
    const next = (state.onboardingSlide + 1) % onboardingSlides.length;
    setOnboardingSlide(next);
  }, 4000);
}

function stopOnboardingRotation() {
  if (onboardingInterval) {
    clearInterval(onboardingInterval);
    onboardingInterval = null;
  }
}

// ---------- User Type Selection ----------
function selectUserType(card, type) {
  document.querySelectorAll('.type-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  state.userType = type;
}

// ---------- Disability Selection ----------
function selectDisability(card, type) {
  document.querySelectorAll('.disability-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  state.selectedDisability = type;
}

// ---------- Go to Preferences ----------
function goToPreferences() {
  // Show/hide preference groups based on disability
  document.getElementById('prefVisual').style.display = state.selectedDisability === 'visual' ? 'block' : 'none';
  document.getElementById('prefHearing').style.display = state.selectedDisability === 'hearing' ? 'block' : 'none';
  document.getElementById('prefMotor').style.display = state.selectedDisability === 'motor' ? 'block' : 'none';

  navigateTo('screen-preferences');
}

// ---------- Go to Dashboard ----------
function goToDashboard() {
  let dashScreen = 'screen-dash-visual'; // default

  if (state.selectedDisability === 'hearing') {
    dashScreen = 'screen-dash-hearing';
  } else if (state.selectedDisability === 'motor') {
    dashScreen = 'screen-dash-motor';
  }

  navigateTo(dashScreen);
}

// ---------- Dashboard Info ----------
function updateDashboardInfo() {
  const nameInput = document.getElementById('fullName');
  const name = nameInput && nameInput.value.trim() ? nameInput.value.trim().split(' ')[0] : 'User';
  const initial = name.charAt(0).toUpperCase();

  // Update greeting time
  const hour = new Date().getHours();
  let greeting = 'Good morning';
  if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
  if (hour >= 17 && hour < 21) greeting = 'Good evening';
  if (hour >= 21 || hour < 5) greeting = 'Good night';
  greeting += '';

  // Update all dashboards
  ['Visual', 'Hearing', 'Motor'].forEach(type => {
    const avatar = document.getElementById('dashAvatar' + type);
    const userName = document.getElementById('userName' + type);
    const greetEl = document.getElementById('greeting' + type);

    if (avatar) avatar.textContent = initial;
    if (userName) userName.textContent = name;
    if (greetEl) greetEl.textContent = greeting;
  });
}

// ---------- Preference Chips ----------
function toggleChip(chip) {
  // If inside same section, deselect others (radio behavior)
  const section = chip.closest('.preference-section');
  if (section) {
    section.querySelectorAll('.preference-chip').forEach(c => c.classList.remove('selected'));
  }
  chip.classList.add('selected');
}

// ---------- Toggle Switch ----------
function toggleSwitch(switchEl) {
  switchEl.classList.toggle('active');
}

// ---------- Permission Toggle ----------
function togglePermission(item) {
  item.classList.toggle('checked');
  const checkbox = item.querySelector('.permission-checkbox');
  checkbox.textContent = item.classList.contains('checked') ? '✓' : '';
}

// ---------- Collapsible ----------
function toggleCollapsible(contentId, headerId) {
  const content = document.getElementById(contentId);
  const header = document.getElementById(headerId);
  content.classList.toggle('open');
  header.classList.toggle('open');
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  // Bottom nav clicks
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Start onboarding rotation
  startOnboardingRotation();

  // Touch/swipe on onboarding
  const splashScreen = document.getElementById('screen-splash');
  let touchStartX = 0;

  splashScreen.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopOnboardingRotation();
  });

  splashScreen.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left → next
        const next = Math.min(state.onboardingSlide + 1, onboardingSlides.length - 1);
        setOnboardingSlide(next);
      } else {
        // Swipe right → prev
        const prev = Math.max(state.onboardingSlide - 1, 0);
        setOnboardingSlide(prev);
      }
    }
    startOnboardingRotation();
  });
});
