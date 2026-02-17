#!/bin/bash

# Server Readiness Check Script
# Run this on your Ubuntu server to verify everything is set up correctly

echo "================================================"
echo "Payment Bot - Server Readiness Check"
echo "================================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Function to check command
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 is installed"
        if [ ! -z "$2" ]; then
            VERSION=$($1 $2 2>&1 | head -n1)
            echo "  Version: $VERSION"
        fi
        return 0
    else
        echo -e "${RED}✗${NC} $1 is NOT installed"
        ((ERRORS++))
        return 1
    fi
}

# Function to check file
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1 exists"
        SIZE=$(du -h "$1" | cut -f1)
        echo "  Size: $SIZE"
        return 0
    else
        echo -e "${RED}✗${NC} $1 NOT found"
        ((ERRORS++))
        return 1
    fi
}

# Function to check directory
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1 exists"
        return 0
    else
        echo -e "${YELLOW}!${NC} $1 NOT found (will be created)"
        ((WARNINGS++))
        return 1
    fi
}

echo -e "${BLUE}=== System Checks ===${NC}"
echo ""

# Check OS
echo "Operating System:"
cat /etc/os-release | grep PRETTY_NAME
echo ""

# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
echo -n "Disk Space: "
df -h / | awk 'NR==2 {print $3 " used / " $2 " total (" $5 " used)"}'
if [ $DISK_USAGE -gt 80 ]; then
    echo -e "${RED}✗${NC} Disk usage over 80%!"
    ((ERRORS++))
elif [ $DISK_USAGE -gt 60 ]; then
    echo -e "${YELLOW}!${NC} Disk usage over 60%"
    ((WARNINGS++))
else
    echo -e "${GREEN}✓${NC} Disk space OK"
fi
echo ""

# Check memory
MEMORY_USAGE=$(free | awk 'NR==2 {printf "%.0f", $3/$2*100}')
echo -n "Memory: "
free -h | awk 'NR==2 {print $3 " used / " $2 " total"}'
if [ $MEMORY_USAGE -gt 80 ]; then
    echo -e "${YELLOW}!${NC} Memory usage over 80%"
    ((WARNINGS++))
else
    echo -e "${GREEN}✓${NC} Memory OK"
fi
echo ""

echo -e "${BLUE}=== Required Software ===${NC}"
echo ""

# Check Node.js
check_command "node" "--version"
NODE_VERSION=$(node --version 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ ! -z "$NODE_VERSION" ] && [ $NODE_VERSION -lt 18 ]; then
    echo -e "${RED}✗${NC} Node.js version must be 18 or higher"
    ((ERRORS++))
fi
echo ""

# Check npm
check_command "npm" "--version"
echo ""

# Check PM2
check_command "pm2" "--version"
echo ""

# Check git
check_command "git" "--version"
echo ""

echo -e "${BLUE}=== Bot Files ===${NC}"
echo ""

BOT_DIR="/opt/payment-bot"

if [ -d "$BOT_DIR" ]; then
    echo -e "${GREEN}✓${NC} Bot directory exists: $BOT_DIR"
    echo ""

    # Check core files
    echo "Core Files:"
    check_file "$BOT_DIR/package.json"
    check_file "$BOT_DIR/src/index.js"
    echo ""

    # Check configuration
    echo "Configuration:"
    check_file "$BOT_DIR/.env"
    if [ -f "$BOT_DIR/.env" ]; then
        # Check .env contents
        if grep -q "GOOGLE_SHEET_ID=your_google_sheet_id_here" "$BOT_DIR/.env"; then
            echo -e "${YELLOW}!${NC} .env still has default values - needs configuration"
            ((WARNINGS++))
        fi
    fi
    echo ""

    # Check credentials
    echo "Google Credentials:"
    check_file "$BOT_DIR/credentials/service-account.json"
    echo ""

    # Check node_modules
    echo "Dependencies:"
    if [ -d "$BOT_DIR/node_modules" ]; then
        MODULE_COUNT=$(ls -1 "$BOT_DIR/node_modules" | wc -l)
        echo -e "${GREEN}✓${NC} node_modules exists ($MODULE_COUNT packages)"
    else
        echo -e "${RED}✗${NC} node_modules NOT found - run: npm install"
        ((ERRORS++))
    fi
    echo ""

    # Check directories
    echo "Data Directories:"
    check_dir "$BOT_DIR/data"
    check_dir "$BOT_DIR/logs"
    check_dir "$BOT_DIR/auth_info_baileys"
    echo ""

    # Check WhatsApp session
    if [ -d "$BOT_DIR/auth_info_baileys" ]; then
        SESSION_FILES=$(ls -1 "$BOT_DIR/auth_info_baileys" 2>/dev/null | wc -l)
        if [ $SESSION_FILES -gt 0 ]; then
            echo -e "${GREEN}✓${NC} WhatsApp session exists ($SESSION_FILES files)"
        else
            echo -e "${YELLOW}!${NC} WhatsApp session empty - needs QR scan"
            ((WARNINGS++))
        fi
    fi
    echo ""

