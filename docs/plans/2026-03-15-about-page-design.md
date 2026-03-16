# About Page Design

**Date:** 2026-03-15  
**Status:** Approved  
**Approach:** Hybrid with Shared Contact Data

## Overview

Implement dedicated `/about` route page matching Figma export 1:1. Create shared contact data module to maintain consistency across Footer, Contacts component, and new About page.

## Context

- Homepage already has AboutUs component with 3-step process
- Homepage AboutUs has link to `/about` route (currently 404)
- Figma export shows different About page layout: simple text + CTA + contact section
- Contact information duplicated across Footer, Contacts, and new About page

## Architecture

### File Structure

```
app/src/
├── routes/
│   └── about/
│       └── +page.svelte          # New: About page route
├── lib/
│   ├── data/
│   │   └── contacts.ts           # New: Shared contact data
│   └── components/
│       ├── Header.svelte         # Existing (reuse)
│       ├── Footer.svelte         # Existing (refactor)
│       └── Contacts.svelte       # Existing (refactor)
```

### Shared Contact Data Model

**File:** `app/src/lib/data/contacts.ts`

```typescript
export const contactData = {
  phones: [
    { number: '8 (985) 923 90 39', display: '8 (985) 923 90 39' },
    { number: '8 (495) 923 90 39', display: '8 (495) 923 90 39' }
  ],
  email: 'mail@mail.ru',
  address: {
    full: 'Москва, Винницкая, дом 8, корпус 3',
    city: 'Москва',
    street: 'Винницкая, дом 8, корпус 3'
  },
  hours: 'С 11:00 до 20:00',
  company: 'BELLEDAR'
};
```

**Benefits:**
- Single source of truth for contact info
- Easy updates (change once, reflects everywhere)
- Type-safe imports via TypeScript

## Page Layout

### Dimensions (from Figma)

- Page width: 1440px centered
- Content max-width: 1164px
- Left margin: 138px
- Content section top padding: 183px
- CTA button position: 481px from top
- Contact section top: 660px from top
- Contact section height: 320px

### Content Section

