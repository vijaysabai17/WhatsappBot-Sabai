# Quick Reference Card

## Server Connection
```bash
ssh root@91.239.208.94
# Password: 1YgjXjV5W
```

## Bot Location
```bash
cd /opt/payment-bot
```

---

## Essential Commands

### Check Bot Status
```bash
pm2 status
```

### View Live Logs
```bash
pm2 logs payment-bot
```

### Restart Bot
```bash
pm2 restart payment-bot
```

### Stop Bot
```bash
pm2 stop payment-bot
```

### Start Bot
```bash
pm2 start src/index.js --name payment-bot
```

---

## Deploy from Windows

### Quick Deploy (automated)
```cmd
quick-deploy-windows.bat
```

### Manual Deploy
```cmd
scp -r * root@91.239.208.94:/opt/payment-bot/
```

---

## Common Tasks

### Update Bot Code
On Windows:
```cmd
scp -r src scripts root@91.239.208.94:/opt/payment-bot/
```

On Server:
```bash
cd /opt/payment-bot
pm2 restart payment-bot
```

### Reset WhatsApp Connection
```bash
pm2 stop payment-bot
rm -rf /opt/payment-bot/auth_info_baileys
cd /opt/payment-bot
npm start  # Scan QR code
# Press Ctrl+C after connected
pm2 start src/index.js --name payment-bot
pm2 save
```

### View Error Logs Only
```bash
pm2 logs payment-bot --err
```

### View Last 100 Log Lines
```bash
pm2 logs payment-bot --lines 100
```

### Check Disk Space
```bash
df -h
```

### Check Memory Usage
```bash
free -h
pm2 monit
```

### Manual Backup
```bash
/opt/backup-bot.sh
```

### View Backups
```bash
ls -lh /root/bot-backups/
```

---

## Troubleshooting Quick Fixes

### Bot Not Responding
```bash
pm2 restart payment-bot
```

### Bot Crashed
```bash
pm2 logs payment-bot --err
pm2 restart payment-bot
```

### High Memory Usage
```bash
pm2 restart payment-bot
```

### Update .env Variables
```bash
nano /opt/payment-bot/.env
pm2 restart payment-bot
```

---

## Files and Directories

| Path | Description |
|------|-------------|
| `/opt/payment-bot/` | Main bot directory |
| `/opt/payment-bot/data/` | SQLite database |
| `/opt/payment-bot/logs/` | Application logs |
| `/opt/payment-bot/auth_info_baileys/` | WhatsApp session |
| `/opt/payment-bot/.env` | Configuration |
| `/opt/payment-bot/credentials/` | Google API credentials |
| `/root/bot-backups/` | Automatic backups |

---

## PM2 Cheat Sheet

```bash
pm2 start app.js --name myapp    # Start app
pm2 stop myapp                   # Stop app
pm2 restart myapp                # Restart app
pm2 delete myapp                 # Remove from PM2
pm2 list                         # List all apps
pm2 logs                         # View all logs
pm2 logs myapp                   # View app logs
pm2 logs myapp --err             # View only errors
pm2 monit                        # Monitor CPU/Memory
pm2 info myapp                   # Detailed info
pm2 save                         # Save current list
pm2 resurrect                    # Restore saved list
pm2 startup                      # Auto-start on boot
```

---

## Emergency Commands

### Kill All Node Processes
```bash
pm2 kill
pkill node
```

### Clear PM2 Logs
```bash
pm2 flush
```

### Restart Server
```bash
reboot
```

---

## URLs and Ports

- SSH Port: 22
- Bot runs locally (no open ports needed)
- WhatsApp: Connection via WebSocket

---

## Support Contacts

- Server IP: 91.239.208.94
- Bot Directory: /opt/payment-bot
- Logs: `pm2 logs payment-bot`

---

**Save this file for quick reference!**
