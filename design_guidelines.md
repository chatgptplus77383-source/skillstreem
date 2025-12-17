# SkillStream Design Guidelines

## Design Approach

**Hybrid Reference Approach**: Drawing from Linear's clean minimalism, Netflix's video-first interface, and Notion's organized content hierarchy to create a distraction-free learning environment.

**Core Principles**:
- Radical simplicity: Remove all non-essential elements
- Content-first: Videos and learning materials take center stage
- Transparency: Pricing and progress always visible and clear
- Trust-building: Professional, credible aesthetic for educational content

---

## Typography System

**Font Family**: Inter (Google Fonts) for UI, Merriweather for long-form content

**Hierarchy**:
- Hero/Page Titles: text-4xl to text-5xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold
- Video Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Meta Info (duration, price): text-sm, font-medium
- Labels/Captions: text-xs, font-medium, uppercase tracking-wide

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 24 (e.g., p-4, mt-8, gap-6)

**Container Strategy**:
- Max-width content: max-w-7xl for main layouts
- Video player: Full-width with max-w-6xl for optimal viewing
- Sidebar navigation: Fixed w-64 on desktop, collapsible on mobile
- Content cards: Consistent gap-6 between items

**Grid Patterns**:
- Video grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Dashboard stats: grid-cols-1 md:grid-cols-3
- Course chapters: Single column list with clear hierarchy

---

## Component Library

### Navigation
**Top Navigation Bar**:
- Fixed position, backdrop-blur with subtle border-bottom
- Logo left, search center, user profile/wallet right
- Height: h-16
- No dropdown menus - keep it flat and simple

**Sidebar** (Desktop only):
- Skill categories as clean list items with icons (Heroicons)
- Active state: subtle background fill
- Spacing: py-2 for items, px-4 overall

### Video Components
**Video Card**:
- 16:9 aspect ratio thumbnail container
- Creator avatar overlaid bottom-left (absolute positioning)
- Title: max 2 lines with truncate
- Meta row: Duration, Price per minute, Skill level badge
- Verified badge: Small check icon next to creator name
- Hover state: Subtle scale transform (scale-105)

**Video Player**:
- Clean player controls (no YouTube-style clutter)
- Chapter markers visible on timeline
- Price ticker showing accumulated cost in real-time (top-right corner, semi-transparent)
- Resume watching indicator
- Notes panel: Collapsible sidebar on right (w-80)

### Forms & Inputs
**Upload Interface**:
- Large drag-and-drop zone with dashed border
- Chapter timestamp builder: Add/remove rows dynamically
- Price input: Large, prominent with "per minute" label
- Skill selector: Multi-select dropdown with tags

**Search & Filters**:
- Prominent search bar with icon (w-full md:w-96)
- Filter pills: Rounded-full badges that are clickable
- Active filters shown as dismissible tags

### Data Display
**Creator Dashboard**:
- Large metric cards: Total earnings, watch time, videos
- Earnings breakdown table: Clean rows with right-aligned numbers
- Graph for watch time trends (use Chart.js via CDN)

**Progress Tracking**:
- Linear progress bars with percentage labels
- Chapter checkmarks: Clear completed vs incomplete states
- Course completion badge: Centered celebration state

### CTAs & Actions
**Primary Button**: Large (px-8 py-3), rounded-lg, font-semibold
**Secondary Button**: Outlined variant with same padding
**Tertiary**: Text-only with hover underline

**Pricing Display**:
- Large price with "per minute" in smaller text
- Calculator preview: "10 min = $X.XX" always visible
- Free preview badge: Prominent green badge

---

## Page-Specific Layouts

### Landing Page
**Hero Section**: 
- Full-width with subtle gradient background
- Centered headline (text-5xl font-bold)
- Subheadline explaining no-algorithm promise
- Two CTAs: "Start Learning" and "Become a Creator"
- Comparison table below hero: SkillStream vs YouTube (2 columns)

**Features Section**: 
- 3-column grid showcasing key benefits
- Icons from Heroicons
- Short headline + 2-line description per feature

**Creator Spotlight**:
- Horizontal card showcasing verified creator
- Stats: Earnings, students taught, videos published

### Browse/Feed
**Chronological Feed**:
- Filter bar fixed at top below navigation
- Video grid with infinite scroll
- "No more content" message at end (never loading spinners)

### Video Watch Page
**Layout**:
- Video player: Full-width container, max-w-6xl centered
- Below player: Two columns (8:4 ratio)
  - Left: Title, creator info, description, chapters
  - Right: Related from same creator (max 3 videos)
- Comments: Full-width below, threaded design

### Creator Dashboard
**Grid Layout**:
- Top: 3 metric cards (earnings, views, videos)
- Middle: Revenue graph (full-width)
- Bottom: Video management table with edit/delete actions

---

## Micro-interactions & States

**Minimal Animations**:
- Card hover: transform scale-105 transition-transform
- Button hover: Slight brightness increase
- Page transitions: None (instant navigation)
- Loading states: Simple spinner, no skeleton screens

**States**:
- Empty states: Centered icon + message + CTA
- Error states: Inline red text, no toast notifications
- Success: Checkmark icon with inline confirmation

---

## Images

**Hero Section**: Large hero image showing diverse creators teaching (photography, coding, design) - warm, authentic feel, placed as background with overlay for text readability

**Creator Avatars**: Circular thumbnails throughout (h-10 w-10 for cards, h-16 w-16 for profiles)

**Video Thumbnails**: Always 16:9 ratio, creator-uploaded custom thumbnails

**Empty States**: Subtle illustration placeholders for "no videos yet" states

**Trust Badges**: Small verified checkmark icons next to creator names

---

## Accessibility

- Focus states: Visible outline on all interactive elements
- ARIA labels for all icon-only buttons
- Keyboard navigation: Tab order follows visual hierarchy
- Video player: Full keyboard controls (space, arrows)
- Form validation: Inline error messages with role="alert"