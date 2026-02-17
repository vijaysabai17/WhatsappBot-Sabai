# Complete Ubuntu Server Deployment Guide

## Server Details
- **IP:** 91.239.208.94
- **User:** root
- **Password:** 1YgjXjV5W
- **OS:** Ubuntu Linux

---

## Step 1: Connect to Your Server

### Windows (using PowerShell or Command Prompt):
```bash
ssh root@91.239.208.94
# Enter password when prompted: 1YgjXjV5W
```

### Alternative: Use PuTTY (if SSH command doesn't work)
1. Download PuTTY from https://www.putty.org/
2. Open PuTTY
3. Enter Host Name: `91.239.208.94`
4. Port: `22`
5. Click "Open"
6. Login as: `root`
7. Password: `1YgjXjV5W`

---

## Step 2: Initial Server Setup

Once connected, run these commands one by one:

### Update system packages
```bash
apt update && apt upgrade -y
```

### Install Node.js 20 (LTS)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### Verify installations
```bash
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

### Install PM2 (Process Manager)
```bash
npm install -g pm2
```

### Install additional tools
```bash
apt install -y git nano unzip
```

---

## Step 3: Create Bot Directory

```bash
# Create application directory
mkdir -p /opt/payment-bot
cd /opt/payment-bot
```

---

## Step 4: Transfer Your Bot Files to Server

### Option A: Using SCP (Recommended - from your Windows machine)

Open a **NEW terminal/PowerShell on your Windows** (don't close the SSH session):

```bash
# Navigate to your bot folder
cd "C:\Users\vijay\OneDrive\Desktop\bot for payment details"

# Transfer entire project (this may take a few minutes)
scp -r * root@91.239.208.94:/opt/payment-bot/
```

### Option B: Using WinSCP (GUI tool)
1. Download WinSCP from https://winscp.net/
2. Connect with:
   - Host: `91.239.208.94`
   - Username: `root`
   - Password: `1YgjXjV5W`
3. Drag and drop your entire bot folder to `/opt/payment-bot/`

### Option C: Using Git (if your code is in GitHub)
```bash
# On the server
cd /opt/payment-bot
git clone <your-github-repo-url> .
```

---

## Step 5: Configure Environment on Server

### Go back to your SSH terminal and run:

```bash
cd /opt/payment-bot

# Install dependencies
npm install --production

# Create necessary directories
mkdir -p data logs credentials
```

### Create .env file
```bash
nano .env
```

Paste your configuration (replace with your actual values):
```env
# Google Sheets
GOOGLE_SHEET_ID=your_actual_sheet_id

# WhatsApp
WHATSAPP_GROUP_JID=120363XXXXXXXXX@g.us

# Scheduling
CRON_SCHEDULE=0 9 * * *
TIMEZONE=Asia/Kolkata

# Logging
LOG_LEVEL=info
```

**Save:** Press `Ctrl+X`, then `Y`, then `Enter`

---

## Step 6: Transfer Google Service Account Credentials

### Make sure you have the file from your Downloads folder

**On Windows PowerShell/CMD:**
```bash
scp "C:\Users\vijay\Downloads\peak-comfort-487313-t1-c8d60211978b.json" root@91.239.208.94:/opt/payment-bot/credentials/service-account.json
```

**Verify on server:**
```bash
ls -lh /opt/payment-bot/credentials/
# Should show service-account.json
```

---

## Step 7: Set Proper Permissions

```bash
cd /opt/payment-bot

# Set file permissions
chmod 600 .env
chmod 600 credentials/service-account.json
chmod -R 755 data logs
```

---

## Step 8: Test the Bot

### First, do a test run:
```bash
cd /opt/payment-bot
npm start
```

**Important:**
- On first run, it will show a QR code for WhatsApp authentication
- Scan the QR code with your WhatsApp (Linked Devices)
- Once connected, press `Ctrl+C` to stop the bot

---

## Step 9: Setup PM2 for Continuous Running

### Start bot with PM2
```bash
cd /opt/payment-bot
pm2 start src/index.js --name payment-bot --time
```

### Useful PM2 Commands
```bash
# View bot status
pm2 status

# View logs (live)
pm2 logs payment-bot

# View only errors
pm2 logs payment-bot --err

# Stop the bot
pm2 stop payment-bot

# Restart the bot
pm2 restart payment-bot

# Remove from PM2
pm2 delete payment-bot