**Heading:** "О нас"
- Font: Zen Antique
- Size: 36px
- Color: slate-800 (#1e293b)

**Text Block:**
- Font: Inter
- Size: 14px
- Line height: 20px (1.43)
- Color: slate-800
- Width: 1164px
- Content: Multi-paragraph description (from Figma export)

**CTA Button:** "Перейти в каталог"
- Background: orange-500 (#f97316)
- Padding: 16px 20px
- Font: Onest, 16px
- Icon: ArrowDownRight (existing component)
- Hover state: opacity transition

### Contact Section

**Layout:** 2-column (text left, image right)
- Left column width: 572px
- Right column width: 573px
- Gap: 27px

**Left Column Content:**
1. Heading "Контакты"
   - Font: Zen Antique, 72px
   - Line height: 80px
   - Color: slate-800

2. Company name "BELLEDAR"
   - Font: Inter, 32px
   - Color: neutral-300 (#d4d4d4)

3. Address
   - Font: Inter, 16px, semibold
   - Color: slate-800
   - Content: from contactData.address.full

4. Hours
   - Font: Inter, 16px, semibold
   - Color: slate-800
   - Content: from contactData.hours

5. Phone buttons (2)
   - Style: matching Header phone buttons
   - Border: 1px solid
   - Rounded: 50px
   - Icon: Phone component
   - Gap: 20px between buttons

6. Link "Оставить заявку на дизайн"
   - Font: Onest, 16px
   - Color: slate-800
   - Icon: ArrowDownRight
   - Hover: opacity transition

**Right Column:**
- Image: 573px × 333px
- Source: placeholder or actual image from Figma assets

## Component Implementation

### About Page

**File:** `app/src/routes/about/+page.svelte`

```svelte
<script lang="ts">
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import ArrowDownRight from '$lib/components/icons/ArrowDownRight.svelte';
  import Phone from '$lib/components/icons/Phone.svelte';
  import { contactData } from '$lib/data/contacts';
</script>

<Header />

<!-- Content section -->
<section class="bg-white py-[183px]">
  <div class="max-w-[1440px] mx-auto px-5">
    <div class="ml-[118px] max-w-[1164px]">
      <h1 class="text-slate-800 text-4xl font-normal font-['Zen_Antique']">О нас</h1>
      <p class="text-slate-800 text-sm font-normal font-['Inter'] leading-5 mt-[67px]">
        {/* Multi-paragraph text from Figma */}
      </p>
      <a 
        href="/catalog"
        class="inline-flex items-center gap-2.5 px-5 py-4 bg-orange-500 text-white text-base font-normal font-['Onest'] mt-[231px] hover:opacity-80 transition-opacity"
      >
        Перейти в каталог
        <ArrowDownRight class="w-[15px] h-[15px]" />
      </a>
    </div>
  </div>
</section>

<!-- Contact section -->
<section class="bg-white pt-[80px] pb-[100px]">
  <div class="max-w-[1440px] mx-auto px-5">
    <div class="ml-[118px] flex gap-[27px]">
      <!-- Left: Contact info -->
      <div class="w-[572px] flex flex-col gap-10">
        <h2 class="text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">
          Контакты
        </h2>
        
        <div class="flex flex-col gap-5">
          <div class="text-neutral-300 text-3xl font-normal font-['Inter']">
            {contactData.company}
          </div>
          <div class="text-slate-800 text-base font-semibold font-['Inter']">
            {contactData.address.full}
          </div>
          <div class="text-slate-800 text-base font-semibold font-['Inter']">
            {contactData.hours}
          </div>
        </div>
        
        <div class="inline-flex gap-5">
          {#each contactData.phones as phone}
            <button class="py-2.5 rounded-[50px] outline outline-1 outline-offset-[-1px] outline-slate-800 flex items-center gap-[5px]">
              <Phone class="w-4 h-4" />
              <span class="text-slate-800 text-base font-normal font-['Inter']">
                {phone.display}
              </span>
            </button>
          {/each}
        </div>
        
        <a 
          href="/contact"
          class="inline-flex items-center gap-2.5 text-slate-800 text-base font-normal font-['Onest'] hover:opacity-80 transition-opacity"
        >
          Оставить заявку на дизайн
          <ArrowDownRight class="w-[15px] h-[15px]" />
        </a>
      </div>
      
      <!-- Right: Image -->
      <img 
        src="/images/about-contact.jpg" 
        alt="Контакты Белледар"
        class="w-[573px] h-[333px] object-cover"
      />
    </div>
  </div>
</section>

<Footer />
```

### Refactoring Footer

**Changes to:** `app/src/lib/components/Footer.svelte`

```diff
<script lang="ts">
+ import { contactData } from '$lib/data/contacts';
</script>

<!-- Phone numbers -->
- <div>+7 921 123 13 12</div>
- <div>+7 921 123 13 12</div>
+ {#each contactData.phones as phone}
+   <div>{phone.display}</div>
+ {/each}

<!-- Email -->
- <div>mail@mail.ru</div>
+ <div>{contactData.email}</div>
```

### Refactoring Contacts Component

**Changes to:** `app/src/lib/components/Contacts.svelte`

Similar pattern: import `contactData` and replace hardcoded values with data fields.

## Styling Approach

- **Typography:** Use font family utilities `font-['Zen_Antique']`, `font-['Inter']`, `font-['Onest']`
- **Colors:** Tailwind utilities `text-slate-800`, `bg-orange-500`, `text-neutral-300`
- **Spacing:** Exact pixel values with arbitrary values `py-[183px]`, `ml-[118px]`, `gap-[27px]`
- **Layout:** Flexbox for 2-column layout, max-width containers for centering
- **Responsive:** Desktop-first (responsive breakpoints added later if needed)

## Verification

### Visual Verification

1. Start dev server: `cd app && pnpm run dev`
2. Navigate to `http://localhost:5674/about`
3. Compare with Figma export side-by-side
4. Check:
   - Typography sizes match exactly (36px, 14px, 72px, 16px, etc.)
   - Spacing matches exactly (138px margin, 183px padding, 27px gap, etc.)
   - Colors match (slate-800, orange-500, neutral-300)
   - Image loads and displays correctly
   - Buttons have hover states
   - Links work correctly

### Type Checking

```bash
cd app
pnpm run check
```

Expected: 0 TypeScript errors

### Cross-Component Consistency

1. Verify phone numbers match across:
   - Header (top bar)
   - About page (contact section)
   - Footer
   - Contacts component

2. Verify address matches across:
   - About page
   - Footer
   - Contacts component

## Implementation Steps

1. Create `app/src/lib/data/contacts.ts` with contact data
2. Create `app/src/routes/about/+page.svelte` with page layout
3. Refactor `Footer.svelte` to use `contactData`
4. Refactor `Contacts.svelte` to use `contactData`
5. Extract text content from Figma HTML export
6. Add contact image to `app/static/images/`
7. Run type check: `pnpm run check`
8. Visual verification in browser
9. Test all links (catalog, contact form)

## Trade-offs

**Chosen Approach:** Hybrid with Shared Contact Data

**Pros:**
- Single source of truth for contact information
- Easy to maintain and update
- Type-safe with TypeScript
- Consistent data across all pages
- Fast implementation (~40 minutes)

**Cons:**
- Requires refactoring existing components
- Slightly more complex than inline approach
- Need to update imports in multiple files

**Alternative Rejected:** Single component with inline sections
- Would be faster (30 min) but duplicates contact data
- Hard to maintain consistency across pages
- Changes require updating multiple files

**Alternative Rejected:** Extract reusable components
- Over-engineering for single-use layouts
- More files to manage (45 min)
- Components won't be reused elsewhere

## Success Criteria

1. ✅ `/about` route renders without errors
2. ✅ Page matches Figma design pixel-perfect
3. ✅ All typography sizes and colors match Figma
4. ✅ All spacing and layout matches Figma
5. ✅ Contact data matches across Header, Footer, Contacts, About
6. ✅ Links work correctly (catalog, contact form)
7. ✅ TypeScript check passes with 0 errors
8. ✅ Images load and display correctly
9. ✅ Hover states work on buttons and links

## Future Enhancements

- Add responsive breakpoints (mobile, tablet)
- Add animations (fade in, slide up)
- Optimize image loading (lazy load, srcset)
- Add structured data (JSON-LD) for SEO
- Add contact form submission logic
- Internationalization (i18n) support
