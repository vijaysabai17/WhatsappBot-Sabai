# Deployment Checklist - Follow These Steps

## ✅ Pre-Deployment (On Your Windows PC)

- [ ] Verify `.env` file exists and has correct values
  ```
  GOOGLE_SHEET_ID=your_actual_id
  WHATSAPP_GROUP_JID=120363XXXXX@g.us
  CRON_SCHEDULE=0 9 * * *
  TIMEZONE=Asia/Kolkata
  ```

- [ ] Verify Google credentials file exists
  - Location: `credentials/service-account.json`
  - File: `peak-comfort-487313-t1-c8d60211978b.json` from Downloads

- [ ] Test bot locally (optional but recommended)
  ```cmd
  npm install
  npm start
  ```

---

## 🚀 Deployment Steps

### Step 1: Connect to Server

- [ ] Open PowerShell or Command Prompt
- [ ] Run: `ssh root@91.239.208.94`
- [ ] Enter password: `1YgjXjV5W`
- [ ] ✅ You should see Ubuntu welcome message

---

### Step 2: Use Quick Deploy Script (EASIEST METHOD)

#### Option A: Automated Deployment

- [ ] Open **NEW** PowerShell window (keep SSH open)
- [ ] Navigate to bot folder:
  ```cmd
  cd "C:\Users\vijay\OneDrive\Desktop\bot for payment details"
  ```
- [ ] Run quick deploy script:
  ```cmd
  quick-deploy-windows.bat
  ```
- [ ] ✅ Wait for "Files transferred successfully"

#### Option B: Manual Transfer (if script doesn't work)

- [ ] Use WinSCP (download from https://winscp.net/)
- [ ] Connect to `91.239.208.94` with user `root`
- [ ] Transfer entire bot folder to `/opt/payment-bot/`

---

### Step 3: Run Deployment Script on Server

- [ ] Go back to your SSH terminal
- [ ] Run these commands:
  ```bash
  cd /opt/payment-bot
  bash deploy.sh
  ```
- [ ] ✅ Wait for "Deployment Complete!" message

---

### Step 4: Configure Environment

- [ ] Edit `.env` file if needed:
  ```bash
  nano .env
  ```
- [ ] Verify all values are correct
- [ ] Press `Ctrl+X`, then `Y`, then `Enter` to save

- [ ] Verify Google credentials:
  ```bash
  ls -lh credentials/service-account.json
  ```
- [ ] ✅ Should show file with size (not empty)

---

### Step 5: First-Time WhatsApp Setup

- [ ] Start bot manually to get QR code:
  ```bash
  cd /opt/payment-bot
  npm start
  ```

- [ ] Open WhatsApp on your phone
- [ ] Go to: Settings > Linked Devices > Link a Device
- [ ] Scan the QR code shown in terminal
- [ ] ✅ Wait for "Connected" message
- [ ] Press `Ctrl+C` to stop bot

---

### Step 6: Start Bot with PM2

- [ ] Start bot with PM2:
  ```bash
  pm2 start src/index.js --name payment-bot
  ```

- [ ] Check status:
  ```bash
  pm2 status
  ```
- [ ] ✅ Should show "online" status

- [ ] View logs:
  ```bash
  pm2 logs payment-bot --lines 20
  ```
- [ ] ✅ Should show bot running messages

- [ ] Save PM2 configuration:
  ```bash
  pm2 save
  ```

- [ ] Enable auto-start on reboot:
  ```bash
  pm2 startup
  ```
- [ ] Copy and run the command it shows
- [ ] Run `pm2 save` again

---

### Step 7: Test the Bot

- [ ] Send a test message in your WhatsApp group
- [ ] Check if bot receives it:
  ```bash
  pm2 logs payment-bot --lines 50
  ```

- [ ] Run manual report test:
  ```bash
  cd /opt/payment-bot
  node scripts/manual-report.js
  ```
- [ ] ✅ Should send report to group

---

### Step 8: Setup Backups (Optional but Recommended)

- [ ] Create backup script:
  ```bash
  chmod +x /opt/backup-bot.sh
  ```

- [ ] Test backup:
  ```bash
  /opt/backup-bot.sh
  ```

- [ ] Setup daily auto-backup:
  ```bash
  crontab -e
  ```
- [ ] Add this line:
  ```
  0 2 * * * /opt/backup-bot.sh
  ```
- [ ] Save and exit

---

## ✅ Post-Deployment Verification

### Check Everything is Working

- [ ] Bot status is "online":
  ```bash
  pm2 status
  ```

- [ ] No errors in logs:
  ```bash
  pm2 logs payment-bot --err --lines 20
  ```

- [ ] Database file created:
  ```bash
  ls -lh /opt/payment-bot/data/
  ```

- [ ] WhatsApp session exists:
  ```bash
  ls -lh /opt/payment-bot/auth_info_baileys/
  ```

- [ ] Scheduled report time is correct:
  ```bash
  cat /opt/payment-bot/.env | grep CRON_SCHEDULE
  ```

---

## 📝 Important Commands to Remember

```bash
# Check bot status
pm2 status

# View logs
pm2 logs payment-bot

# Restart bot
pm2 restart payment-bot

# Stop bot
pm2 stop payment-bot

# Manual report test
cd /opt/payment-bot && node scripts/manual-report.js
```

---

## 🆘 If Something Goes Wrong

1. **Check logs first:**
   ```bash
   pm2 logs payment-bot --err --lines 50
   ```

2. **Restart bot:**
   ```bash
   pm2 restart payment-bot
   ```

3. **Test manually:**
   ```bash
   pm2 stop payment-bot
   cd /opt/payment-bot
   npm start
   ```

4. **Check detailed troubleshooting:**
   - See `TROUBLESHOOTING_DETAILED.md`

---

## 🎉 Success Indicators

You'll know deployment is successful when:

✅ `pm2 status` shows "online"
✅ `pm2 logs payment-bot` shows "Bot is running"
✅ WhatsApp is connected (no disconnection errors)
✅ Manual report test sends message to group
✅ Bot responds to expense messages in group

---

## 📞 Quick Support

If stuck, provide:
1. Screenshot of error
2. Output of: `pm2 logs payment-bot --lines 50`
3. What step you're on
4. What you were trying to do

---

## Security Reminder

After deployment:
- [ ] Change root password (recommended)
- [ ] Consider creating non-root user
- [ ] Keep credentials file secure
- [ ] Regular backups enabled

---

**Estimated Time:** 15-30 minutes
**Difficulty:** Beginner-Friendly
**Prerequisites:** SSH access, basic terminal knowledge

Good luck! 🚀
