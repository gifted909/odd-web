// ODDSETAZ SPORTS - Enhanced Real-Time Features
// ================================================

// Configuration
const CONFIG = {
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'admin123',
    UPDATE_INTERVALS: {
        LIVE_SCORES: 15000,      // 15 seconds
        NEWS: 180000,            // 3 minutes
        TICKER: 10000,           // 10 seconds
        PREDICTIONS: 300000,     // 5 minutes
        WEATHER: 600000,         // 10 minutes
        STATS: 30000             // 30 seconds
    },
    APIS: {
        FOOTBALL: 'https://api.football-data.org/v4',
        WEATHER: 'https://api.open-meteo.com/v1',
        NEWS: 'https://newsapi.org/v2'
    }
};

// State
const state = {
    isAdmin: false,
    currentSlide: 0,
    matches: [],
    news: [],
    weather: null,
    notifications: [],
    userPreferences: loadUserPreferences(),
    liveBets: [],
    trending: {
        players: [],
        teams: [],
        hashtags: []
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    showLoader();
    
    await Promise.all([
        initLoader(),
        initNavigation(),
        initHeroSlider(),
        initLiveScores(),
        initNews(),
        initPredictions(),
        initLiveTicker(),
        initWeatherWidget(),
        initLiveChat(),
        initNotifications(),
        initBettingOdds(),
        initTrendingWidget(),
        initMatchTracker(),
        initAdminPanel()
    ]);
    
    hideLoader();
    startRealtimeUpdates();
    showToast('🚀 Welcome to ODDSETAZ SPORTS!', 'success');
}

// ============================================
// LOADER
// ============================================
function showLoader() {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.remove('hidden');
}

function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => loader.style.display = 'none', 500);
    }
}

function initLoader() {
    const progress = document.querySelector('.loader-progress');
    if (progress) {
        progress.style.animation = 'none';
        setTimeout(() => {
            progress.style.animation = 'loading 1.5s ease-in-out forwards';
        }, 100);
    }
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.style.background = window.scrollY > 100 
                ? 'rgba(20, 27, 45, 0.98)' 
                : 'rgba(20, 27, 45, 0.95)';
        });
    }
    
    // Mobile nav
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navToggle.innerHTML = navLinks.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
    }
    
    // Active link highlighting
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            if (scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });
    
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                // Close mobile menu
                navLinks?.classList.remove('active');
            }
        });
    });
}

// ============================================
// HERO SLIDER
// ============================================
function initHeroSlider() {
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('hero-dots');
    
    if (!slides.length || !dotsContainer) return;
    
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'dot' + (index === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });
    
    function goToSlide(index) {
        slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
        dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
        state.currentSlide = index;
    }
    
    // Auto-advance
    setInterval(() => {
        const next = (state.currentSlide + 1) % slides.length;
        goToSlide(next);
    }, 5000);
}

// ============================================
// LIVE SCORES - Enhanced
// ============================================
function initLiveScores() {
    fetchLiveMatches();
    
    // Refresh button
    const refreshBtn = document.getElementById('refresh-data');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.classList.add('spinning');
            await fetchLiveMatches();
            setTimeout(() => refreshBtn.classList.remove('spinning'), 1000);
            showToast('✅ Live scores updated!', 'success');
        });
    }
    
    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterMatches(btn.dataset.filter);
        });
    });
}

async function fetchLiveMatches() {
    // Multiple API endpoints with fallbacks
    const endpoints = [
        'https://api.allorigins.win/raw?url=https://www.sofascore.com/api/v1/sport/football/events/live',
        'https://api.codetabs.com/v1/proxy?quest=https://api.football-data.org/v4/matches'
    ];
    
    let matches = [];
    
    for (const endpoint of endpoints) {
        try {
            const response = await fetch(endpoint);
            if (response.ok) {
                const data = await response.json();
                matches = parseMatches(data);
                if (matches.length) break;
            }
        } catch (e) {
            console.log('API fallback...');
        }
    }
    
    // Use realistic sample data if APIs fail
    if (!matches.length) {
        matches = generateRealisticMatches();
    }
    
    state.matches = matches;
    renderLiveMatches(matches);
}

