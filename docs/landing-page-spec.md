# Landing Page Specification

## ASCII Wireframe (参照)

ユーザー提供のワイヤーフレームに基づく実装仕様

## Component Architecture

### 1. Header/Navbar
```
<LandingNavbar>
  - Logo
  - Navigation Links (機能/料金/導入事例/対応データ/ブログ)
  - CTA Buttons (無料ではじめる/ログイン)
```

### 2. Hero Section
```
<HeroSection>
  - Badge (合法API/安定スコア)
  - Main Heading
  - Subheading/Description
  - CTA Group (無料ではじめる/資料DL/ログイン)
  - Mock Map Visualization
```

### 3. Announcement Banner
```
<AnnouncementBanner>
  - Icon
  - Message
  - Link
```

### 4. Phase Cards (導入フェーズ別おすすめ)
```
<PhaseCards>
  - Card[] (導入期/成長期/拡大期)
    - Title
    - Description
    - CTA Link
```

### 5. Integration Badges (対応データ)
```
<IntegrationBadges>
  - Badge[] (Google Maps/Instagram/Facebook/CSV)
```

### 6. Features Grid (主な機能)
```
<FeaturesGrid>
  - FeatureCard[]
    - Icon
    - Title
    - Description
```

### 7. Trust Section (導入実績・信頼)
```
<TrustSection>
  - Stat[] (受賞実績/導入企業数/メディア掲載/レビュー平均)
```

### 8. Case Studies (導入事例)
```
<CaseStudies>
  - CaseCard[]
    - Company Name
    - Result Stats
    - Link to Details
```

### 9. Pricing Section (料金プラン)
```
<PricingSection>
  - Toggle (月払い/年払い)
  - PricingCard[] (Free/Pro/Business)
    - Name
    - Price
    - Features[]
    - CTA Button
```

### 10. FAQ Section
```
<FAQSection>
  - FAQItem[] (Accordion)
    - Question
    - Answer
```

### 11. Final CTA
```
<FinalCTA>
  - Heading
  - CTA Buttons
```

### 12. Footer
```
<Footer>
  - Navigation Links
  - Legal Links
  - Language Switcher
  - Social Icons
```

---

## Animation Specifications

### Hero Section Animations

**Load Sequence** (Stagger effect):
```yaml
1. Badge:
   - from: opacity 0, y: -20px
   - to: opacity 1, y: 0
   - duration: 400ms
   - delay: 0ms
   - easing: ease-out

2. Main Heading:
   - from: opacity 0, y: 30px
   - to: opacity 1, y: 0
   - duration: 500ms
   - delay: 100ms
   - easing: ease-out

3. Subheading:
   - from: opacity 0, y: 30px
   - to: opacity 1, y: 0
   - duration: 500ms
   - delay: 200ms
   - easing: ease-out

4. CTA Group:
   - from: opacity 0, scale: 0.95
   - to: opacity 1, scale: 1
   - duration: 400ms
   - delay: 300ms
   - easing: ease-out

5. Mock Map:
   - from: opacity 0, scale: 0.9
   - to: opacity 1, scale: 1
   - duration: 600ms
   - delay: 400ms
   - easing: ease-out
```

### CTA Button Animations

**Primary Button**:
```yaml
hover:
  - background: primary.500 → primary.600
  - transform: scale(1) → scale(1.02)
  - box-shadow: sm → md
  - duration: 200ms
  - easing: ease-out

tap:
  - transform: scale(1.02) → scale(0.98)
  - duration: 100ms
  - easing: ease-out

focus:
  - ring: 0 0 0 4px primary.50
  - duration: 200ms
```

**Secondary Button**:
```yaml
hover:
  - background: transparent → neutral.50
  - border-color: neutral.200 → primary.500
  - duration: 200ms
  - easing: ease-out
```

### Card Hover Animations

**Feature Cards & Phase Cards**:
```yaml
hover:
  - transform: translateY(0) → translateY(-4px)
  - box-shadow: sm → md
  - duration: 300ms
  - easing: ease-out
  - border-color: neutral.200 → primary.200 (subtle)
```

**Pricing Cards**:
```yaml
hover:
  - transform: translateY(0) → translateY(-8px)
  - box-shadow: base → lg
  - duration: 300ms
  - easing: ease-out
  - border-color: neutral.200 → primary.300
```

