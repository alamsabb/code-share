# Code Share Frontend

This is the frontend for the Code Share application, a real-time collaborative coding platform.

## Prerequisites

- Node.js 18+ and npm
- Backend server running (see Backend-nodejs-filestructure directory)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file with the following content:

```
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

Adjust the URL if your backend is running on a different port or host.

## Running the Application

### Start the Backend Server First

1. Navigate to the backend directory:

```bash
cd ../Backend-nodejs-filestructure
```

2. Install dependencies:

```bash
npm install
```

3. Start the backend server:

```bash
npm run dev
```

The backend server should start on port 8000.

### Then Start the Frontend

1. Navigate to the frontend directory:

```bash
cd ../code-share
```

2. Start the development server:

```bash
npm run dev
```

This will start the development server on [http://localhost:3000](http://localhost:3000).

### Testing the Socket Connection

Visit [http://localhost:3000/socket-test](http://localhost:3000/socket-test) to test the Socket.IO connection to the backend server.

## How It Works

This frontend connects to the backend server using Socket.IO for real-time communication. Users can:

1. Create coding rooms
2. Join existing rooms
3. Share code in real-time
4. Set and view coding problems

## Architecture

- **Next.js**: Frontend framework
- **Socket.IO Client**: Real-time communication with the backend
- **Monaco Editor**: Code editor component

## Directory Structure

- `/src/app`: Next.js application pages
- `/src/components`: React components
- `/src/lib/socket`: Socket.IO client implementation
