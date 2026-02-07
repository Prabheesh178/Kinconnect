# **KinConnect: AI-Powered Assistive Communication 🧠💬**

**Experimental Learning Project | Woxsen University | B.Tech CSE (AI/ML)**

KinConnect is a zero-cognitive-load communication suite designed for post-stroke aphasia survivors. By combining **Agentic AI (Gemini 2.0)** with **Computer Vision (MediaPipe)**, the system restores independence to users who cannot use traditional touch interfaces or verbal speech.

## **🚩 The Problem**

Stroke survivors often suffer from **Aphasia** (loss of speech) and **Motor Impairment** (loss of hand function). Existing solutions are:

* **High Cognitive Load:** Survivors must hunt through hundreds of icons to find one intent.  
* **Static:** Boards don't adapt to the user's daily routine (e.g., showing 'Breakfast' at 10:00 PM).  
* **Expensive:** Professional eye-tracking hardware costs thousands of dollars.

## **🚀 The Solution: "Dignity Through Passive AI"**

KinConnect makes the app "think" for the user:

* **Semantic Time-Sensing:** Gemini 2.0 automatically moves the most relevant tiles to the top based on the time of day.  
* **Head-Motion Navigation:** Uses a standard webcam to track head movement, allowing users to "snap" focus to buttons by simply tilting their head.  
* **Autonomous Labeling:** Caregivers upload any photo, and the AI automatically labels and categorizes it into the communication board.

## **🛠️ Technical Architecture**

| Layer | Technology | Purpose |
| :---- | :---- | :---- |
| **Frontend** | React 19 \+ Vite | High-performance, low-latency UI. |
| **Intelligence** | Gemini 2.0 Flash | Semantic sorting and image labeling. |
| **Hands-Free** | MediaPipe Face Landmarker | Head-pose navigation with "Magnet Snap" focus. |
| **Storage** | IndexedDB (Dexie.js) | Offline-first local database for survivor data. |
| **Accessibility** | Web Speech API | Provides voice output and emergency alerts. |

## **🔧 Engineering Challenges & Solutions**

### **1\. The "Jitter" Problem (Smoothing)**

**Challenge:** Raw head-tracking data was too fast and shaky for steady button selection.

**Solution:** Implemented a **Spatial Low-Pass Filter** (Moving Average of 25 frames). This adds "weight" to the movement, ensuring the yellow focus square stays firmly on a button even if the user has minor motor tremors.

### **2\. The 429 Quota Error (Optimization)**

**Challenge:** The Gemini 2.5 API restricted requests to a small daily limit, causing frequent "AI Error" messages during development.

**Solution:** 1\. **Model Pivot:** Switched to **Gemini 2.0 Flash**, which offers 1,500 requests per day on the free tier.

2\. **Local Caching:** Implemented a localStorage cache. The app now checks for existing labels or sort-orders before calling the API, reducing server load by 80%.

### **3\. "Discrete Snapping" Logic**

**Challenge:** Free-moving cursors are difficult for users with motor impairment.

**Solution:** Developed a **Discrete Snap Engine**. If the head-cursor is within a specific proximity of a tile, the focus square "magnetically" snaps to that tile, correcting for human error.

## **📂 Project Structure**

* /src/hooks/useGemini.js: Logic for AI ranking and object recognition.  
* /src/hooks/useHeadTracker.js: MediaPipe implementation with CPU-delegation for stability.  
* /src/components/Dashboard.jsx: High-contrast Survivor board with "Focus Snap" UI.  
* /src/components/Portal.jsx: Caregiver interface with vital simulators and tile uploader.

## **🎓 Developer Profile**

**Project:** Experimental Learning Project (MARG)

**Institution:** Woxsen University, B.Tech CSE (AI/ML)

**Focus:** AI/ML, Computer Vision, and Accessibility Design.