# Claude API Integration - Complete Setup Guide

## ✅ What's Been Implemented

### 1. **Claude API Integration** (`src/lib/actions.ts`)
- ✅ Installed `@anthropic-ai/sdk`
- ✅ Integrated Claude 3.5 Sonnet for itinerary generation
- ✅ Smart fallback system:
  1. Try Claude API (if API key exists)
  2. Fall back to dynamic generator (if API fails)
  3. Final fallback to mock data (if all fails)

### 2. **Roadmap Integration** (`src/lib/tripToRoadmapConverter.ts`)
- ✅ Created converter to transform Trip data → Roadmap format
- ✅ Extracts cities from destinations
- ✅ Calculates days per city
- ✅ Generates transport between cities
- ✅ Calculates budget stats per city

### 3. **Complete Data Flow Connection**
- ✅ Input → AI Generation → Roadmap → Itinerary (all connected!)
- ✅ Roadmap now updates based on user inputs
- ✅ Both roadmap and itinerary use the same data source

---

## 🔑 **Setup Claude API**

### Step 1: Get Your API Key

1. Go to: https://console.anthropic.com/
2. Sign up / Log in
3. Navigate to "API Keys" section
4. Create a new API key
5. Copy the key (starts with `sk-ant-...`)

### Step 2: Add to `.env.local`

Open your `.env.local` file and add:

```env
# Claude AI API Key (from Anthropic Console)
ANTHROPIC_API_KEY=sk-ant-your-actual-api-key-here
```

### Step 3: Restart Server

```bash
# Stop the server (Ctrl+C) and restart:
npm run dev
```

---

## 🎯 **How It Works Now**

### **Complete Flow:**

```
User Input (Destinations, Dates, Budget)
    ↓
Real-time Preview (Updates as you type)
    ↓
"Generate" Button
    ↓
Claude API Call (if API key exists)
    OR
Dynamic Generator (if no API key)
    ↓
Trip Data Generated (with cities, activities, safety info)
    ↓
Convert Trip → Roadmap Format
    ↓
Display:
  - Roadmap View (cities + transport)
  - Daily Itinerary View (activities + map + safety)
```

### **What Updates Based on Input:**

✅ **Trip Title**: "The [Your Cities] Adventure"  
✅ **Destinations**: Shows your exact cities  
✅ **Duration**: Calculated from your dates  
✅ **Roadmap**: Cities and transport based on your destinations  
✅ **Activities**: Distributed across your trip duration  
✅ **Prices**: Adjusted to your budget level  
✅ **Safety Data**: Specific to your destinations  
✅ **Map**: Shows locations from your actual itinerary  

---

## 🧪 **Testing**

### **With Claude API:**
1. Add API key to `.env.local`
2. Enter destinations like "Tokyo, Paris"
3. Select dates
4. Click "Generate"
5. See AI-generated itinerary with real activities!

### **Without API Key (Current):**
1. Uses dynamic generator
2. Works with Paris, Tokyo, Barcelona, Amsterdam, London
3. Still generates personalized trips based on inputs
4. Roadmap and itinerary update dynamically

---

## 💰 **Claude API Pricing**

- **Model Used**: `claude-3-5-sonnet-20241022`
- **Cost**: ~$3 per million input tokens, ~$15 per million output tokens
- **Your $25 Credit**: Can generate **hundreds** of itineraries
- **Typical Trip Generation**: ~5,000-10,000 tokens (~$0.10-0.20 per trip)

---

## 🔄 **Current Behavior**

The system now has **3-tier fallback**:

1. **Claude API** (if `ANTHROPIC_API_KEY` is set)
   - Real AI-generated itineraries
   - Works with ANY destinations
   - Intelligent activity selection
   - Real safety data

2. **Dynamic Generator** (if no API key or API fails)
   - Uses destination database
   - Works with: Paris, Tokyo, Barcelona, Amsterdam, London
   - Still personalized based on inputs
   - Budget-aware pricing

3. **Mock Data** (final fallback)
   - Ensures app never crashes
   - European Grand Tour example

---

## 📊 **What's Connected**

✅ **Input** → Real-time preview  
✅ **Preview** → AI generation  
✅ **AI Generation** → Trip data  
✅ **Trip Data** → Roadmap conversion  
✅ **Roadmap** → City display with transport  
✅ **Trip Data** → Daily itinerary  
✅ **Daily Itinerary** → Map with coordinates  
✅ **Trip Data** → Safety widget  

**Everything is now connected end-to-end!** 🎉

