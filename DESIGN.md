# Design System & Systems Architecture: TOTOO AI
*Version 1.0.0 — Production-Ready AI Assistant Workspace Specifications*

---

## 1. Visual Identity & Color System
TOTOO AI utilizes the **"Ethereal Obsidian"** design theme — a slate-dark obsidian canvas paired with minimalist borders and vibrant neon accents to create a futuristic, premium SaaS feel. It prioritizes dark mode defaults to eliminate late-night eye-strain, using high-contrast typography pairings for maximum readability.

### Hex Palette Definition
- **Obverse Base Background (`sys-bg`):** `#090A0F` (True dark space canvas)
- **Primary Panel Surface (`sys-surface`):** `#11131C` (Carbon-gray panels and sidebar backing)
- **Secondary Bubble Surface (`sys-card`):** `#1D2030` (Interactive cards and user message bubbles)
- **Vibrant Accent Blue (`sys-accent`):** `#00F0FF` (Electric Teal — used for active elements, CTA states, and stream signals)
- **Energetic Secondary Purple (`sys-purple`):** `#9D4EDD` (Quantum Violet — highlights and subscription buttons)
- **Text Primary (`sys-text-high`):** `#F3F4F6` (Warm off-white, soft on the eyes)
- **Text Secondary (`sys-text-muted`):** `#9CA3AF` (Muted neutral gray for sub-texts and labels)
- **Border Core (`sys-border`):** `#25293C` (Thin, strict outline borders for high grid definition)

---

## 2. Typography Hierarchy
- **Header Displays (Main, Titles, CTAs):** `font-sans` with `font-medium` or `font-semibold` tracking tight style. We pair styling using elegant standard typography with customized line heights (`leading-none` or `leading-snug`).
- **Body & Secondary Text:** `font-sans` with standard base tracking and high structural legibility.
- **Technical Metrics & Code Blocks:** `font-mono` (`JetBrains Mono` preset) which applies clean spacing and legible operators.

---

## 3. Spacing, Rhythm, and Layout System
- **Strict 4px/8px Grid Layout:** Every component uses unified spacing classes (`p-4`, `p-6`, `space-y-4`, `gap-3`) to establish absolute structural symmetry on both desktop and mobile layouts.
- **Viewport Fluidity:**
  - Standard container size: `max-w-7xl mx-auto` to prevent layouts from stretching on ultra-wide screens.
  - Generous negative space surrounding lists and messaging blocks to minimize semantic noise.

---

## 4. Systems Architecture
TOTOO AI is built as a **Full-Stack SPA Application** driven by an **Express API Gateway** on the server and a **Vite React frontend** on the browser.

```
       +--------------------------------------------------------+
       |                     CLIENT (Vite)                      |
       |  - React 19 State Managers    - Local Storage Engine   |
       |  - UI Pages 1-10 Navigation   - SSE Event Handlers     |
       +----------------------------+---------------------------+
                                    | HTTP API Requests
                                    | (Audio, SSE Stream, Storage)
                                    v
       +--------------------------------------------------------+
       |                  EXPRESS BACKEND SERVER                |
       |  - Static Assets Hosting      - Text-to-Speech API     |
       |  - SSE Gemini proxy-stream    - User Profiles Handler  |
       +----------------------------+---------------------------+
                                    | @google/genai SDK
                                    | (Server-Side Secrets Lock)
                                    v
       +--------------------------------------------------------+
       |                    GOOGLE GEMINI API                    |
       |               Model: 'gemini-3.5-flash'                |
       +--------------------------------------------------------+
```

---

## 5. UI Page Compilers & Flow Routing
The application is governed by a lightweight React router displaying the following 10 responsive interfaces:

1. **Landing Page:** Interactive SaaS promotional hub with animated terminal preview, real-time feature blocks, client testimonials, and interactive pricing tier comparison.
2. **Login Page:** High-fidelity obsidian card form with elegant credentials validator and quick guest login bypass.
3. **Registration Page:** Stepper-style signup form with custom account configurations.
4. **Main Chat Interface:**
   - **Interactive Left Sidebar:** Sliding drawer on mobile carrying history list, user profile launcher, and voice configurations.
   - **Unified Chat Workspace:** Multi-message streams, collapsible helper prompt bento cards, real-time message streamer (including simulated markdown text parser and code blocks with "Copy Code" triggers), plus drag-and-drop file upload.
5. **Chat History Page:** Direct grid catalog mapping older chats by dates, including counts and average length metrics.
6. **Search Chats Page:** Dedicated instant filtering indexing queries across historical records with highlights.
7. **User Profile Page:** Displays user tier badge (Pro/Free), total chat prompts sent statistics, and personal information editor.
8. **Settings Page:** Settings console carrying AI configuration sliders (Temperature, Creative Bias), system instructions default configuration, AI speech voice preferences, and user facts memory panel (AI memory saver).
9. **Subscription Page:** High-end, custom pricing matrix featuring card tier expansions and simulating direct integration with modern checkout popups.
10. **Help Center Page:** Visual search bar filtering collapsible FAQ components, and a dedicated contact form mock.

---

## 6. Micro-Animations & Responsive Rules
- **Viewport Constraints:** Sidebars lock into collapsible drawer modes with subtle spring overlays on widths less than `1024px`.
- **Transitions (React Motion):**
  - **Mount / Route changes:** Opacity fade and slight translation from bottom (`y: 10` -> `y: 0`, duration: `0.25s`).
  - **Streaming text:** Animated text streamer simulating words fading in progressively.
  - **Typing simulator:** Soft, infinite bouncing dot components indicating active AI processing.
