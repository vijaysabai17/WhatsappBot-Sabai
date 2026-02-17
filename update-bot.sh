#!/bin/bash

# Update script for running bot
# Use this when you need to update code on the server

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}==================================="
echo "Updating Payment Bot"
echo "===================================${NC}"

BOT_DIR="/opt/payment-bot"

cd $BOT_DIR

echo ""
echo -e "${GREEN}Step 1: Stopping bot...${NC}"
pm2 stop payment-bot || echo "Bot not running"

echo ""
echo -e "${GREEN}Step 2: Backing up current version...${NC}"
BACKUP_FILE="/root/bot-backup-$(date +%Y%m%d_%H%M%S).tar.gz"
tar -czf $BACKUP_FILE data/ auth_info_baileys/ .env 2>/dev/null || true
echo "Backup saved: $BACKUP_FILE"

echo ""
echo -e "${GREEN}Step 3: Updating dependencies...${NC}"
npm install --production

echo ""
echo -e "${GREEN}Step 4: Setting permissions...${NC}"
chmod 600 .env 2>/dev/null || true
chmod 600 credentials/service-account.json 2>/dev/null || true
chmod -R 755 data logs

echo ""
echo -e "${GREEN}Step 5: Restarting bot...${NC}"
pm2 restart payment-bot

echo ""
echo -e "${GREEN}Update complete!${NC}"
echo ""
echo "Check status: pm2 status"
echo "View logs: pm2 logs payment-bot"
