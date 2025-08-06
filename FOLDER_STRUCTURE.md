# 🗂️ WooNuxt Project Folder Structure

## 📱 LOCAL (Windows)
```
C:\Users\NAZEEM\Documents\Projects\wNuxt\woonuxt\
├── woonuxt_base/                    # 🎯 MAIN NUXT APP
│   ├── package.json                 # ✅ HAS BUILD SCRIPTS
│   ├── nuxt.config.ts
│   ├── app/
│   │   ├── app.vue
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   ├── .nuxt/                       # Build cache
│   └── .output/                     # Build output
├── docker-compose.yml               # Docker config
├── package.json                     # ❌ NO BUILD SCRIPTS (just deps)
├── nginx.conf
├── Dockerfile.apache
└── other docker files...
```

## 🖥️ LIVE SERVER (Ubuntu)
```
/root/
├── fe/                              # 🎯 CLONED REPO
│   ├── woonuxt_base/               # 🎯 MAIN NUXT APP  
│   │   ├── package.json            # ✅ HAS BUILD SCRIPTS
│   │   ├── app/
│   │   ├── .nuxt/                  # Build cache
│   │   └── .output/                # Build output
│   ├── package.json                # ❌ NO BUILD SCRIPTS
│   ├── docker-compose.yml
│   └── ecosystem.config.js         # PM2 config
├── docker-compose.yml              # Docker orchestration
├── docker.env                      # Production env
└── DEwebapp/                       # Backup files
    ├── backup.sql
    └── wp-content-backup.tar.gz
```

## 🔧 CORRECT COMMANDS

### BUILD COMMANDS:
```bash
# ❌ WRONG: cd /root/fe && npm run build
# ✅ CORRECT:
cd /root/fe/woonuxt_base
npm run build
```

### PM2 CONFIG:
```javascript
// ecosystem.config.js should point to:
cwd: '/root/fe/woonuxt_base'  // ✅ WHERE PACKAGE.JSON IS
```

### CI/CD SHOULD:
```bash
cd /root/fe
git pull...
cd woonuxt_base              # ✅ GO TO NUXT APP
npm install
npm run build
cd ..
pm2 restart...
```

## 🚨 KEY POINTS:
- **BUILD SCRIPTS**: Only in `/woonuxt_base/package.json`
- **WORKING DIR**: Always `cd woonuxt_base` before npm commands
- **PM2 CWD**: Must point to `/root/fe/woonuxt_base`
- **BUILD OUTPUT**: `.output/` in woonuxt_base directory