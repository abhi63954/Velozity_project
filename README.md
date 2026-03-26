# Multi-View Project Tracker

A fully functional frontend application for a project management tool built without external UI, drag-and-drop, or virtual scrolling libraries.

## Setup Instructions
1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`
3. Build for production: `npm run build`

## State Management Decision
I chose **Zustand** for state management over React Context + useReducer. In a complex application with constant updates (like the 4000ms WebSocket collaboration interval simulator and rapid filter changes), React Context triggers a re-render for all subscribing components when any part of the state tree changes. Zustand solves this by allowing components to select only the slice of state they care about, completely eliminating unnecessary re-renders. This architectural choice is essential for maintaining 60FPS fluid drag-and-drop and buttery smooth virtual scrolling on the list view.

## Virtual Scrolling Architecture
To handle 500+ tasks cleanly without third-party libraries:
- Pre-calculated Row Heights: All rows are forced to exactly `48px`.
- Mathematical Slice: A scroll listener computes `startIndex` based on `scrollTop / 48px`.
- CSS Translation: An absolute wrapper sets the container depth to `total * 48px`, and maps over only the `slice(startIndex, endIndex + OVERSCAN)`, positioning them via `transform: translateY(N px)`. This completely decouples DOM size from data density.

## Explanation

**The hardest UI problem you solved:**  
The most difficult challenge was definitely the real-time collaboration indicator layer. Generating avatars inside cards causes jumping and clashing with overflow rules, and `position: absolute` doesn’t work seamlessly across independent scrolling columns. To solve this, I built a global `CollabLayer` totally decoupled from the DOM. It reads the position of tasks via `getBoundingClientRect` on scroll and interval and manually transitions floating avatars. This elegantly simulates complex physics and animation frameworks (like FLIP animations) with just basic React and CSS.

**How you handled the drag placeholder without layout shift:**  
Native HTML5 Drag Api feels clunky, so I implemented a pure Pointer Events Drag-and-Drop hook. Upon dragging, the source node instantly converts to `position: fixed` to decouple from document flow, guaranteeing it precisely tracks the cursor. Concurrently, a placeholder div exactly matching the cached `initialRect.height` is instantly rendered at the original position. Because the placeholder matches spatial dimensions pixel-for-pixel, no neighboring cards shift or jump. When a drop zone is hovered, the placeholder visually swaps locations. 

**One thing you'd refactor with more time:**  
The Timeline / Gantt view could use a fully interactive background grid synchronization. Right now it renders task duration bars using pure relative math to the month’s viewport offsets. With more time, I would write a customized canvas context or unified coordinate state manager so horizontal scrolling automatically injects day-markers and perfectly align scale markings dynamically (zoom in/out feature).

## Lighthouse Performance
*(Please run a Lighthouse audit and insert your screenshot here)*
