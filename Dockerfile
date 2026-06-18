# Step 1: Use the official lightweight Node.js environment
FROM node:18-alpine

# Step 2: Create a directory inside the cloud server for our app
WORKDIR /app

# Step 3: Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production

# Step 4: Copy the rest of your store files into the container
COPY . .

# Step 5: Expose port 3000 (the port your server.js uses)
EXPOSE 3000

# Step 6: Command to start your Node backend
CMD ["node", "server.js"]