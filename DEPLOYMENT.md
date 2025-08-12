# 🚀 WooNuxt Production Deployment Guide

## 📋 Overview

This document covers the complete deployment process for the WooNuxt e-commerce application (WooCommerce + Nuxt.js) on Ubuntu server.

**Architecture:**
- **Frontend**: Nuxt.js (port 3000)
- **Backend**: WordPress/WooCommerce (port 8080) 
- **Database**: MySQL + Redis cache
- **Web Server**: Nginx reverse proxy with SSL
- **Process Manager**: PM2

## 🏗️ Server Structure

```
/root/
├── fe/                    # Frontend (Nuxt.js application)
│   ├── woonuxt_base/     # Nuxt app directory
│   ├── package.json       # Frontend dependencies
│   └── ecosystem.config.js # PM2 configuration
├── DEwebapp/             # Backup files
│   ├── backup.sql        # Database backup
│   └── wp-content-backup.tar.gz # WordPress content
├── docker-compose.yml    # Docker orchestration
├── docker.env           # Production environment
├── nginx/               # Nginx configurations
└── Dockerfile.apache    # WordPress container build
```

## 🔧 Prerequisites

### Server Requirements
- Ubuntu 20.04+ server
- Domain pointing to server IP
- SSH access with root privileges

### Local Requirements
- Docker Desktop (for local development)
- SSH key setup for passwordless access

## 📦 Installation Steps

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Install Nginx, Certbot, Node.js
sudo apt install nginx certbot python3-certbot-nginx git -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Start Docker service
systemctl start docker
systemctl enable docker
```

### 2. SSH Key Setup (One-time)

```bash
# On Windows machine
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"
# Press Enter for defaults, add passphrase if desired

# Copy public key to server
ssh-copy-id root@your-domain.com

# Test connection (should work without password)
ssh root@your-domain.com
```

### 3. Project Deployment

```bash
# Create project structure
mkdir -p /root/DEwebapp
cd /root

# Clone repository
git clone git@github.com:nazeemK/de-webapp.git fe

# Copy Docker files to root
cp fe/docker-compose.yml .
cp fe/docker.env.example .
cp fe/Dockerfile.apache .
cp fe/apache2.conf .
cp fe/ports.conf .
cp fe/wp-config-cors.php .
cp fe/uploads.ini .

# Create .htaccess if missing
cat > .htaccess << 'EOF'
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
EOF
```

### 4. Environment Configuration

```bash
# Create production environment
cp docker.env.example docker.env
nano docker.env
```

**Production Environment Variables:**
```bash
GQL_HOST=https://yourdomain.com/graphql
APP_HOST=https://yourdomain.com
NUXT_IMAGE_DOMAINS=yourdomain.com
PRIMARY_COLOR=#7F54B2
```

### 5. Database & Content Import

```bash
# Start Docker containers
docker-compose up -d

# Import database backup
docker-compose exec -T db mysql -u wordpress -pwordpress wordpress < DEwebapp/backup-clean.sql

# Import WordPress content
docker-compose exec wordpress rm -rf /var/www/html/wp-content
docker-compose cp DEwebapp/wp-content-backup.tar.gz wordpress:/tmp/
docker-compose exec wordpress tar -xzf /tmp/wp-content-backup.tar.gz --strip-components=3 -C /var/www/html/
docker-compose exec wordpress chown -R www-data:www-data /var/www/html/wp-content

# Update WordPress URLs
docker-compose exec db mysql -u wordpress -pwordpress wordpress -e "
UPDATE wp_options SET option_value = 'https://yourdomain.com' WHERE option_name = 'home';
UPDATE wp_options SET option_value = 'https://yourdomain.com' WHERE option_name = 'siteurl';
"
```

### 6. Nginx Configuration

```bash
# Create nginx configuration
cat > /etc/nginx/sites-available/yourdomain.com << 'EOF'
# Upstream servers
upstream nuxt_backend {
    server 127.0.0.1:3000;
    keepalive 32;
}

upstream wordpress_backend {
    server 127.0.0.1:8080;
    keepalive 32;
}

# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