function generateRealisticMatches() {
    const leagues = ['Premier League', 'Champions League', 'La Liga', 'Bundesliga', 'Serie A'];
    const teams = [
        { name: 'Manchester City', league: 'Premier League' },
        { name: 'Liverpool', league: 'Premier League' },
        { name: 'Arsenal', league: 'Premier League' },
        { name: 'Real Madrid', league: 'La Liga' },
        { name: 'Barcelona', league: 'La Liga' },
        { name: 'Bayern Munich', league: 'Bundesliga' },
        { name: 'Juventus', league: 'Serie A' },
        { name: 'PSG', league: 'Ligue 1' },
        { name: 'Chelsea', league: 'Premier League' },
        { name: 'Manchester United', league: 'Premier League' }
    ];
    
    const matches = [];
    const now = new Date();
    
    // Generate 6 live/finished matches
    for (let i = 0; i < 6; i++) {
        const home = teams[Math.floor(Math.random() * teams.length)];
        let away = teams[Math.floor(Math.random() * teams.length)];
        while (away.name === home.name) {
            away = teams[Math.floor(Math.random() * teams.length)];
        }
        
        const isLive = Math.random() > 0.3;
        const homeScore = Math.floor(Math.random() * 4);
        const awayScore = Math.floor(Math.random() * 3);
        
        matches.push({
            home: home.name,
            away: away.name,
            homeScore,
            awayScore,
            status: isLive ? 'LIVE' : (Math.random() > 0.5 ? 'FT' : 'HT'),
            time: isLive ? `${Math.floor(Math.random() * 45 + 1)}'` : 'FT',
            league: home.league,
            id: i
        });
    }
    
    return matches;
}

function parseMatches(data) {
    if (data.events) {
        return data.events.slice(0, 10).map(event => ({
            home: event.homeTeam?.name || 'Home',
            away: event.awayTeam?.name || 'Away',
            homeScore: event.homeScore?.current || 0,
            awayScore: event.awayScore?.current || 0,
            status: event.status?.type === 'inprogress' ? 'LIVE' : event.status?.type?.toUpperCase(),
            time: event.time?.current || '',
            league: event.tournament?.name || 'League'
        }));
    }
    return [];
}

function renderLiveMatches(matches) {
    const container = document.getElementById('live-matches-grid');
    if (!container) return;
    
    container.innerHTML = '';
    
    matches.forEach(match => {
        const card = createMatchCard(match);
        container.appendChild(card);
    });
}

function createMatchCard(match) {
    const card = document.createElement('div');
    card.className = 'match-card';
    card.dataset.status = match.status.toLowerCase();
    
    const statusClass = match.status.toLowerCase();
    const statusText = match.status === 'LIVE' ? '🔴 LIVE' : match.status;
    
    card.innerHTML = `
        <div class="match-header">
            <span class="match-league"><i class="fas fa-trophy"></i> ${match.league}</span>
            <span class="match-status ${statusClass}">${statusText}</span>
        </div>
        <div class="match-teams">
            <div class="team home">
                <div class="team-info">
                    <span class="team-name">${match.home}</span>
                </div>
            </div>
            <div class="match-score-display">
                <span class="home-score">${match.homeScore}</span>
                <span class="score-divider">-</span>
                <span class="away-score">${match.awayScore}</span>
            </div>
            <div class="team away">
                <div class="team-info">
                    <span class="team-name">${match.away}</span>
                </div>
            </div>
        </div>
        <div class="match-footer">
            <span class="match-time"><i class="fas fa-clock"></i> ${match.time}</span>
            <button class="btn-watch" onclick="window.open('https://www.sofascore.com', '_blank')">
                <i class="fas fa-play"></i> Watch
            </button>
        </div>
    `;
    
    return card;
}

function filterMatches(filter) {
    const cards = document.querySelectorAll('.match-card');
    cards.forEach(card => {
        const status = card.dataset.status;
        if (filter === 'all') {
            card.style.display = 'block';
        } else if (filter === 'live') {
            card.style.display = status === 'live' ? 'block' : 'none';
        } else if (filter === 'finished') {
            card.style.display = (status === 'ft' || status === 'finished') ? 'block' : 'none';
        }
    });
}

