# 🌌 Virtual Cosmos v2.0 (Deep Space Redesign)

**A functional, real-time multiplayer 2D virtual space with modern cosmic aesthetics, glassmorphism UI, and smooth animations.**

Virtual Cosmos has been completely redesigned with a focus on immersive UI/UX, responsive performance, and high-quality visual effects.

---

## 🎨 UI/UX Improvements

- 💎 **Modern Glassmorphism UI** — Every interface element (HUD, Chat, Login) uses a frosted-glass effect with neon violet and cyan accents.
- 💨 **Hardware-Accelerated Animations** — Smooth entry/exit animations, floating HUDs, and message transitions using Tailwind CSS and `translate3d`.
- 👤 **Enhanced Player Labels** — High-quality React-based player labels that track avatars perfectly, supporting gradients, shadows, and status icons.
- 🟠 **Advanced Avatar Visuals** — Players have a soft neon glow that intensifies when in proximity, creating a "connection" feel.
- 🌌 **Infinite Dot Grid** — A subtle, glowing space lattice grid that provides a clean sense of motion and scale.
- 🌓 **Cosmic Dark Theme** — Deep navy background for maximum color contrast and eye comfort.
- 🎥 **Camera Easing** — Slight easing effect for camera movement to ensure a buttery-smooth feel with zero jitter.

---

## 🏗️ New Component Architecture

| Component | Responsibility |
|-----------|----------------|
| `Canvas.jsx` | High-performance world rendering, dot grid, and avatar graphics (PixiJS). |
| `PlayerLabelLayer.jsx` | High-quality React overlay layer for player names and statuses. |
| `UIOverlay.jsx` | Centralized Player HUD, Node Count, Connection Sync, and Navigation info. |
| `Chat.jsx` | Advanced messaging interface with slide-out animations and bubble styling. |

---

## ✨ Features (Core)

- 💬 **Proximity Chat** — Automatic connection when players come close.
- 📜 **Persistent History** — Chat history is saved in MongoDB and reloaded on proximity.
- 🖊️ **Typing Indicators** — See when nearby users are transmitting signals.
- 🎮 **Infinite World** — Large 5,000x5,000 pixel galactic sector to explore.

---

## ⚙️ How Proximity Chat Works

The proximity system enables real-time interaction based on the physical distance between players in the virtual space.

- **Distance Calculation**: The system uses the **Euclidean distance** formula:
  `distance = sqrt((x2 - x1)² + (y2 - y1)²)`
- **Radius-Based Detection**: A predefined radius (e.g., 100px) defines the "interaction zone."
- **Logic**:
  - If `distance < radius` → The system **connects** the players, adds them to a shared Socket.IO room, and fetches shared chat history from MongoDB.
  - If `distance ≥ radius` → The system **disconnects** the players and removes them from the shared room.

---

## 🔌 Real-Time Architecture

The application uses a bidirectional communication layer to sync state across all clients instantly.

- **Communication**: Frontend and Backend communicate over WebSockets using **Socket.IO**.
- **Key Events**:
  - `join`: Sent when a user enters the cosmos.
  - `move`: Broadcasts new coordinates `(x, y)` to all other players.
  - `players:update`: Syncs the global list of active players and their positions.
  - `proximity:update`: Notifies the client when other users enter or leave their interaction radius.
  - `chat:send` / `chat:receive`: Handles the transmission and display of messages within a proximity room.

---

## 🗄️ Backend System Design

The backend is built for scalability and real-time state management.

- **State Management**: The server tracks:
  - `userId`: Unique identifier for each socket connection.
  - `position (x, y)`: The current coordinates of each player in the 2D plane.
  - `active connections`: A real-time map of all connected users for efficient proximity lookups.
- **Data Persistence**: **MongoDB** is used to store chat history, ensuring that messages are persistent even if users disconnect and reconnect later.

---

## 🔁 User Flow

1. **Enter the Cosmos**: The user opens the application and enters their galactic identity (username).
2. **Exploration**: The user moves around the 5,000x5,000 pixel sector using keyboard controls.
3. **Detection**: As the user moves, the server continuously calculates distances to other active players.
4. **Connection**: When the user comes within the interaction radius of another player, a "connection" is established.
5. **Interaction**: Proximal users can send and receive real-time messages.
6. **Disconnection**: Moving away automatically severs the chat connection once the radius threshold is exceeded.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, PixiJS, Zustand, Tailwind CSS.
- **Backend**: Node.js, Express, Socket.IO.
- **Database**: MongoDB + Mongoose.

---

## 🔐 Environment Variables

Ensure you have the following `.env` files configured in their respective directories.

### Backend (`/backend/.env`)
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
PROXIMITY_RADIUS=100
```

### Frontend (`/frontend/.env`)
```env
VITE_SERVER_URL=http://localhost:5000
```

---

## 🚀 Setup & Workflow

To get the project running locally, follow these steps:

### 1. Backend Setup
Navigate to the backend directory, install dependencies, and start the development server.
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup
Navigate to the frontend directory, install dependencies, and start the development server.
```bash
cd frontend
npm install
npm run dev
```

### 3. Access the App
Open your browser and navigate to: [http://localhost:3000](http://localhost:3000)

---

## 🎮 Controls

- **WASD / Arrows**: Move through the sector.
- **Proximity Chat**: Automatically connects when within range of another Node.

---

## 🧪 Experience Walkthrough

1. **Authentication**: Enter your Galactic Identity in the login screen.
2. **Sync**: Watch the "Synchronizing with Cosmos" loading state.
3. **Exploration**: Move the camera; it will smoothly ease toward your avatar.
4. **Connection**: Approach another node; watch your avatars glow and the chat board slide in from the right.
5. **Signal**: Send a message to see the bubble styling and message animations.
