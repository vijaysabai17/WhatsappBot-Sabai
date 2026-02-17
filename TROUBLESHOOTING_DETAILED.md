# Detailed Troubleshooting Guide

## Problem Categories

1. [Connection Issues](#connection-issues)
2. [Bot Not Starting](#bot-not-starting)
3. [WhatsApp Issues](#whatsapp-issues)
4. [Google Sheets Issues](#google-sheets-issues)
5. [Database Issues](#database-issues)
6. [Memory/Performance Issues](#memoryperformance-issues)
7. [Cron/Scheduling Issues](#cronscheduling-issues)

---

## Connection Issues

### Cannot SSH to Server

**Symptom:** `ssh: connect to host 91.239.208.94 port 22: Connection refused`

**Solutions:**
1. Check if you're using correct credentials
   ```bash
   ssh root@91.239.208.94
   # Password: 1YgjXjV5W
   ```

2. Check if your IP is blocked
   - Contact server provider
   - Check if firewall rules changed

3. Try alternative SSH client
   - Use PuTTY on Windows
   - Try from different network

4. Verify server is running
   - Contact hosting provider
   - Check server control panel

### Connection Timeout

**Symptom:** Long wait then `Connection timed out`

**Solutions:**
1. Check your internet connection
2. Try from different network (mobile hotspot)
3. Server might be down - check with provider
4. Firewall blocking connection

---

## Bot Not Starting

### Error: "Cannot find module"

**Symptom:**
```
Error: Cannot find module './config.js'
```

**Solutions:**
```bash
cd /opt/payment-bot

# Verify all files present
ls -la src/

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart bot
pm2 restart payment-bot
```

### Error: "EACCES: permission denied"

**Symptom:**
```
Error: EACCES: permission denied, open '/opt/payment-bot/data/expenses.db'
```

**Solutions:**
```bash
cd /opt/payment-bot

# Fix permissions
chmod -R 755 .
chmod 600 .env
chmod 600 credentials/service-account.json
chown -R root:root .

# Restart bot
pm2 restart payment-bot
```

### Error: "Port already in use"

**Symptom:**
```
Error: listen EADDRINUSE: address already in use
```

**Solutions:**
```bash
# Find process using port
netstat -tulpn | grep node

# Kill old processes
pm2 kill
pkill node

# Start fresh
pm2 start src/index.js --name payment-bot
pm2 save
```

### PM2 Shows "errored"

**Symptom:** `pm2 status` shows bot in "errored" state

**Solutions:**
```bash
# View error details
pm2 logs payment-bot --err --lines 50

# Delete and restart
pm2 delete payment-bot
cd /opt/payment-bot
npm start  # Test manually first

# If manual works, start with PM2
pm2 start src/index.js --name payment-bot
pm2 save
```

---

## WhatsApp Issues

### QR Code Not Appearing

**Symptom:** Bot starts but no QR code displayed

**Solutions:**
```bash
# Stop PM2 first
pm2 stop payment-bot

# Remove old session
cd /opt/payment-bot
rm -rf auth_info_baileys

# Start manually to see QR
npm start

# Should show QR code now
# Scan with WhatsApp: Linked Devices
# After "Connected" message, Ctrl+C

# Start with PM2
pm2 start src/index.js --name payment-bot
pm2 save
```

### Error: "Connection Closed"

**Symptom:**
```
Connection closed, reconnecting...
```

**Solutions:**
1. **Temporary network issue** - usually auto-recovers
   ```bash
   # Just wait 1-2 minutes
   pm2 logs payment-bot
   ```

2. **WhatsApp logged out**
   ```bash
   # Re-authenticate
   pm2 stop payment-bot
   rm -rf auth_info_baileys
   npm start  # Scan QR again
   ```

3. **WhatsApp banned the number**
   - Use different WhatsApp number
   - Wait 24-48 hours before retrying

### Bot Not Receiving Messages

**Symptom:** Bot running but not responding to messages

**Solutions:**
```bash
# Check if bot is actually connected
pm2 logs payment-bot | grep -i "connected"

# Verify group JID is correct
cat .env | grep WHATSAPP_GROUP_JID

# Get correct group JID:
# 1. Stop bot
pm2 stop payment-bot

# 2. Add temporary code to see all groups
# Or check logs when bot connects

# 3. Update .env with correct JID
nano .env

# 4. Restart
pm2 restart payment-bot
```

### Error: "401 Unauthorized"

**Symptom:**
```
Error: 401 Unauthorized from WhatsApp
```

**Solutions:**
```bash
# WhatsApp session expired
pm2 stop payment-bot
rm -rf /opt/payment-bot/auth_info_baileys
cd /opt/payment-bot
npm start  # Fresh QR code scan
```

---

## Google Sheets Issues

### Error: "Unable to authenticate"

**Symptom:**
```
Error authenticating with Google Sheets
```

**Solutions:**
```bash
# Verify credentials file exists
ls -lh /opt/payment-bot/credentials/service-account.json

# Check file permissions
chmod 600 /opt/payment-bot/credentials/service-account.json

# Verify JSON is valid
cat /opt/payment-bot/credentials/service-account.json | python3 -m json.tool

# Re-upload if corrupted
# On Windows:
# scp "C:\path\to\service-account.json" root@91.239.208.94:/opt/payment-bot/credentials/

# Restart bot
pm2 restart payment-bot
```

### Error: "The caller does not have permission"

**Symptom:**
```
Google Sheets API error: 403 Forbidden
```

**Solutions:**
1. Share the Google Sheet with service account email
   - Open `service-account.json`
   - Find email (looks like `xxx@xxx.iam.gserviceaccount.com`)
   - Share sheet with this email (Editor access)

2. Enable Google Sheets API
   - Go to Google Cloud Console
   - Enable "Google Sheets API"

3. Restart bot
   ```bash
   pm2 restart payment-bot
   ```

### Error: "Requested entity was not found"

**Symptom:**
```
GoogleSheetsError: Sheet not found
```

**Solutions:**
```bash
# Check sheet ID in .env
cat .env | grep GOOGLE_SHEET_ID

# Verify it matches URL:
# https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID_HERE/edit

# Update if wrong
nano .env
# Fix GOOGLE_SHEET_ID

# Restart
pm2 restart payment-bot
```

---

## Database Issues

### Error: "Database locked"

**Symptom:**
```
SQLITE_BUSY: database is locked
```

**Solutions:**
```bash
# Stop all bot processes
pm2 stop payment-bot
pkill -9 node

# Remove lock file
rm -f /opt/payment-bot/data/*.db-wal
rm -f /opt/payment-bot/data/*.db-shm

# Start fresh
pm2 start src/index.js --name payment-bot
```

### Corrupted Database

**Symptom:**
```
Error: SQLITE_CORRUPT: database disk image is malformed
```

**Solutions:**
```bash
cd /opt/payment-bot

# Backup corrupted DB
cp data/expenses.db data/expenses.db.corrupted

# Try to repair
sqlite3 data/expenses.db ".dump" | sqlite3 data/expenses_new.db
mv data/expenses_new.db data/expenses.db

# If repair fails, start fresh (data loss!)
rm data/expenses.db

# Restart bot (will recreate DB)
pm2 restart payment-bot
```

### View Database Contents

```bash
# Install sqlite3 if needed
apt install sqlite3

# View expenses
sqlite3 /opt/payment-bot/data/expenses.db "SELECT * FROM expenses ORDER BY created_at DESC LIMIT 20;"

# Or use built-in script
cd /opt/payment-bot
node scripts/view-expenses.js
```

---

## Memory/Performance Issues

### High Memory Usage

**Symptom:** `pm2 monit` shows high memory

**Solutions:**
```bash
# Check current usage
pm2 monit

# Restart bot (clears memory)
pm2 restart payment-bot

# If persists, check logs for memory leaks
pm2 logs payment-bot | grep -i memory

# Add max memory restart (auto-restart if > 500MB)
pm2 delete payment-bot
pm2 start src/index.js --name payment-bot --max-memory-restart 500M
pm2 save
```

### Bot Running Slowly

**Solutions:**
```bash
# Check server resources
top
free -h
df -h

# Check bot logs
pm2 logs payment-bot --lines 100

# Restart bot
pm2 restart payment-bot

# Clear old logs
pm2 flush

# Check if other processes consuming resources
ps aux --sort=-%mem | head -10
```

### Server Out of Disk Space

**Symptom:**
```
ENOSPC: no space left on device
```

**Solutions:**
```bash
# Check disk usage
df -h

# Find large files
du -sh /opt/payment-bot/*
du -sh /var/log/*

# Clean up
# Old logs
pm2 flush
rm -rf /opt/payment-bot/logs/*.log.*

# Old backups
rm -f /root/bot-backups/bot-backup-20*.tar.gz  # Keep only recent

# APT cache
apt clean

# Check again
df -h
```

---

## Cron/Scheduling Issues

### Reports Not Sending at Scheduled Time

**Symptom:** Bot running but no scheduled reports

**Solutions:**
```bash
# Check schedule in .env
cat .env | grep CRON_SCHEDULE
cat .env | grep TIMEZONE

# Verify cron format (example: 0 9 * * * = 9 AM daily)
# Format: minute hour day month weekday

# Test manually
cd /opt/payment-bot
node scripts/manual-report.js

# Check bot logs during scheduled time
pm2 logs payment-bot --lines 200 | grep -i cron

# Restart bot
pm2 restart payment-bot
```

### Wrong Timezone

**Symptom:** Reports sending at wrong time

**Solutions:**
```bash
# Check current timezone
cat .env | grep TIMEZONE

# Available timezones
ls /usr/share/zoneinfo/

# Update timezone
nano .env
# Change to: TIMEZONE=Asia/Kolkata (or your timezone)

# Restart
pm2 restart payment-bot

# Verify in logs
pm2 logs payment-bot | grep -i timezone
```

---

## General Debugging

### Enable Debug Logging

```bash
# Edit .env
nano .env

# Change log level
LOG_LEVEL=debug

# Restart
pm2 restart payment-bot

# View verbose logs
pm2 logs payment-bot
```

### Test Individual Components

```bash
cd /opt/payment-bot

# Test Google Sheets connection
node scripts/test-sheets.js

# Test WhatsApp (will show QR)
node scripts/test-whatsapp.js

# Send manual report
node scripts/manual-report.js

# View expenses
node scripts/view-expenses.js
```

### Complete Fresh Start

If nothing works, nuclear option:

```bash
# Backup important data
cp -r /opt/payment-bot/data /root/backup-data
cp -r /opt/payment-bot/auth_info_baileys /root/backup-auth
cp /opt/payment-bot/.env /root/backup-env

# Stop and remove bot
pm2 stop payment-bot
pm2 delete payment-bot

# Remove bot directory
rm -rf /opt/payment-bot

# Re-deploy from scratch
# Transfer files from Windows again
# Follow deployment guide

# Restore data
cp /root/backup-env /opt/payment-bot/.env
cp -r /root/backup-auth /opt/payment-bot/auth_info_baileys
cp -r /root/backup-data /opt/payment-bot/data

# Start fresh
cd /opt/payment-bot
npm install
pm2 start src/index.js --name payment-bot
pm2 save
```

---

## Getting More Help

### Collect Diagnostic Information

```bash
# System info
uname -a
cat /etc/os-release

# Node version
node --version
npm --version

# PM2 status
pm2 status
pm2 info payment-bot

# Recent logs
pm2 logs payment-bot --lines 100 --nostream

# Disk space
df -h

# Memory
free -h

# Running processes
ps aux | grep node

# File permissions
ls -la /opt/payment-bot/
```

### Check Specific Log Files

```bash
# PM2 logs location
~/.pm2/logs/

# View PM2 error log
cat ~/.pm2/logs/payment-bot-error.log

# View PM2 output log
cat ~/.pm2/logs/payment-bot-out.log

# Application logs
ls -lh /opt/payment-bot/logs/
tail -100 /opt/payment-bot/logs/*.log
```

---

## Contact Support

When asking for help, provide:
1. Error message from logs
2. What you were trying to do
3. Steps you already tried
4. Output of: `pm2 logs payment-bot --lines 50 --err`

---

**Keep this guide handy for troubleshooting!**
