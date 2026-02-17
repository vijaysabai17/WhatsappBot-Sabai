# WhatsApp Payment Report Bot 💰

A fully automated WhatsApp bot that tracks expense messages in group chats, stores them in Google Sheets, and sends daily summary reports. Perfect for managing shared expenses with roommates, friends, or teams!

![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-linux%20%7C%20windows-lightgrey)

## ✨ Features

- 🤖 **Automated Expense Tracking**: Listens to payment messages in WhatsApp groups
- 📊 **Google Sheets Integration**: Automatically logs expenses to Google Sheets
- 📅 **Daily Reports**: Sends scheduled summary reports to your WhatsApp group
- 💾 **Local Database**: SQLite database for reliable data storage
- 🔄 **Real-time Processing**: Processes expenses as they're sent
- 📝 **Detailed Logging**: Comprehensive logging for debugging and monitoring
- 🚀 **Easy Deployment**: Ready-to-deploy scripts for Ubuntu servers
- 🔐 **Secure**: Credentials and sensitive data protected with .gitignore

## 📋 Prerequisites

- Node.js 18 or higher
- WhatsApp account
- Google Cloud Project with Sheets API enabled
- Google Service Account credentials
- Ubuntu Linux server (for deployment)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/vijaysabai17/WhatsappBot-Sabai.git
cd WhatsappBot-Sabai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create a `.env` file:

```env
# Google Sheets
GOOGLE_SHEET_ID=your_google_sheet_id_here

# WhatsApp
WHATSAPP_GROUP_JID=120363XXXXXXXXX@g.us

# Scheduling
CRON_SCHEDULE=0 9 * * *
TIMEZONE=Asia/Kolkata

# Logging
LOG_LEVEL=info
```

### 4. Add Google Credentials

Place your Google service account JSON file in:
```
credentials/service-account.json
```

### 5. Run the Bot

```bash
npm start
```

On first run, scan the QR code with WhatsApp to authenticate.

## 🖥️ Server Deployment

### For Ubuntu/Linux Servers

We provide comprehensive deployment guides and scripts:

#### Quick Deploy from Windows

```cmd
quick-deploy-windows.bat
```

This will automatically transfer all files to your server.

#### Manual Deployment

See detailed guides:
- **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Complete step-by-step deployment instructions
- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Simple checklist to follow
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick command reference

#### On the Server

```bash
# Transfer files to /opt/payment-bot
cd /opt/payment-bot

# Run deployment script
bash deploy.sh

# First-time WhatsApp setup
npm start
# Scan QR code, then Ctrl+C

# Start with PM2 (process manager)
pm2 start src/index.js --name payment-bot
pm2 save
pm2 startup
```

## 📁 Project Structure

```
├── src/
│   ├── index.js              # Main entry point
│   ├── config.js             # Configuration loader
│   ├── db/
│   │   └── init.js           # Database initialization
│   ├── expenses/
│   │   ├── listener.js       # WhatsApp message listener
│   │   └── parser.js         # Expense message parser
│   ├── scheduler/
│   │   └── index.js          # Daily report scheduler
│   ├── sheets/
│   │   └── client.js         # Google Sheets integration
│   ├── whatsapp/
│   │   └── client.js         # WhatsApp client setup
│   └── utils/
│       └── logger.js         # Logging utility
├── scripts/
│   ├── manual-report.js      # Send manual report
│   ├── view-expenses.js      # View stored expenses
│   └── check-credentials.js  # Verify Google credentials
├── deploy.sh                 # Server deployment script
├── quick-deploy-windows.bat  # Windows deployment helper
├── update-bot.sh             # Update deployed bot
├── check-server.sh           # Server readiness check
└── .env.example              # Environment template
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `GOOGLE_SHEET_ID` | Your Google Sheet ID | `1abc...xyz` |
| `WHATSAPP_GROUP_JID` | WhatsApp group JID | `120363XXX@g.us` |
| `CRON_SCHEDULE` | Daily report time (cron format) | `0 9 * * *` (9 AM) |
| `TIMEZONE` | Your timezone | `Asia/Kolkata` |
| `LOG_LEVEL` | Logging level | `info` |

### Getting WhatsApp Group JID

1. Add bot to group
2. Bot logs will show group JIDs when it starts
3. Copy the correct JID to `.env`

### Setting Up Google Sheets

1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create a Service Account
4. Download credentials JSON
5. Share your Google Sheet with service account email

## 📊 Usage

### Expense Message Format

The bot recognizes messages like:
- "Paid 500 for groceries"
- "Spent 1200 on electricity bill"
- "₹350 for lunch"

It extracts:
- Amount
- Description
- Payer (WhatsApp user)
- Timestamp

### Manual Commands

```bash
# Send manual report
node scripts/manual-report.js

