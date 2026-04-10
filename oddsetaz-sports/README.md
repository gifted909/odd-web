# ODDSETAZ SPORTS

A modern, responsive sports prediction website with live match feeds, exclusive predictions, news updates, and admin controls.

## Features

### 🏠 Home Page Sections
1. **Live Matches** - Real-time match scores with auto-refresh
2. **Exclusive Predictions** - Premium predictions via Telegram bot
3. **News Updates** - Latest sports news from top sources
4. **Contact Us** - Multiple contact channels

### 🎨 Design
- Dark theme with gold accents
- Hero slider with admin-controlled images
- Fully responsive (mobile, tablet, desktop)
- Smooth animations and transitions

### ⚡ Live Features
- Auto-updating match feed (30s interval)
- News feed updates (5min interval)
- Real-time SofaScore integration

### 🔐 Admin Panel
- **Access**: Triple-click the footer → Enter password (`admin123` by default)
- **Features**:
  - Upload/manage hero slider images
  - Edit all external links
  - Update contact information
  - Manage news sources

## Quick Start

1. Open `index.html` in a browser
2. Or deploy to any static hosting (Netlify, Vercel, GitHub Pages)

## Links

- 🏠 Live Matches: https://www.sofascore.com
- 📱 Telegram Bot: https://t.me/oddsetazsportsbot
- 💬 Telegram Channel: https://t.me/oddsetaz
- 🔗 All Links: https://linktr.ee/ODDSETAZ

## Configuration

Edit `js/app.js` to customize:
- Admin password
- Update intervals
- API endpoints

## Deployment

### Option 1: Static Hosting (Recommended)
Upload files to:
- Netlify
- Vercel
- GitHub Pages
- Surge.sh

### Option 2: Local Server
```bash
python -m http.server 8000
# or
npx serve .
```

## API Integration

The site attempts to fetch live data from:
- SofaScore API (via CORS proxies)
- RSS feeds (ESPN, Goal.com, BBC Sport)

If APIs fail, it gracefully falls back to sample data with links to real sources.

## Customization

### Change Colors
Edit `css/style.css` - CSS variables at the top:
```css
--primary-dark: #0a0e1a;
--accent-gold: #f4c430;
--accent-blue: #00d4ff;
```

### Change Admin Password
Edit `js/app.js`:
```javascript
ADMIN_PASSWORD: 'your-new-password'
```

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License
MIT - Free to use and modify.