### Scroll Reveal Animations

**Section Entry** (for Features, Trust, Pricing, etc.):
```yaml
trigger: InView (intersection observer)
threshold: 0.2

animation:
  - from: opacity 0, y: 40px
  - to: opacity 1, y: 0
  - duration: 600ms
  - easing: ease-out
```

**Grid Items Stagger** (Features Grid):
```yaml
container:
  - staggerChildren: 100ms

item:
  - from: opacity 0, y: 20px
  - to: opacity 1, y: 0
  - duration: 400ms
  - easing: ease-out
```

### FAQ Accordion Animation

```yaml
expand:
  - height: 0 → auto
  - opacity: 0 → 1
  - duration: 300ms
  - easing: ease-in-out

collapse:
  - height: auto → 0
  - opacity: 1 → 0
  - duration: 300ms
  - easing: ease-in-out

icon (chevron):
  - rotate: 0deg → 180deg (open)
  - duration: 300ms
  - easing: ease-in-out
```

### Badge Pulse (Announcement Banner)

```yaml
pulse:
  - scale: 1 → 1.05 → 1
  - opacity: 1 → 0.8 → 1
  - duration: 2000ms
  - repeat: infinite
  - easing: ease-in-out
```

### Smooth Scroll

```yaml
navigation-click:
  - behavior: smooth
  - duration: 800ms
  - easing: ease-in-out
  - offset: -80px (navbar height compensation)
```

---

## Design Tokens Applied

### Colors
- **Primary**: blue.500 (#3b82f6) for CTAs, links, accents
- **Background**: white/neutral.50
- **Text**: neutral.900 (headings), neutral.600 (body)
- **Borders**: neutral.200
- **Success**: green.500 (positive stats)
- **Warning**: yellow.500 (badges)

### Typography
- **Headings**:
  - Hero: text-5xl md:text-6xl, font-extrabold
  - Section: text-3xl md:text-4xl, font-bold
  - Card Title: text-lg md:text-xl, font-semibold
- **Body**: text-base, font-normal
- **Small**: text-sm (labels, badges)

### Spacing
- **Section Padding**: py-16 md:py-24
- **Container Max Width**: max-w-7xl (1280px)
- **Grid Gap**: gap-6 md:gap-8
- **Card Padding**: p-6 md:p-8

### Border Radius
- **Cards**: rounded-xl (12px)
- **Buttons**: rounded-lg (8px)
- **Badges**: rounded-full (9999px)

### Shadows
- **Default**: shadow-sm
- **Hover**: shadow-md
- **Focus**: ring-4 ring-primary-50

---

## Responsive Breakpoints

### Mobile (< 640px)
- Single column layout
- Stacked navigation (hamburger menu)
- Full-width CTAs
- Grid: 1 column

### Tablet (640px - 1023px)
- 2 column grids for features
- Horizontal navigation (collapsed)
- Pricing cards: 1-2 columns

### Desktop (1024px+)
- 3 column grids
- Full navigation visible
- Pricing cards: 3 columns side-by-side
- Max width: 1280px centered

---

## Accessibility

- **Keyboard Navigation**: All interactive elements focusable
- **Focus Indicators**: Blue ring on focus
- **ARIA Labels**: Buttons, links, accordion items
- **Semantic HTML**: header, nav, main, section, footer
- **Alt Text**: All images/icons have descriptive alt
- **Color Contrast**: WCAG AA compliant (4.5:1 for text)
- **Motion**: Respect prefers-reduced-motion

---

## Performance

- **Images**: Next.js Image component with lazy loading
- **Animations**: GPU-accelerated (transform, opacity only)
- **Code Splitting**: Dynamic imports for heavy components
- **Fonts**: -apple-system (system font stack, no web font load)

---

## Implementation Priority

1. **High Priority** (MVP):
   - Navbar
   - Hero Section
   - Features Grid
   - Pricing Section
   - Footer

2. **Medium Priority**:
   - Phase Cards
   - Trust Section
   - Case Studies
   - FAQ

3. **Low Priority** (Polish):
   - Announcement Banner
   - Integration Badges
   - Advanced animations (parallax, etc.)