// ============================================
// ENHANCED NEWS WITH IMAGES
// ============================================
function initNews() {
    fetchEnhancedNews();
    
    // News filters
    document.querySelectorAll('.news-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.news-filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterNews(btn.dataset.category);
        });
    });
}

async function fetchEnhancedNews() {
    // Enhanced news with real images
    const newsItems = [
        {
            title: 'Champions League Quarter-Finals: Real Madrid vs Arsenal Preview',
            excerpt: 'All eyes on Bernabeu as Gunners look to upset holders. Arteta tactical masterplan revealed...',
            category: 'Matches',
            image: 'https://images.unsplash.com/photo-1522778119026-d647f0565c6a?w=800',
            source: 'ESPN',
            featured: true,
            timestamp: new Date().getTime() - 3600000
        },
        {
            title: 'Chelsea & Newcastle Battle for £69.9m Goncalo Ramos',
            excerpt: 'PSG striker ready to quit French giants this summer. Contact established with Premier League clubs...',
            category: 'Transfers',
            image: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=400',
            source: 'TeamTalk',
            timestamp: new Date().getTime() - 7200000
        },
        {
            title: 'Arsenal Lead €100m Race for Yan Diomande',
            excerpt: 'Gunners ahead of Liverpool in chase for RB Leipzig winger. Arteta eyes major summer signing...',
            category: 'Transfers',
            image: 'https://images.unsplash.com/photo-1489944440615-453fc2b6c9c9?w=400',
            source: 'FootballTransfers',
            timestamp: new Date().getTime() - 10800000
        },
        {
            title: 'Premier League Title Race Heats Up',
            excerpt: 'Liverpool under pressure as City and Arsenal close gap. Every point crucial in tightest title race in years...',
            category: 'Matches',
            image: 'https://images.unsplash.com/photo-1518091042644-5018c39947e9?w=400',
            source: 'Goal.com',
            timestamp: new Date().getTime() - 14400000
        },
        {
            title: 'Haaland Sets New Premier League Record',
            excerpt: 'Norwegian striker breaks single-season goal record with stunning hat-trick against United...',
            category: 'Matches',
            image: 'https://images.unsplash.com/photo-1560272564-c3834ae7e46c?w=400',
            source: 'BBC Sport',
            timestamp: new Date().getTime() - 18000000
        }
    ];
    
    renderEnhancedNews(newsItems);
}

function renderEnhancedNews(newsItems) {
    const featuredContainer = document.getElementById('news-featured');
    const gridContainer = document.getElementById('news-grid');
    
    if (!featuredContainer || !gridContainer) return;
    
    // Featured news
    const featured = newsItems.find(n => n.featured);
    if (featured) {
        const timeAgo = getTimeAgo(featured.timestamp);
        featuredContainer.innerHTML = `
            <article class="news-card featured" data-category="${featured.category.toLowerCase()}" onclick="window.open('${featured.url || '#'}', '_blank')">
                <div class="news-image-container">
                    <img src="${featured.image}" alt="${featured.title}" loading="lazy">
                    <div class="news-overlay"></div>
                </div>
                <div class="news-content">
                    <span class="news-category">${featured.category}</span>
                    <h3 class="news-title">${featured.title}</h3>
                    <p class="news-excerpt">${featured.excerpt}</p>
                    <div class="news-meta">
                        <span><i class="fas fa-newspaper"></i> ${featured.source}</span>
                        <span><i class="fas fa-clock"></i> ${timeAgo}</span>
                    </div>
                </div>
            </article>
        `;
    }
    
    // Grid news
    const gridNews = newsItems.filter(n => !n.featured);
    gridContainer.innerHTML = '';
    
    gridNews.forEach(item => {
        const timeAgo = getTimeAgo(item.timestamp);
        const card = document.createElement('article');
        card.className = 'news-card';
        card.dataset.category = item.category.toLowerCase();
        card.onclick = () => window.open(item.url || '#', '_blank');
        card.innerHTML = `
            <div class="news-image-container">
                <img src="${item.image}" alt="${item.title}" loading="lazy">
            </div>
            <div class="news-content">
                <span class="news-category">${item.category}</span>
                <h3 class="news-title">${item.title}</h3>
                <p class="news-excerpt">${item.excerpt}</p>
                <div class="news-meta">
                    <span>${item.source}</span>
                    <span>${timeAgo}</span>
                </div>
            </div>
        `;
        gridContainer.appendChild(card);
    });
}

function getTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

function filterNews(category) {
    const cards = document.querySelectorAll('.news-card');
    cards.forEach(card => {
        if (category === 'all') {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease';
        } else {
            const cardCategory = card.dataset.category;
            const show = cardCategory === category;
            card.style.display = show ? 'block' : 'none';
            if (show) card.style.animation = 'fadeIn 0.3s ease';
        }
    });
}

// ============================================
// PREDICTIONS WITH ODDS
// ============================================
function initPredictions() {
    const predictionList = document.getElementById('prediction-list');
    if (!predictionList) return;
    
    const predictions = [
        { match: 'Real Madrid vs Arsenal', prediction: 'Over 2.5 Goals', confidence: 78, odds: '1.85', tip: 'BTTS' },
        { match: 'Bayern vs Barcelona', prediction: 'Bayern Win', confidence: 72, odds: '2.10', tip: 'Home Win' },
        { match: 'PSG vs Dortmund', prediction: 'PSG Win & Over 2.5', confidence: 68, odds: '2.45', tip: 'Combo' },
        { match: 'Liverpool vs Chelsea', prediction: 'Liverpool Win', confidence: 75, odds: '1.65', tip: 'Home Win' }
    ];
    
    predictions.forEach(pred => {
        const card = document.createElement('div');
        card.className = 'prediction-card';
        card.innerHTML = `
            <div class="prediction-header">
                <h4>${pred.match}</h4>
                <span class="odds-badge">@${pred.odds}</span>
            </div>
            <div class="prediction-main">
                <span class="prediction-text">${pred.prediction}</span>
                <span class="tip-badge">${pred.tip}</span>
            </div>
            <div class="confidence-bar-container">
                <div class="confidence-bar-bg">
                    <div class="confidence-bar-fill" style="width: ${pred.confidence}%"></div>
                </div>
                <span class="confidence-text">${pred.confidence}% confidence</span>
            </div>
            <a href="https://t.me/oddsetazsportsbot" target="_blank" class="btn-telegram small">
                <i class="fab fa-telegram-plane"></i> Get This Tip
            </a>
        `;
        predictionList.appendChild(card);
    });
}

// ============================================
// LIVE TICKER
// ============================================
function initLiveTicker() {
    updateTicker();
}

function updateTicker() {
    const ticker = document.getElementById('live-ticker-content');
    if (!ticker) return;
    
    const scores = state.matches.length > 0 
        ? state.matches.map(m => `${m.home} ${m.homeScore}-${m.awayScore} ${m.away} ${m.status === 'LIVE' ? '(' + m.time + ')' : ''}`)
        : [
            'Real Madrid 2-1 Man City (72\')',
            'Arsenal 1-1 Bayern (58\')',
            'Liverpool 3-0 Chelsea (FT)',
            'Barcelona 2-2 PSG (HT)'
        ];
    
    ticker.innerHTML = scores.map(s => `<span class="ticker-item">${s}</span>`).join('');
}

// ============================================
// WEATHER WIDGET
// ============================================
function initWeatherWidget() {
    // Add weather widget to hero section
    const hero = document.querySelector('.hero-content');
    if (!hero) return;
    
    const weatherWidget = document.createElement('div');
    weatherWidget.className = 'weather-widget';
    weatherWidget.innerHTML = `
        <i class="fas fa-cloud-sun"></i>
        <span class="weather-temp">--°C</span>
        <span class="weather-loc">London</span>
    `;
    hero.appendChild(weatherWidget);
    
    fetchWeather();
}

async function fetchWeather() {
    try {
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true');
        const data = await response.json();
        
        const temp = Math.round(data.current_weather.temperature);
        const widget = document.querySelector('.weather-widget');
        if (widget) {
            widget.querySelector('.weather-temp').textContent = `${temp}°C`;
        }
    } catch (e) {
        console.log('Weather fetch failed');
    }
}

