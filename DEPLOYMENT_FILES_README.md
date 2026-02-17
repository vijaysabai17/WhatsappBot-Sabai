# Deployment Documentation Overview

This folder contains complete deployment documentation for your WhatsApp Payment Report Bot on Ubuntu server.

---

## 📚 Documentation Files

### 1. **DEPLOYMENT_GUIDE.md** ⭐ START HERE
**Complete step-by-step deployment guide**
- Server connection instructions
- Software installation
- File transfer methods
- Configuration setup
- Security setup
- PM2 process management
- Backup configuration

**Use this for:** Full deployment from scratch

---

### 2. **DEPLOYMENT_CHECKLIST.md** ✅ EASIEST TO FOLLOW
**Simple checklist format**
- Pre-deployment verification
- Step-by-step checkboxes
- Success indicators
- Quick commands

**Use this for:** Following along during deployment

---

### 3. **QUICK_REFERENCE.md** 📖 DAILY USE
**Quick command reference**
- Common commands
- PM2 cheat sheet
- File locations
- Troubleshooting quick fixes

**Use this for:** Day-to-day bot management

---

### 4. **TROUBLESHOOTING_DETAILED.md** 🔧 WHEN THINGS GO WRONG
**Comprehensive troubleshooting guide**
- Connection issues
- Bot startup problems
- WhatsApp issues
- Google Sheets problems
- Database errors
- Performance issues
- Detailed solutions for each problem

**Use this for:** Fixing problems and errors

---

## 🛠️ Deployment Scripts

### 5. **deploy.sh** 🚀
**Server-side deployment automation**
- Installs Node.js and dependencies
- Creates directories
- Sets permissions
- Configures firewall

**How to use:**
```bash
# On Ubuntu server
cd /opt/payment-bot
bash deploy.sh
```

---

### 6. **quick-deploy-windows.bat** 💻
**Windows quick deployment script**
- Transfers files from Windows to server
- Automated SCP upload
- Creates server directories

**How to use:**
```cmd
# On Windows
cd "C:\Users\vijay\OneDrive\Desktop\bot for payment details"
quick-deploy-windows.bat
```

---

### 7. **update-bot.sh** 🔄
**Server update script**
- Stops bot
- Backs up data
- Updates code
- Restarts bot

**How to use:**
```bash
# On server after transferring new files
cd /opt/payment-bot
bash update-bot.sh
```

---

### 8. **check-server.sh** ✔️
**Server readiness check**
- Verifies system requirements
- Checks installed software
- Validates configuration
- Checks bot files
- PM2 status
- Network connectivity

**How to use:**
```bash
# On server
cd /opt/payment-bot
bash check-server.sh
```

---

## 📋 Quick Start Guide

### For First-Time Deployment:

1. **Read** `DEPLOYMENT_GUIDE.md` once to understand the process
2. **Follow** `DEPLOYMENT_CHECKLIST.md` step-by-step
3. **Use** `quick-deploy-windows.bat` to transfer files
4. **Run** `deploy.sh` on the server
5. **Verify** with `check-server.sh`

### Commands Summary:

```bash
# On Windows (PowerShell)
cd "C:\Users\vijay\OneDrive\Desktop\bot for payment details"
quick-deploy-windows.bat

# On Server (SSH)
ssh root@91.239.208.94
cd /opt/payment-bot
bash deploy.sh
bash check-server.sh
```

---

## 🎯 Recommended Reading Order

1. **Before deployment:**
   - DEPLOYMENT_CHECKLIST.md (5 min read)
   - DEPLOYMENT_GUIDE.md (15 min read)

2. **During deployment:**
   - Follow DEPLOYMENT_CHECKLIST.md
   - Use scripts: quick-deploy-windows.bat, deploy.sh

3. **After deployment:**
   - Bookmark QUICK_REFERENCE.md
   - Keep TROUBLESHOOTING_DETAILED.md handy

4. **For daily use:**
   - QUICK_REFERENCE.md for common commands

5. **When problems occur:**
   - TROUBLESHOOTING_DETAILED.md for solutions

---

## 🔑 Server Credentials

**Server IP:** 91.239.208.94
**Username:** root
**Password:** 1YgjXjV5W

**Important:** Change root password after first login for security!

---

## 📁 File Structure on Server

After deployment, your server will have:

```
/opt/payment-bot/
├── src/                          # Bot source code
├── scripts/                      # Utility scripts
├── data/                         # SQLite database
├── logs/                         # Application logs
├── auth_info_baileys/           # WhatsApp session
├── credentials/
│   └── service-account.json     # Google API credentials
├── .env                          # Configuration
├── package.json
└── node_modules/                # Dependencies
```

---

## ⚡ Most Used Commands

```bash
# Check bot status
pm2 status

# View logs
pm2 logs payment-bot

# Restart bot
pm2 restart payment-bot

# Connect to server
ssh root@91.239.208.94

# Check server health
bash /opt/payment-bot/check-server.sh
```

---

## 🆘 Quick Help

### Bot not working?
1. Check `pm2 logs payment-bot`
2. Run `bash check-server.sh`
3. See TROUBLESHOOTING_DETAILED.md

### Need to update bot?
1. Transfer new files from Windows
2. Run `bash update-bot.sh` on server

### Lost your place?
- See DEPLOYMENT_CHECKLIST.md for step-by-step guidance

---

## 📞 Support Checklist

When asking for help, provide:
- [ ] Error message from `pm2 logs payment-bot`
- [ ] Output of `pm2 status`
- [ ] Output of `bash check-server.sh`
- [ ] What you were trying to do
- [ ] Steps you already tried

---

## ⏱️ Time Estimates

- **First-time deployment:** 20-30 minutes
- **Daily management:** 1-2 minutes
- **Bot updates:** 5 minutes
- **Troubleshooting:** 5-15 minutes

---

## ✅ Success Criteria

Your deployment is successful when:
- ✅ `pm2 status` shows bot "online"
- ✅ `pm2 logs payment-bot` shows "Bot is running"
- ✅ No errors in logs
- ✅ WhatsApp is connected
- ✅ Manual report test works
- ✅ `check-server.sh` shows all green

---

## 🔐 Security Reminders

- [ ] Change root password after first login
- [ ] Keep .env file secure (contains sensitive info)
- [ ] Keep service-account.json secure
- [ ] Regular backups enabled
- [ ] Firewall configured (port 22 only)
- [ ] Consider creating non-root user

---

## 🎉 You're Ready!

Everything you need to deploy and manage your bot is in these files.

**Start with:** DEPLOYMENT_CHECKLIST.md

Good luck! 🚀
