# BELLEDAR - Furniture, Decor, and Design Studio

A modern, responsive website for BELLEDAR furniture and interior design studio, built with SvelteKit 2.x and Tailwind CSS.

## Design

The design was implemented from Figma:
- **Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247

## Tech Stack

- **Framework**: SvelteKit 2.x with Svelte 5 (Runes)
- **Styling**: Tailwind CSS v4
- **Typography**: Onest font family (via Google Fonts)
- **Package Manager**: pnpm
- **Language**: TypeScript

## Project Structure

```
app/
├── src/
│   ├── lib/
│   │   └── components/
│   │       ├── Header.svelte          # Top navigation with search
│   │       ├── Hero.svelte            # Hero section with BELLEDAR branding
│   │       ├── AboutUs.svelte         # About section with 3 steps
│   │       ├── Catalog.svelte         # Product catalog section
│   │       ├── Portfolio.svelte       # Portfolio/projects showcase
│   │       ├── Contacts.svelte        # Contact information with map
│   │       ├── ContactForm.svelte     # Lead generation form
│   │       ├── Footer.svelte          # Footer with links and info
│   │       └── icons/                 # SVG icon components
│   ├── routes/
│   │   ├── +layout.svelte             # Root layout
│   │   └── +page.svelte               # Homepage
│   └── app.css                        # Tailwind imports
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Features Implemented

### ✅ Header
- Top bar with phone numbers and utility links (Delivery, Payment, Blog)
- Main navigation with logo, search bar, and menu items
- User actions: Account, Favorites, Cart
- Promo banner for 10% discount

### ✅ Hero Section
- Full-width hero image with overlay
- Large BELLEDAR branding text
- Subtitle: "Студия мебели, декора и дизайна"
- CTA button: "Заказать дизайн"

### ✅ About Us Section
- Three-step process explanation:
  1. Знакомство и вдохновение
  2. Проект и подбор
  3. Реализация и забота
- Images showcasing interior design work
- Link to detailed about page

### ✅ Catalog Section
- Category navigation (9 categories)
- Product grid with placeholders
- Product cards with:
  - Category and article number
  - Product name
  - Price in rubles

### ✅ Portfolio Section
- Three featured projects:
  1. Интерьер загородного дома
  2. Уютная спальня в стиле ардеко
  3. Галерея ковров «Art de Vivre»
- Project images and descriptions
- "Посмотреть проект" links

### ✅ Contacts Section
- Studio address and hours
- Two phone numbers
- Map integration (placeholder)
- Link to Yandex Maps

### ✅ Contact Form
- Service type dropdown
- Name, Phone, Email, Message fields
- Submit button
- Clean, modern design

### ✅ Footer
- Four-column layout:
  - Menu links
  - Contact information
  - Company address
  - Social media links
- Copyright and legal notices
- Privacy policy link

## Getting Started

### Prerequisites

- Node.js 18+ or 20+
- pnpm (or npm/yarn)

### Installation

1. Navigate to the app directory:
   ```bash
   cd app
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm run dev
   ```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
pnpm run build
```

Preview the production build:

```bash
pnpm run preview
```

## Design System

### Colors

- **Primary**: `#1c1c1c` (Black text)
- **Secondary**: `#f5f5f5` (Light gray backgrounds)
- **Accent**: `#c78c55` (Gold/brown for CTAs and highlights)
- **Mid Gray**: `#d3d3d3` (Secondary text)
- **Dark Gray**: `#8a8a8a` (Tertiary text)

### Typography

- **Font Family**: Onest (Regular, Medium, SemiBold)
- **Headings**: Large sizes (80px, 50px, 32px) with tight tracking
- **Body**: 16px with -0.48px tracking
- **Small**: 12px with -0.24px tracking

### Spacing

- Consistent use of Tailwind spacing scale
- Section padding: `py-20` (80px vertical)
- Container max-width: `1440px`

## Development Notes

### Images

✅ **All images have been extracted and saved locally!**

Images are stored in `app/static/images/` and served from the local filesystem. See `IMAGE_ASSETS.md` for details on optimization recommendations.

**Total Size**: ~31.7 MB (unoptimized)
**Location**: `app/static/images/`
**Status**: Ready for production (after optimization)

### Responsive Design

The current implementation is optimized for desktop (1440px). Mobile responsiveness should be added in a future iteration using Tailwind's responsive utilities.

### State Management

- Form state uses Svelte 5 Runes (`$state`)
- No external state management library needed for current scope

### Future Enhancements

1. **Mobile Responsive Design**: Add breakpoints for tablet and mobile
2. **Product Data Integration**: Connect to Bitrix24 API or CMS
3. **Image Optimization**: Replace Figma URLs with optimized, hosted images
4. **Form Submission**: Implement backend integration for contact form
5. **Shopping Cart**: Add cart functionality with persistence
6. **User Authentication**: Implement login/registration
7. **Search**: Add functional search with filtering
8. **Blog**: Create blog section with CMS integration
9. **Animations**: Add scroll animations and transitions
10. **SEO**: Implement meta tags, structured data, and sitemap

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

Proprietary - BELLEDAR Studio © 2005-2025

## Contact

For questions or support, contact BELLEDAR:
- Phone: 8 (985) 923 90 39 / 8 (495) 923 90 39
- Address: Москва, Винницкая, дом 8, корпус 3
- Hours: 11:00 - 20:00