# View stored expenses
node scripts/view-expenses.js

# Check Google credentials
node scripts/check-credentials.js
```

## 🔍 Monitoring

### View Live Logs

```bash
pm2 logs payment-bot
```

### Check Bot Status

```bash
pm2 status
```

### Restart Bot

```bash
pm2 restart payment-bot
```

## 🐛 Troubleshooting

See detailed troubleshooting guides:
- **[TROUBLESHOOTING_DETAILED.md](TROUBLESHOOTING_DETAILED.md)** - Comprehensive troubleshooting
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick fixes

### Common Issues

**QR Code Not Appearing?**
```bash
rm -rf auth_info_baileys
npm start
```

**Bot Not Responding?**
```bash
pm2 restart payment-bot
```

**Google Sheets Error?**
- Verify service account email has access to sheet
- Check GOOGLE_SHEET_ID in .env
- Ensure Google Sheets API is enabled

## 🔄 Updating

### On Server

```bash
cd /opt/payment-bot
bash update-bot.sh
```

### From Windows

```bash
scp -r src scripts root@YOUR_SERVER_IP:/opt/payment-bot/
ssh root@YOUR_SERVER_IP "cd /opt/payment-bot && pm2 restart payment-bot"
```

## 🔒 Security

- ✅ Credentials excluded from git (.gitignore)
- ✅ Environment variables for sensitive data
- ✅ Firewall configuration included
- ✅ Service account authentication (not user OAuth)
- ⚠️ Keep `.env` and `credentials/` secure
- ⚠️ Use SSH keys instead of passwords for server access

## 📦 Dependencies

- **@whiskeysockets/baileys** - WhatsApp Web API
- **googleapis** - Google Sheets integration
- **better-sqlite3** - SQLite database
- **node-cron** - Job scheduling
- **winston** - Logging
- **dotenv** - Environment configuration

## 🛠️ Development

### Local Development

```bash
npm install
cp .env.example .env
# Edit .env with your values
npm start
```

### Testing

```bash
# Test Google Sheets connection
node scripts/check-credentials.js

# Send test report
node scripts/manual-report.js

# View database
node scripts/view-expenses.js
```

## 📝 Deployment Scripts

| Script | Purpose |
|--------|---------|
| `deploy.sh` | Full server setup (run on Ubuntu) |
| `quick-deploy-windows.bat` | Transfer files from Windows |
| `update-bot.sh` | Update running bot on server |
| `check-server.sh` | Verify server prerequisites |

## 📚 Documentation

- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Complete deployment walkthrough
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Step-by-step checklist
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Command cheat sheet
- [TROUBLESHOOTING_DETAILED.md](TROUBLESHOOTING_DETAILED.md) - Detailed troubleshooting

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Vijay Sabai**
- GitHub: [@vijaysabai17](https://github.com/vijaysabai17)
- Repository: [WhatsappBot-Sabai](https://github.com/vijaysabai17/WhatsappBot-Sabai)

## 🙏 Acknowledgments

- Built with [Baileys](https://github.com/WhiskeySockets/Baileys) - WhatsApp Web API
- Inspired by the need for simple expense tracking in group chats

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on [GitHub](https://github.com/vijaysabai17/WhatsappBot-Sabai/issues)
- Check [TROUBLESHOOTING_DETAILED.md](TROUBLESHOOTING_DETAILED.md)

---

**⭐ If you find this project useful, please star the repository!**

---

## 🎯 Roadmap

- [ ] Web dashboard for expense viewing
- [ ] Multiple currency support
- [ ] Monthly summary reports
- [ ] Export to CSV/Excel
- [ ] Custom expense categories
- [ ] Multi-language support
- [ ] Docker container support
- [ ] Expense splitting calculations

---

Made with ❤️ for hassle-free expense tracking
