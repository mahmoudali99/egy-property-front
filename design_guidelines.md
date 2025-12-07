# Design Guidelines: Pharmacy Smart Dashboard

## Design Approach: Healthcare Dashboard System

**Selected Framework:** Material Design with Healthcare-focused refinements
**Rationale:** Medical/pharmacy applications require clarity, accessibility, and professional trust. Material Design provides robust data visualization patterns and proven interaction models for information-dense interfaces.

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 210 100% 45% (Medical Blue - trust, professionalism)
- Primary Hover: 210 100% 38%
- Surface: 0 0% 100% (White cards/surfaces)
- Background: 220 15% 97% (Soft gray background)
- Success: 142 76% 36% (Order confirmations, stock available)
- Warning: 38 92% 50% (Low stock alerts)
- Error: 0 72% 51% (Rejections, critical alerts)
- Text Primary: 220 20% 15%
- Text Secondary: 220 15% 45%
- Border: 220 15% 85%

**Dark Mode:**
- Primary: 210 100% 55%
- Surface: 220 20% 12%
- Background: 220 25% 8%
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 70%
- Border: 220 15% 25%

### B. Typography

**Font Stack:** 
- Primary: 'Inter', system-ui, -apple-system, sans-serif (clean, readable)
- Monospace: 'JetBrains Mono', Consolas, monospace (for order IDs, quantities)

**Hierarchy:**
- Page Titles: 32px, weight 700, -0.5px letter-spacing
- Section Headers: 24px, weight 600
- Card Titles: 18px, weight 600
- Body Text: 15px, weight 400, 1.6 line-height
- Labels: 13px, weight 500, uppercase, 0.5px letter-spacing
- Captions: 12px, weight 400

### C. Layout System

**Spacing Primitives:** Use Tailwind units 2, 4, 6, 8, 12, 16, 20, 24
- Micro spacing (within components): 2, 4
- Component padding: 6, 8
- Card spacing: 12, 16
- Section spacing: 20, 24
- Page margins: 24

**Grid System:**
- Dashboard cards: 3-column grid on desktop (lg:grid-cols-3), 1-column mobile
- Inventory categories: 3-column grid (md:grid-cols-3)
- Chat layout: 300px fixed sidebar + flex-1 main area
- Requests table: Full-width responsive with horizontal scroll

### D. Component Library

**Navigation:**
- Fixed left sidebar (260px): vertical nav with icons + labels
- Active state: primary background with white text
- Hover: subtle background (primary at 10% opacity)

**Dashboard Cards:**
- White surface with 1px border
- 8px border-radius
- Subtle shadow: 0 1px 3px rgba(0,0,0,0.1)
- Icon + stat number + label layout
- Hover: lift with 0 4px 12px rgba(0,0,0,0.15)

**Chat Interface:**
- Sidebar: Customer cards with avatar circle, name, phone, status badge
- Message bubbles: 16px border-radius, 12px padding
- AI messages: left-aligned, light gray background (220 15% 94%)
- Customer messages: right-aligned, primary color background, white text
- Timestamp: 11px, secondary text color, bottom-right

**Inventory Cards:**
- Grid layout with medicine icon/image at top
- Name, quantity, price stacked vertically
- Status badge: pill-shaped, 20px height, 6px padding
- Alert banner for low stock: warning color, 8px border-radius, 12px padding

**Request Table:**
- Zebra striping: alternate rows with 220 15% 98% background
- Header row: 13px uppercase text, medium weight, sticky on scroll
- Row height: 56px for comfortable scanning
- Action buttons: inline at row end, 8px gap between
- Accept: success color, Reject: error color, both 36px height

**Status Badges:**
- Pill shape: 24px height, 12px horizontal padding, 12px border-radius
- Pending: 38 92% 50% background, white text
- Confirmed: 142 76% 36% background, white text
- Rejected: 0 72% 51% background, white text
- Low Stock: 38 92% 50% background, white text
- Available: 142 76% 36% background, white text

**Buttons:**
- Primary: solid primary color, white text, 40px height, 8px border-radius
- Secondary: transparent with border, primary text
- Icon buttons: 40px square, circular on hover background
- All buttons: 500 weight text, 0.25px letter-spacing

**Forms & Inputs:**
- Height: 44px
- Border: 1px solid border color
- Border-radius: 6px
- Focus: 2px primary border, subtle primary shadow
- Dark mode: surface background with lighter border

### E. Micro-Interactions

**Minimal Animation Strategy:**
- Button hover: scale(1.02) transform, 150ms ease
- Card hover: shadow elevation change, 200ms ease
- Status badge changes: 200ms color transition
- Sidebar active state: 150ms background fade-in
- NO scroll animations, parallax, or decorative motion

---

## Page-Specific Guidelines

**Dashboard:**
- 3-column stat cards at top: pending requests, active chats, low stock count
- Large numbers (32px) with icons and trend indicators
- 3 navigation cards below: consistent size, icon + title + description
- Full-width layout with 24px outer padding

**Chatbot:**
- Fixed 300px sidebar with customer list (scrollable)
- Main area: chat header (customer info) + messages + input footer
- Messages: max-width 70% for readability, align based on sender
- Input: sticky bottom, 56px height with send button

**Inventory:**
- Category tabs at top OR section headers with dividers
- 3-column medicine grid per category
- Each card: image/icon, name, quantity bar, price, status
- Low stock banner: appears above affected items with supplier info

**Requests:**
- Full-width table with shadow container
- Filter/search bar above table (optional)
- Pagination at bottom for >20 items
- Row click: expand inline to show order details

---

## Accessibility

- All interactive elements: 44px minimum touch target
- Color contrast: WCAG AA compliant (4.5:1 for text)
- Keyboard navigation: visible focus states with 2px primary outline
- Status communicated via text, not just color
- Dark mode: consistent implementation across all inputs and surfaces