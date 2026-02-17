#!/bin/bash

# Deployment Script for Payment Report Bot
# Run this on your Ubuntu server after transferring files

set -e  # Exit on any error

echo "==================================="
echo "Payment Bot Deployment Script"
echo "==================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo -e "${RED}Please run as root (use: sudo bash deploy.sh)${NC}"
  exit 1
fi

echo -e "${GREEN}Step 1: Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo "Node.js not found. Installing Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
else
    echo "Node.js $(node --version) already installed"
fi

echo ""
echo -e "${GREEN}Step 2: Installing PM2 process manager...${NC}"
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
else
    echo "PM2 already installed"
fi

echo ""
echo -e "${GREEN}Step 3: Creating directories...${NC}"
mkdir -p /opt/payment-bot/{data,logs,credentials}
echo "Directories created"

echo ""
echo -e "${GREEN}Step 4: Checking required files...${NC}"

# Check .env
if [ ! -f .env ]; then
    echo -e "${YELLOW}Warning: .env file not found!${NC}"
    echo "Creating from .env.example..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${YELLOW}Please edit .env file with your actual values${NC}"
    else
        echo -e "${RED}Error: .env.example not found${NC}"
        exit 1
    fi
else
    echo ".env file found ✓"
fi

# Check Google credentials
if [ ! -f credentials/service-account.json ]; then
    echo -e "${YELLOW}Warning: Google service account credentials not found!${NC}"
    echo "Please copy your service-account.json to credentials/ directory"
else
    echo "Google credentials found ✓"
fi

# Check package.json
if [ ! -f package.json ]; then
    echo -e "${RED}Error: package.json not found. Are you in the right directory?${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}Step 5: Installing dependencies...${NC}"
npm install --production

echo ""
echo -e "${GREEN}Step 6: Setting permissions...${NC}"
chmod 600 .env 2>/dev/null || true
chmod 600 credentials/service-account.json 2>/dev/null || true
chmod -R 755 data logs

echo ""
echo -e "${GREEN}Step 7: Setting up firewall...${NC}"
if command -v ufw &> /dev/null; then
    ufw allow 22/tcp
    echo "y" | ufw enable
    echo "Firewall configured (SSH port 22 allowed)"
else
    echo "UFW not installed, skipping firewall setup"
fi

echo ""
echo -e "${GREEN}==================================="
echo "Deployment Complete!"
echo "===================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""
echo "1. Edit .env file if needed:"
echo "   nano .env"
echo ""
echo "2. First-time setup (WhatsApp QR code):"
echo "   npm start"
echo "   (Scan QR code, then press Ctrl+C)"
echo ""
echo "3. Start bot with PM2:"
echo "   pm2 start src/index.js --name payment-bot"
echo "   pm2 save"
echo "   pm2 startup"
echo ""
echo "4. View logs:"
echo "   pm2 logs payment-bot"
echo ""
echo -e "${GREEN}Bot is ready to run!${NC}"