# HTTP server - redirect to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS server - main configuration
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration (managed by Certbot)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript;

    # Client max body size
    client_max_body_size 100M;

    # Frontend (Nuxt.js)
    location / {
        proxy_pass http://nuxt_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # WordPress Admin
    location /wp-admin {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://wordpress_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # GraphQL API
    location /graphql {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://wordpress_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WordPress REST API
    location /wp-json {
        proxy_pass http://wordpress_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WordPress uploads
    location /wp-content/uploads {
        expires 1y;
        add_header Cache-Control "public, immutable";
        proxy_pass http://wordpress_backend;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }

    location ~ \.(htaccess|htpasswd|ini|log|sh|sql|conf)$ {
        deny all;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test and start nginx
nginx -t
systemctl restart nginx
```

### 7. SSL Certificate

```bash
# Get SSL certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 8. Frontend Deployment

```bash
# Navigate to frontend directory
cd /root/fe/

# Install dependencies
npm install

# Build for production
npm run build

# Install PM2
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'woonuxt-frontend',
    cwd: '/root/fe',
    script: 'npm',
    args: 'run preview',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      GQL_HOST: 'http://localhost:8080/graphql',
      APP_HOST: 'https://yourdomain.com'
    }
  }]
}
EOF

# Start frontend with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🔄 Backup & Restore

### Creating Backups

```bash
# Database backup
docker-compose exec -T db mysqldump --single-transaction --routines --triggers --no-tablespaces --default-character-set=utf8mb4 -u wordpress -pwordpress wordpress > backup.sql

# WordPress content backup
docker-compose exec wordpress tar -czf /tmp/wp-content.tar.gz /var/www/html/wp-content
docker-compose cp wordpress:/tmp/wp-content.tar.gz ./wp-content-backup.tar.gz
```

### Restoring Backups

```bash
# Import database
docker-compose exec -T db mysql -u wordpress -pwordpress wordpress < backup.sql

# Import WordPress content
docker-compose exec wordpress rm -rf /var/www/html/wp-content
docker-compose cp wp-content-backup.tar.gz wordpress:/tmp/
docker-compose exec wordpress tar -xzf /tmp/wp-content-backup.tar.gz --strip-components=3 -C /var/www/html/
docker-compose exec wordpress chown -R www-data:www-data /var/www/html/wp-content
```

### Automated Backups (GitHub Actions)

- **Workflow file**: `.github/workflows/backup.yml`
- **Schedule**: Daily at 02:00 UTC (cron: `'0 2 * * *'`); also supports manual runs
- **Server location**: Backups are stored under `/root/backups/`

What the workflow does on the server (via SSH):
- Creates a timestamped directory: `/root/backups/YYYYMMDD_HHMMSS`
- Dumps MySQL with safe flags to `backup.sql`
- Archives WordPress content (`/var/www/html/wp-content`) to `wp-content-backup.tar.gz`
- Creates a consolidated tarball alongside the folder: `/root/backups/YYYYMMDD_HHMMSS_backup.tar.gz`
- Cleans up backups older than 7 days

Restore (using these backups):
- Pick a timestamp under `/root/backups/` and use the files from that folder:
  - Database: `backup.sql`
  - Content: `wp-content-backup.tar.gz`
- Follow the steps in “Restoring Backups” above (replace the filenames/paths with the chosen timestamped ones).

Run a backup manually:
- In GitHub → Actions → select "Daily Backup" → "Run workflow".

Required GitHub Secrets (Repository → Settings → Secrets and variables → Actions):
- **`HOST`**: your server hostname/IP
- **`USERNAME`**: SSH user (e.g., `root`)
- **`PRIVATE_KEY`**: the private SSH key contents used for server access

Change schedule or retention:
- Edit `.github/workflows/backup.yml` (cron line and the cleanup commands).

## 🛠️ Maintenance Commands

### Service Management

```bash
# Check all services
docker-compose ps
pm2 status
systemctl status nginx

# Restart services
docker-compose restart
pm2 restart woonuxt-frontend
systemctl restart nginx

# View logs
docker-compose logs -f
pm2 logs woonuxt-frontend
tail -f /var/log/nginx/access.log
```

### Updates

```bash
# Update frontend
cd /root/fe/
git pull origin main
npm install
npm run build
pm2 restart woonuxt-frontend

# Update backend (if WordPress files are version controlled)
docker-compose down
docker-compose up -d --build
```

## 🔍 Troubleshooting

### Common Issues

1. **Redirect Loop**: Check nginx configuration for duplicate server blocks
2. **Database Connection**: Verify Docker containers are running
3. **SSL Issues**: Check certificate expiration with `certbot certificates`
4. **Frontend Not Loading**: Check PM2 status and logs

### Health Checks

```bash
# Test endpoints
curl -I https://yourdomain.com
curl -I https://yourdomain.com/wp-admin
curl -I https://yourdomain.com/graphql

# Check container health
docker-compose exec wordpress wp core version --allow-root
docker-compose exec db mysql -u wordpress -pwordpress -e "SELECT 1;"
```

## 📊 Monitoring

### Performance Monitoring

```bash
# System resources
htop
docker stats

# Application metrics
pm2 monit
docker-compose logs --tail=100
```

### Log Locations

- **Nginx**: `/var/log/nginx/`
- **Docker**: `docker-compose logs`
- **PM2**: `pm2 logs`
- **WordPress**: `/var/www/html/wp-content/debug.log`

## 🔐 Security Checklist

- [ ] SSL certificates installed and auto-renewing
- [ ] Firewall configured (UFW)
- [ ] Strong database passwords
- [ ] WordPress security plugins installed
- [ ] Regular backups scheduled
- [ ] Nginx security headers configured
- [ ] Rate limiting enabled

## 📞 Support Information

**Server Details:**
- **Domain**: yourdomain.com
- **Server IP**: [Your Server IP]
- **SSH Access**: `ssh root@yourdomain.com`

**Application URLs:**
- **Frontend**: https://yourdomain.com
- **WordPress Admin**: https://yourdomain.com/wp-admin
- **GraphQL API**: https://yourdomain.com/graphql

**Contact**: [Your Contact Information]

---

**Last Updated**: August 5, 2025  
**Deployed By**: Khodabux A. Nazeem  
**Version**: DEwebapp v1.0 