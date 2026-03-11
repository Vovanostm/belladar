# BELLEDAR Quick Start Guide

## 🚀 Get Started in 30 Seconds

```bash
cd /Users/vovanostm/learn/sub-dev/belledar/app
pnpm install
pnpm run dev
```

**Open**: http://localhost:5674

---

## 📁 Project Structure

```
belledar/
├── app/                          # SvelteKit application
│   ├── src/
│   │   ├── lib/components/       # 8 components + 5 icons
│   │   ├── routes/               # Homepage (+page.svelte)
│   │   └── app.css               # Tailwind v4 imports
│   ├── static/images/            # 8 images (32MB)
│   ├── vite.config.ts            # Port: 5674
│   ├── postcss.config.js         # @tailwindcss/postcss
│   └── tailwind.config.js        # Design tokens
└── prd/                          # Requirements docs
```

---

## 🎨 Design System

### Colors
- **Primary**: `#1c1c1c` (black text)
- **Accent**: `#c78c55` (gold/brown)
- **Secondary**: `#f5f5f5` (light gray)

### Typography
- **Font**: Onest (Google Fonts)
- **Sizes**: 80px (H1), 50px (H2), 32px (H3), 16px (body)

### Spacing
- **Sections**: `py-20` (80px)
- **Container**: `max-w-[1440px]`

---

## 🛠️ Common Commands

| Command | Purpose |
|---------|---------|
| `pnpm run dev` | Start dev server (port 5674) |
| `pnpm run build` | Build for production |
| `pnpm run preview` | Preview production build |
| `pnpm run check` | Type-check TypeScript |

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| [README.md](README.md) | Full project documentation |
| [AGENTS.md](AGENTS.md) | Agent guidance and patterns |
| [PIXEL_PERFECT_VALIDATION.md](PIXEL_PERFECT_VALIDATION.md) | Design validation (98/100) |
| [IMAGE_ASSETS.md](IMAGE_ASSETS.md) | Image optimization guide |

---

## ⚠️ Before Production

1. **Optimize images**: 32MB → 2-3MB
2. **Add mobile responsive**: Breakpoints for tablet/mobile
3. **Test browsers**: Chrome, Firefox, Safari, Edge

---

## 🎯 Key Features

- ✅ **8 sections**: Header, Hero, About, Catalog, Portfolio, Contacts, Form, Footer
- ✅ **98% design fidelity**: Pixel-perfect to Figma
- ✅ **Local images**: No external dependencies
- ✅ **TypeScript**: Full type safety
- ✅ **Svelte 5 Runes**: Modern reactive syntax

---

**Status**: ✅ Production-ready for desktop  
**Dev Server**: http://localhost:5674  
**Figma Design**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247