# View detailed info
pm2 info payment-bot
```

### Make PM2 auto-start on server reboot
```bash
pm2 startup
# Copy and run the command it outputs

pm2 save
```

---

## Step 10: Setup Firewall (Security)

```bash
# Install firewall
apt install -y ufw

# Allow SSH (IMPORTANT - don't lock yourself out!)
ufw allow 22/tcp

# Enable firewall
ufw enable

# Check status
ufw status
```

---

## Step 11: Monitor Your Bot

### View logs in real-time
```bash
pm2 logs payment-bot --lines 100
```

### Check bot logs directory
```bash
tail -f /opt/payment-bot/logs/*.log
```

### View database
```bash
ls -lh /opt/payment-bot/data/
```

---

## Troubleshooting

### Bot not starting?
```bash
# Check logs
pm2 logs payment-bot --err

# Check if Node.js is running
pm2 status

# Restart bot
pm2 restart payment-bot
```

### Permission errors?
```bash
cd /opt/payment-bot
chmod -R 755 .
chmod 600 .env credentials/service-account.json
```

### WhatsApp disconnected?
```bash
# Stop PM2
pm2 stop payment-bot

# Remove old session
rm -rf /opt/payment-bot/auth_info_baileys

# Start manually to scan QR again
cd /opt/payment-bot
npm start
# Scan QR code, then Ctrl+C

# Start with PM2
pm2 start src/index.js --name payment-bot
pm2 save
```

### Out of memory?
```bash
# Check memory usage
free -h

# Restart bot
pm2 restart payment-bot
```

### Check if bot is actually running
```bash
pm2 status
ps aux | grep node
netstat -tulpn | grep node
```

---

## Updating Your Bot

When you make changes locally and want to update the server:

```bash
# From your Windows machine
cd "C:\Users\vijay\OneDrive\Desktop\bot for payment details"
scp -r src scripts root@91.239.208.94:/opt/payment-bot/

# Then on server (SSH)
cd /opt/payment-bot
pm2 restart payment-bot
```

---

## Backup Your Data

### Create backup script
```bash
nano /opt/backup-bot.sh
```

Paste this:
```bash
#!/bin/bash
BACKUP_DIR="/root/bot-backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/bot-backup-$DATE.tar.gz \
  /opt/payment-bot/data \
  /opt/payment-bot/auth_info_baileys \
  /opt/payment-bot/.env

# Keep only last 7 backups
ls -t $BACKUP_DIR/bot-backup-*.tar.gz | tail -n +8 | xargs -r rm

echo "Backup completed: bot-backup-$DATE.tar.gz"
```

Make executable:
```bash
chmod +x /opt/backup-bot.sh
```

Run manually:
```bash
/opt/backup-bot.sh
```

Schedule daily backup:
```bash
crontab -e
# Add this line:
0 2 * * * /opt/backup-bot.sh
```

---

## Security Best Practices

### 1. Change root password
```bash
passwd
# Enter new strong password
```

### 2. Create non-root user (recommended)
```bash
adduser botadmin
usermod -aG sudo botadmin
```

### 3. Setup SSH key authentication (more secure than password)
```bash
# On Windows, generate SSH key
ssh-keygen -t rsa -b 4096

# Copy public key to server
ssh-copy-id root@91.239.208.94
```

### 4. Disable password authentication (only after SSH keys work!)
```bash
nano /etc/ssh/sshd_config
# Change: PasswordAuthentication no
systemctl restart sshd
```

---

## Quick Reference

### Server Access
```bash
ssh root@91.239.208.94
```

### Bot Location
```bash
cd /opt/payment-bot
```

### Common Commands
```bash
pm2 status                    # Check bot status
pm2 logs payment-bot          # View logs
pm2 restart payment-bot       # Restart bot
pm2 stop payment-bot          # Stop bot
npm start                     # Run bot manually (for testing)
```

### Log Files
```bash
/opt/payment-bot/logs/        # Application logs
pm2 logs payment-bot          # PM2 logs
```

---

## Need Help?

- Check PM2 logs: `pm2 logs payment-bot`
- Check application logs: `cat /opt/payment-bot/logs/*.log`
- Test manually: Stop PM2 (`pm2 stop payment-bot`) and run `npm start`
- Check if port is in use: `netstat -tulpn`
- Check Node process: `ps aux | grep node`

---

**Deployment Complete!** 🎉

Your bot should now be running 24/7 on your Ubuntu server.
