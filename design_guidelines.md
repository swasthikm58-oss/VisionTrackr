# Design Guidelines: Classroom Resource Usage Tracker - Vision Edition

## Design Approach

**Selected Framework:** Material Design with influences from Google Workspace and modern productivity tools (Notion, Linear)

**Rationale:** This is a utility-focused application requiring efficiency, clear information hierarchy, and intuitive booking workflows. Material Design provides excellent patterns for data-dense interfaces with strong visual feedback for user actions.

## Typography

**Font Family:** Inter (primary), Roboto Mono (for IDs, timestamps)

**Scale:**
- Hero/Page Titles: text-4xl, font-bold
- Section Headers: text-2xl, font-semibold
- Card Titles/Resource Names: text-lg, font-medium
- Body Text: text-base, font-normal
- Labels/Metadata: text-sm, font-medium
- Timestamps/Codes: text-xs, font-mono

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, and 12 (e.g., p-4, m-6, gap-8)

**Container Strategy:**
- Dashboard: max-w-7xl with px-6 py-8
- Modals: max-w-2xl
- Forms: max-w-md
- Card grids: grid with gap-6

**Grid Patterns:**
- Resource cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard widgets: grid-cols-1 lg:grid-cols-3 (2:1 split for main content and sidebar)

## Component Library

### Login Page
- Centered card layout (max-w-md)
- Logo/institution name at top
- Single-column form with email, password fields
- Primary action button (full width)
- Clean, minimal background with subtle institutional branding

### Dashboard Layout
**Top Navigation Bar:**
- Fixed header with logo, search bar, user profile dropdown
- Quick action buttons (+ New Booking, View Schedule)
- Notification bell with badge

**Main Content Area (2-column):**
- Left: Resource availability grid (2/3 width)
  - Filter bar (room type, capacity, date selector)
  - Resource cards in grid layout
- Right: Activity sidebar (1/3 width)
  - Active bookings list
  - Recent usage logs
  - Quick stats cards

### Resource Cards
- Elevated card with subtle shadow (shadow-md)
- Top: Resource image/icon placeholder (aspect-ratio-video or 16:9)
- Content section with p-6:
  - Resource name (text-lg font-semibold)
  - Room/location badge
  - Capacity indicator with icon
  - Availability status chip (green/yellow/red)
  - Quick view button (ghost style)
- Hover: Lift effect (shadow-lg transition)

### Booking Modal
- Overlay with backdrop blur
- Card modal (max-w-2xl) centered
- Header: Resource name + close button
- Body (grid-cols-2):
  - Left: Resource details, capacity, equipment list
  - Right: Booking form
    - Date/time pickers (calendar widget)
    - Duration selector
    - Purpose/notes textarea
    - Conflict check indicator
- Footer: Cancel (ghost) + Confirm Booking (primary) buttons
- Real-time availability indicator during date selection

### Usage Tracking Interface
- Split view design:
  - Current session card (if active) with start time, elapsed duration, "Stop Session" button
  - Usage history table with sortable columns
  - Export/report generation button

### Forms & Inputs
- Floating labels (Material Design style)
- Input fields: border with focus ring, rounded-lg
- Required field indicators (asterisk)
- Inline validation messages
- Date/time pickers: Calendar popup with time dropdown

### Status Indicators
- Availability chips: pill-shaped badges (rounded-full px-3 py-1)
  - Available: green indicator
  - In Use: amber indicator  
  - Booked: red indicator
- Capacity indicators: Icon + "12/20" format

### Navigation
- Top navbar: Horizontal links (Dashboard, Rooms, Resources, Reports, Profile)
- Mobile: Hamburger menu with slide-out drawer

## Images

**Hero Section (Login/Landing):**
- Full-width background image showing modern classroom with resources
- Subtle gradient overlay for text contrast
- Buttons with backdrop-blur-md background

**Resource Cards:**
- Placeholder images for each resource type (projectors, laptops, rooms)
- Consistent aspect ratio (16:9)
- Use representative, high-quality stock photos

**Dashboard:**
- Icon-based representations for empty states
- Small thumbnails in activity sidebar

## Interaction Patterns

**Booking Flow:**
1. Click resource card → Modal opens
2. Select date/time → Live conflict check
3. Visual feedback (loading spinner) during availability check
4. Success confirmation toast notification

**Usage Tracking:**
- Start Session: Single prominent button with icon
- Active session: Persistent banner at top with pulse animation
- Stop Session: Requires confirmation modal

**Animations:** Use sparingly
- Card hover lifts: transition-all duration-200
- Modal entrance: fade + scale
- Loading states: Spinner for async operations
- Success/error toasts: Slide in from top-right

## Key Design Principles

1. **Information First:** Clear data hierarchy, scannable resource availability
2. **Minimal Friction:** One-click actions where possible, streamlined booking flow
3. **Status Clarity:** Always visible availability and session states
4. **Responsive Excellence:** Mobile-first grid collapsing, touch-friendly targets (min 44px)
5. **Feedback-Rich:** Immediate visual confirmation for all user actions

This design creates a professional, efficient classroom resource management system that prioritizes usability while maintaining visual polish.