#!/bin/bash

# Start the backend server
echo "Starting backend server..."
cd "$(dirname "$0")"
npm run dev &
BACKEND_PID=$!

# Start the frontend server
echo "Starting frontend server..."
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!

# Function to handle script termination
function cleanup() {
  echo "Stopping servers..."
  kill $BACKEND_PID
  kill $FRONTEND_PID
  exit
}

# Trap SIGINT (Ctrl+C) and call cleanup
trap cleanup SIGINT

echo "Both servers are running. Press Ctrl+C to stop."
echo "Backend: http://localhost:3000"
echo "Frontend: http://localhost:3001"

# Wait for both processes
wait