// ============================================
// LIVE CHAT
// ============================================
function initLiveChat() {
    // Add chat toggle button
    const footer = document.querySelector('.footer');
    if (!footer) return;
    
    const chatToggle = document.createElement('button');
    chatToggle.className = 'chat-toggle';
    chatToggle.innerHTML = '<i class="fas fa-comments"></i> Live Chat';
    chatToggle.onclick = toggleChat;
    document.body.appendChild(chatToggle);
}

function toggleChat() {
    // Implementation for chat modal
    showToast('💬 Join our Telegram for live chat!', 'info');
    setTimeout(() => {
        window.open('https://t.me/oddsetaz', '_blank');
    }, 1000);
}

// ============================================
// NOTIFICATIONS SYSTEM
// ============================================
function initNotifications() {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        setTimeout(() => {
            Notification.requestPermission();
        }, 5000);
    }
}

function sendNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/images/logo.png' });
    }
}

// ============================================
// BETTING ODDS WIDGET
// ============================================
function initBettingOdds() {
    // Add odds widget
    const predictionsSection = document.getElementById('predictions');
    if (!predictionsSection) return;
    
    const oddsWidget = document.createElement('div');
    oddsWidget.className = 'odds-widget';
    oddsWidget.innerHTML = `
        <h3><i class="fas fa-chart-line"></i> Live Odds</h3>
        <div class="odds-list" id="live-odds">
            <div class="odds-item">
                <span>Man City vs Arsenal</span>
                <span class="odds">1.85 | 3.40 | 4.20</span>
            </div>
            <div class="odds-item">
                <span>Real Madrid vs PSG</span>
                <span class="odds">2.10 | 3.50 | 3.20</span>
            </div>
        </div>
    `;
    predictionsSection.querySelector('.predictions-container')?.appendChild(oddsWidget);
}

// ============================================
// TRENDING WIDGET
// ============================================
function initTrendingWidget() {
    const trending = {
        players: ['Haaland', 'Mbappe', 'Bellingham'],
        teams: ['Man City', 'Real Madrid', 'Arsenal'],
        hashtags: ['#UCL', '#PremierLeague', '#TransferNews']
    };
    
    // Could add a trending sidebar
}

