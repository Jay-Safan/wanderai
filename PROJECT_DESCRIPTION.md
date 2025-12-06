# DuoCore AI - Project Description

## Overview
**DuoCore AI** is a Next.js-based travel itinerary planning application that helps users create multi-city trip plans with AI-generated itineraries. The app is branded as "Your personal travel architect" and is designed to generate detailed, day-by-day travel plans across multiple destinations.

## Tech Stack
- **Framework**: Next.js 16.0.7 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4 with custom gradients and animations
- **Animations**: Framer Motion for smooth UI transitions
- **Icons**: Lucide React
- **Database**: Prisma ORM configured for MySQL/TiDB
- **State Management**: React hooks (useState, useRef)
- **Development Server**: Running on http://localhost:3000

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Homepage with TripInputCard
│   ├── itinerary/
│   │   └── page.tsx          # Main itinerary display (roadmap & daily views)
│   ├── layout.tsx            # Root layout with Geist fonts
│   └── globals.css           # Global styles
├── components/
│   ├── TripInputCard.tsx     # Simple single-form trip input component
│   ├── MultiCityWizard.tsx   # Advanced 3-step wizard (not currently used)
│   └── TransportConnector.tsx # Transportation display component
└── lib/
    └── mockData.ts           # Mock multi-city trip data for Europe tour

prisma/
└── schema.prisma             # Database schema (Trip & Day models)
```

## Key Features

### 1. **Homepage (src/app/page.tsx)**
- Clean landing page with hero text "DuoCore AI"
- Features `TripInputCard` component for trip input
- User can enter:
  - Multiple destinations (tags with Enter key)
  - Start and end dates
  - Budget level (Cheap/Moderate/Luxury)
  - Number of travelers
- "Generate Itinerary" button with loading state (2-second fake delay)
- Redirects to `/itinerary` page after generation

### 2. **Itinerary Page (src/app/itinerary/page.tsx)**
- **Two View Modes** (tab switcher):
  - **Roadmap View**: Visual timeline showing cities and transport between them
    - Desktop: Horizontal animated timeline with connecting path
    - Mobile: Vertical timeline with nodes
    - Shows city cards with images, days, estimated budget
    - Transport connectors show mode (train/plane), duration, cost
  - **Daily Itinerary View**: Scrollable day-by-day breakdown
    - Organized by city
    - Each day has a header with title
    - Activities list with:
      - Time, title, description, cost
      - Icon-based categorization (landmark, food, art, etc.)
- **Interactive Features**:
  - Click city in roadmap → switches to daily view and scrolls to that city
  - Smooth animations and transitions throughout
  - Responsive design (desktop/mobile layouts)

### 3. **Components**

**TripInputCard.tsx**:
- Single-form input with all fields visible
- Animated destination tags (add/remove)
- Date pickers, budget selector, traveler counter
- Loading state on generate

**MultiCityWizard.tsx** (not currently used):
- 3-step wizard interface
- Step 1: Build route (cities + days per city)
- Step 2: Trip details (dates, travelers, budget slider)
- Step 3: Preferences (vibes, accommodation style)
- More advanced than TripInputCard but not integrated into main flow

**TransportConnector.tsx**:
- Displays transportation between cities
- Shows mode icon, duration, cost
- Supports horizontal (desktop) and vertical (mobile) layouts

## Current State

### What's Working
- ✅ Full UI implementation with beautiful animations
- ✅ Mock data system showing a European Grand Tour example (Paris → Amsterdam → Barcelona)
- ✅ Responsive design for desktop and mobile
- ✅ Navigation between homepage and itinerary page
- ✅ Interactive roadmap with clickable cities
- ✅ Daily itinerary with detailed activities

### What's Mock/Placeholder
- ⚠️ **No real AI integration** - The "Generate Itinerary" button just has a 2-second delay and redirects to a mock itinerary
- ⚠️ **Hardcoded data** - Uses `MOCK_MULTI_CITY_TRIP` from `src/lib/mockData.ts`
- ⚠️ **User input not used** - Form data from TripInputCard is collected but not passed to generation logic
- ⚠️ **Database not connected** - Prisma schema exists but not initialized/used

## Database Schema (Prisma)

Currently defined but not integrated:
```prisma
model Trip {
  id          String   @id @default(cuid())
  userId      String?  // Optional for now
  destinations String  // "Japan, Korea"
  budget      String   // "Medium"
  startDate   DateTime
  duration    Int
  createdAt   DateTime @default(now())
  days        Day[]
}

model Day {
  id          String   @id @default(cuid())
  tripId      String
  dayNumber   Int
  summary     String   @db.Text
  trip        Trip     @relation(fields: [tripId], references: [id])
}
```

**Note**: Configured for MySQL/TiDB but not connected. No `.env` file or database connection setup visible.

## Design & UX

- **Color Scheme**: Blue/indigo gradients, dark slate backgrounds on itinerary page
- **Animations**: Framer Motion for smooth transitions, hover effects, loading states
- **Typography**: Geist Sans and Geist Mono fonts (Vercel fonts)
- **Icons**: Lucide React icons throughout
- **Styling**: Heavy use of backdrop-blur, gradients, shadows for modern glass-morphism effect

## Next Steps / Integration Points

To make this fully functional, you would need to:

1. **AI Integration**: Connect to an AI service (Vercel AI SDK mentioned in footer, or TiDB AI as suggested) to generate real itineraries
2. **Database Setup**: 
   - Initialize Prisma with `prisma generate` and `prisma migrate`
   - Create API routes to save/load trips from database
   - Connect form inputs to trip generation
3. **API Routes**: Create Next.js API routes to:
   - Accept trip parameters from TripInputCard
   - Call AI service with those parameters
   - Store results in database
   - Return itinerary data to frontend
4. **Data Flow**: Connect the user input → AI generation → database storage → itinerary display
5. **Error Handling**: Add error states and validation
6. **Loading States**: Replace fake delay with real API calls
7. **User Authentication** (optional): If userId field is to be used

## Mock Data Structure

The mock data (`MOCK_MULTI_CITY_TRIP`) includes:
- Trip metadata (title, duration, cost)
- Roadmap array with city and transport items
- Daily itinerary object keyed by city ID with day-by-day activities
- Each activity has: time, title, description, cost, icon type

This structure should guide the AI response format and database schema design.

## Development Status

The project is **fully functional as a UI prototype** but needs backend/AI integration to become production-ready. The UI is polished and ready for real data integration.

