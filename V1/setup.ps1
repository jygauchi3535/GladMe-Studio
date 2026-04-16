# GladME Studio Setup Script

Write-Host "Starting GladME Studio setup..."

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js is not installed. Please install from https://nodejs.org/"
    exit
}

Write-Host "Node.js found:"
node -v
npm -v

# Create React app (Vite)
Write-Host "Creating React app..."

npx create-vite@latest gladme-ui --template react

cd gladme-ui

# Install dependencies
Write-Host "Installing dependencies..."
npm install

# Install additional libraries
npm install framer-motion lucide-react

Write-Host "Setup complete!"

Write-Host "To start:"
Write-Host "cd gladme-ui"
Write-Host "npm run dev"