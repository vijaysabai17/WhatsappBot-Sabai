# Troubleshooting: Invalid JWT Signature Error

## Problem
Getting error: `invalid_grant: Invalid JWT Signature` when trying to access Google Sheets.

## Root Cause
The service account (`payment-bot@peak-comfort-487313-t1.iam.gserviceaccount.com`) either:
- Has been disabled/deleted in Google Cloud Console
- Has an invalid/expired private key

## Solution: Regenerate Service Account Key

### Step 1: Go to Google Cloud Console
https://console.cloud.google.com/iam-admin/serviceaccounts?project=peak-comfort-487313-t1

### Step 2: Find Your Service Account
Look for: `payment-bot@peak-comfort-487313-t1.iam.gserviceaccount.com`

### Step 3: Check if it's Enabled
- If **disabled**: Click on it and enable it
- If **doesn't exist**: You need to create a new service account

### Step 4: Create New Key
1. Click on the service account email
2. Go to the **"KEYS"** tab
3. Click **"ADD KEY" → "Create new key"**
4. Choose **JSON** format
5. Click **"CREATE"**
6. A new `service-account.json` file will download

### Step 5: Replace Old Credentials
1. **Backup old file**:
   ```powershell
   mv credentials/service-account.json credentials/service-account-old.json
   ```

2. **Move new downloaded file**:
   - Copy the downloaded JSON file to: `credentials/service-account.json`

3. **Test again**:
   ```powershell
   npm run test:sheets
   ```

### Step 6: Share Google Sheet
Don't forget to share your Google Sheet with the service account email!
1. Open sheet: https://docs.google.com/spreadsheets/d/1VRd6DrLbUroRE3-i1JTTNj1wppaKvJLou8hmfpTKy-M/edit
2. Click "Share"
3. Add: `payment-bot@peak-comfort-487313-t1.iam.gserviceaccount.com`
4. Set permission: "Viewer" or "Editor"
5. Click "Send"

## Alternative: Create New Service Account

If the service account doesn't exist, create a new one:

1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click **"+ CREATE SERVICE ACCOUNT"**
3. Service account name: `payment-bot`
4. Click **"CREATE AND CONTINUE"**
5. Grant role: **"Viewer"** (optional, not needed for sheets)
6. Click **"DONE"**
7. Click on the new service account
8. Go to **KEYS** tab
9. **ADD KEY → Create new key → JSON**
10. Save as `service-account.json` in `credentials/` folder
