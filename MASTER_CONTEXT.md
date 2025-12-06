# **Project: DuoCore AI - Intelligent Travel Planner**

## **1. High-Level Vision**

**DuoCore AI** is a modern, high-end travel itinerary generator built for a Final Year Project (FYP).

It differentiates itself from generic planners with two key features:

1. **"Guardian Angel" Safety Module:** Provides hyper-local safety tips, scam alerts, and emergency contacts for every destination.

2. **Visual Storytelling:** Uses maps, glassmorphism UI, and step-by-step "thinking" animations to create an immersive experience.

## **2. Tech Stack & Architecture**

* **Framework:** Next.js 16 (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS + Framer Motion (for animations)
* **Database:** TiDB (via Prisma ORM)
* **AI Engine:** Google Gemini Pro (via Vercel AI SDK or Google Generative AI SDK)
* **Maps:** React Leaflet (OpenStreetMap)
* **Authentication:** (Optional/Planned) NextAuth

## **3. Design Language (UI/UX)**

* **Theme:** Futuristic Travel.
* **Visual Style:** **Glassmorphism**. Translucent cards (`backdrop-blur`), subtle white borders, high-quality background photography.
* **Animations:** Smooth page transitions. Elements should float or fade in.
* **Loading State:** NOT a simple spinner. A "Construction Phase" animation that lists steps (e.g., "Scanning local laws...", "Finding halal food...", "Optimizing route...").

## **4. Core Features & Implementation Status**

### **A. Home Page (`/`)**

* **Status:** *Basic Functional.*
* **Goal:** Upgrade to "Wow" factor.
* **Requirements:**
    * Background: Full-screen immersive travel image.
    * Input Card: Glassmorphism effect. Floating center.
    * Inputs: Destination, Dates, Budget (Slider), Travelers, Interests (Tags).

### **B. The Loading Experience (Transition)**

* **Status:** *Missing.*
* **Goal:** Build anticipation while AI generates data (10-15s delay).
* **Requirements:**
    * Text-based step loader using Framer Motion.
    * Messages should cycle: "Analyzing Profile" -> "Checking Weather" -> "Curating Safety Tips" -> "Finalizing".

### **C. Itinerary Dashboard (`/itinerary`)**

* **Status:** *Prototype / Mock Data.*
* **Goal:** A split-screen dashboard.
* **Layout:**
    * **Left Column (Timeline):** Vertical day-by-day list.
    * **Right Column (Map & Safety):** Sticky/Fixed position.
* **Timeline Card Components:**
    * Time, Activity Title, Category Badge (Food/Transport/Culture).
    * "Why this?" (AI reasoning).
* **Safety Widget ("Guardian Angel"):**
    * Distinct "Alert" box style (Yellow/Red accents).
    * Content: Scam warnings, local laws, emergency numbers.
* **Map Widget:**
    * Interactive Leaflet map showing pins for that day's activities.
    * Polyline connecting the pins to show the route.

## **5. Data Structure (The Brain)**

The AI **must** output JSON strictly matching this interface to work with the frontend:

```typescript
interface Trip {
  tripTitle: string;
  destination: string;
  duration: number;
  safetyData: {
    scams: string[];
    emergencyNumber: string;
    localLaws: string[];
  };
  days: {
    dayLabel: string; // "Day 1"
    activities: {
      time: string; // "10:00 AM"
      title: string;
      category: "food" | "culture" | "transport" | "adventure";
      description: string;
      coordinates: { lat: number; lng: number }; // For Map
      priceEstimate: string;
    }[];
  }[];
}
```

## **6. Immediate Task List for Cursor**

1. **Refine UI:** Apply Glassmorphism to `TripInputCard.tsx` and add Framer Motion animations to the Home Page.
2. **Create Loader:** Build the `GenerationLoader.tsx` component with step-based text animations.
3. **Implement Logic:** Connect `actions.ts` to Google Gemini API to return real JSON data matching the interface above.
4. **Add Map:** Integrate `react-leaflet` into the Itinerary page to render the `coordinates`.