// ============================================
// MATCH TRACKER
// ============================================
function initMatchTracker() {
    // Track specific matches
    const trackerHTML = `
        <div class="match-tracker hidden" id="match-tracker">
            <div class="tracker-header">
                <span>Live Tracker</span>
                <button onclick="closeTracker()">&times;</button>
            </div>
            <div class="tracker-content"></div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', trackerHTML);
}

// ============================================
// REAL-TIME UPDATES LOOP
// ============================================
function startRealtimeUpdates() {
    // Update live scores every 15 seconds
    setInterval(() => {
        if (state.matches.length > 0) {
            updateMatchTimes();
            renderLiveMatches(state.matches);
            updateTicker();
        }
    }, CONFIG.UPDATE_INTERVALS.LIVE_SCORES);
    
    // Update news every 3 minutes
    setInterval(() => {
        fetchEnhancedNews();
    }, CONFIG.UPDATE_INTERVALS.NEWS);
    
    // Update ticker every 10 seconds
    setInterval(() => {
        updateTicker();
    }, CONFIG.UPDATE_INTERVALS.TICKER);
    
    // Update weather every 10 minutes
    setInterval(() => {
        fetchWeather();
    }, CONFIG.UPDATE_INTERVALS.WEATHER);
    
    // Simulate live updates
    setInterval(() => {
        simulateLiveEvents();
    }, 30000);
}

function updateMatchTimes() {
    state.matches.forEach(match => {
        if (match.status === 'LIVE' && match.time.includes('\'')) {
            const mins = parseInt(match.time);
            if (!isNaN(mins) && mins < 90) {
                match.time = (mins + 1) + '\'';
            }
        }
    });
}

function simulateLiveEvents() {
    // Randomly update scores for demo
    if (Math.random() > 0.7 && state.matches.length > 0) {
        const randomMatch = state.matches[Math.floor(Math.random() * state.matches.length)];
        if (randomMatch.status === 'LIVE') {
            if (Math.random() > 0.5) {
                randomMatch.homeScore++;
            } else {
                randomMatch.awayScore++;
            }
            renderLiveMatches(state.matches);
            showToast(`⚽ GOAL! ${randomMatch.home} ${randomMatch.homeScore}-${randomMatch.awayScore} ${randomMatch.away}`, 'success');
        }
    }
}

// ============================================
// ADMIN PANEL
// ============================================
function initAdminPanel() {
    const modal = document.getElementById('admin-modal');
    const panel = document.getElementById('admin-panel');
    const loginBtn = document.getElementById('admin-login');
    const cancelBtn = document.getElementById('admin-cancel');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const triggerBtn = document.getElementById('admin-trigger-btn');
    
    if (triggerBtn) {
        triggerBtn.addEventListener('click', () => modal?.classList.add('active'));
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => modal?.classList.remove('active'));
    }
    
    if (loginBtn) {
        loginBtn.addEventListener('click', handleAdminLogin);
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleAdminLogout);
    }
    
    // Admin nav
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            switchAdminSection(section);
            document.querySelectorAll('.admin-nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    initAdminFeatures();
}

function handleAdminLogin() {
    const username = document.getElementById('admin-username')?.value;
    const password = document.getElementById('admin-password')?.value;
    
    if (username === CONFIG.ADMIN_USERNAME && password === CONFIG.ADMIN_PASSWORD) {
        state.isAdmin = true;
        document.getElementById('admin-modal')?.classList.remove('active');
        document.getElementById('admin-panel')?.classList.add('active');
        showToast('✅ Welcome, Admin!', 'success');
    } else {
        const errorDiv = document.getElementById('login-error');
        if (errorDiv) errorDiv.textContent = '❌ Invalid credentials';
        showToast('❌ Login failed', 'error');
    }
}

function handleAdminLogout() {
    state.isAdmin = false;
    document.getElementById('admin-panel')?.classList.remove('active');
    document.getElementById('admin-username') && (document.getElementById('admin-username').value = '');
    document.getElementById('admin-password') && (document.getElementById('admin-password').value = '');
    showToast('✅ Logged out', 'success');
}

function switchAdminSection(section) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`admin-section-${section}`)?.classList.add('active');
}

function initAdminFeatures() {
    // Initialize all admin features here
    initImageUpload();
}

function initImageUpload() {
    const uploadArea = document.getElementById('hero-upload-area');
    const fileInput = document.getElementById('hero-image-input');
    const gallery = document.getElementById('hero-image-gallery');
    
    if (!uploadArea || !fileInput) return;
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--gold)';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'rgba(244, 196, 48, 0.3)';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'rgba(244, 196, 48, 0.3)';
        handleImageFiles(e.dataTransfer.files, gallery);
    });
    
    fileInput.addEventListener('change', (e) => {
        handleImageFiles(e.target.files, gallery);
    });
}

function handleImageFiles(files, gallery) {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const item = document.createElement('div');
                item.className = 'image-gallery-item';
                item.innerHTML = `
                    <img src="${e.target.result}" alt="Uploaded">
                    <button class="remove-btn" onclick="this.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                gallery?.appendChild(item);
            };
            reader.readAsDataURL(file);
        }
    });
    showToast('✅ Images uploaded!', 'success');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
    toast.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (input) input.type = input.type === 'password' ? 'text' : 'password';
}

function loadUserPreferences() {
    const saved = localStorage.getItem('oddsetaz-preferences');
    return saved ? JSON.parse(saved) : { theme: 'dark', notifications: true };
}

function saveUserPreferences() {
    localStorage.setItem('oddsetaz-preferences', JSON.stringify(state.userPreferences));
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        document.getElementById('admin-modal')?.classList.add('active');
    }
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    }
});

console.log('🚀 ODDSETAZ SPORTS - Enhanced Edition Loaded');
console.log('💡 Press Ctrl+Shift+A for Admin Panel');