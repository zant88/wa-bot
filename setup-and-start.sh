#!/bin/bash

# Initialize the database
echo "Initializing database..."
node init-db.js

# Start the application using the start.sh script
echo "Starting the application..."
./start.sh