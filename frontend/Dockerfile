FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application code
COPY . .

# Generate static files
RUN npm run generate

# Install serve to serve static files
RUN npm install -g serve

# Expose port
EXPOSE 3000

# Start the application by serving static files
CMD ["serve", "-s", "dist", "-l", "3000"]