else
    echo -e "${RED}✗${NC} Bot directory NOT found: $BOT_DIR"
    echo "Create it with: mkdir -p $BOT_DIR"
    ((ERRORS++))
    echo ""
fi

echo -e "${BLUE}=== PM2 Status ===${NC}"
echo ""

if command -v pm2 &> /dev/null; then
    PM2_STATUS=$(pm2 jlist 2>/dev/null)
    if [ ! -z "$PM2_STATUS" ] && [ "$PM2_STATUS" != "[]" ]; then
        pm2 status 2>/dev/null
        echo ""

        # Check if payment-bot is running
        if pm2 jlist 2>/dev/null | grep -q "payment-bot"; then
            BOT_STATUS=$(pm2 jlist 2>/dev/null | grep -A 5 "payment-bot" | grep "status" | cut -d'"' -f4)
            if [ "$BOT_STATUS" = "online" ]; then
                echo -e "${GREEN}✓${NC} payment-bot is running"
            else
                echo -e "${RED}✗${NC} payment-bot is $BOT_STATUS"
                ((ERRORS++))
            fi
        else
            echo -e "${YELLOW}!${NC} payment-bot not found in PM2"
            ((WARNINGS++))
        fi
    else
        echo -e "${YELLOW}!${NC} No PM2 processes running"
        ((WARNINGS++))
    fi
else
    echo -e "${RED}✗${NC} PM2 not installed"
    ((ERRORS++))
fi
echo ""

echo -e "${BLUE}=== Firewall Status ===${NC}"
echo ""

if command -v ufw &> /dev/null; then
    UFW_STATUS=$(ufw status 2>/dev/null | grep -i "Status:" | awk '{print $2}')
    if [ "$UFW_STATUS" = "active" ]; then
        echo -e "${GREEN}✓${NC} Firewall is active"
        ufw status | grep -i "22/tcp"
    else
        echo -e "${YELLOW}!${NC} Firewall is inactive"
        ((WARNINGS++))
    fi
else
    echo -e "${YELLOW}!${NC} UFW not installed"
    ((WARNINGS++))
fi
echo ""

echo -e "${BLUE}=== Network Connectivity ===${NC}"
echo ""

# Check internet
if ping -c 1 google.com &> /dev/null; then
    echo -e "${GREEN}✓${NC} Internet connection OK"
else
    echo -e "${RED}✗${NC} No internet connection"
    ((ERRORS++))
fi

# Check DNS
if nslookup google.com &> /dev/null; then
    echo -e "${GREEN}✓${NC} DNS resolution OK"
else
    echo -e "${YELLOW}!${NC} DNS issues detected"
    ((WARNINGS++))
fi
echo ""

echo "================================================"
echo "Summary"
echo "================================================"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! Server is ready.${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Configure .env file if needed"
    echo "2. Scan WhatsApp QR code if not done"
    echo "3. Start bot: pm2 start src/index.js --name payment-bot"
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS warning(s) found${NC}"
    echo "Server is mostly ready but check warnings above"
else
    echo -e "${RED}✗ $ERRORS error(s) found${NC}"
    echo -e "${YELLOW}⚠ $WARNINGS warning(s) found${NC}"
    echo ""
    echo "Please fix the errors above before running the bot"
fi

echo ""
echo "================================================"

exit $ERRORS
