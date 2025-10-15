# Future11 Deployment Guide - DigitalOcean + Cloudflare

## Prerequisites
- DigitalOcean account (sign up at digitalocean.com)
- Domain name (optional but recommended)
- Cloudflare account (free - cloudflare.com)

---

## Step 1: Create DigitalOcean Droplet

1. **Login to DigitalOcean** → Click "Create" → "Droplets"

2. **Choose Configuration:**
   - **Image:** Ubuntu 22.04 LTS
   - **Plan:** Basic ($6/month)
   - **CPU:** Regular Intel - $6/mo (1GB RAM, 25GB SSD)
   - **Datacenter:** Choose closest to your users
   - **Authentication:** SSH Key (recommended) or Password
   - **Hostname:** future11-server

3. **Create Droplet** → Wait 1-2 minutes for setup

4. **Note your Droplet IP:** (e.g., 123.45.67.89)

---

## Step 2: Connect to Server

```bash
# Replace YOUR_DROPLET_IP with actual IP
ssh root@YOUR_DROPLET_IP
```

---

## Step 3: Server Setup

```bash
# Update system
apt update && apt upgrade -y

# Install required packages
apt install -y python3-pip python3-venv nginx mongodb certbot python3-certbot-nginx nodejs npm git curl

# Install Yarn
npm install -g yarn

# Install PM2 (process manager)
npm install -g pm2

# Start MongoDB
systemctl start mongodb
systemctl enable mongodb
```

---

## Step 4: Upload Your Code

**Option A: Using Git (Recommended)**
```bash
# If you have your code in GitHub
cd /var/www
git clone YOUR_GITHUB_REPO_URL future11
cd future11
```

**Option B: Manual Upload**
```bash
# On your local machine, compress your code
tar -czf future11.tar.gz /app/backend /app/frontend

# Upload to server
scp future11.tar.gz root@YOUR_DROPLET_IP:/var/www/

# On server, extract
cd /var/www
tar -xzf future11.tar.gz
mv app future11
```

---

## Step 5: Setup Backend

```bash
cd /var/www/future11/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create production .env file
cat > .env << EOF
MONGO_URL=mongodb://localhost:27017/
DB_NAME=future11_prod
JWT_SECRET_KEY=CHANGE_THIS_TO_RANDOM_SECRET_KEY_$(openssl rand -hex 32)
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
EOF

# Test backend
python -c "from server import app; print('Backend OK')"
```

---

## Step 6: Setup Frontend

```bash
cd /var/www/future11/frontend

# Install dependencies
yarn install

# Create production .env
cat > .env << EOF
REACT_APP_BACKEND_URL=https://yourdomain.com
EOF

# Build for production
yarn build
# This creates an optimized build in /var/www/future11/frontend/build
```

---

## Step 7: Configure Nginx

```bash
# Create Nginx configuration
cat > /etc/nginx/sites-available/future11 << 'EOF'
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend (React build)
    location / {
        root /var/www/future11/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/future11 /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# Test configuration
nginx -t

# Restart Nginx
systemctl restart nginx
```

---

## Step 8: Run Backend with PM2

```bash
cd /var/www/future11/backend

# Create PM2 startup script
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'future11-backend',
    script: 'venv/bin/uvicorn',
    args: 'server:app --host 0.0.0.0 --port 8001',
    cwd: '/var/www/future11/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
}
EOF

# Start backend
pm2 start ecosystem.config.js

# Make PM2 start on boot
pm2 startup
pm2 save
```

---

## Step 9: Setup Domain (Cloudflare)

1. **Add Domain to Cloudflare:**
   - Login to Cloudflare → Add a Site
   - Enter your domain → Follow DNS setup

2. **Update DNS Records:**
   ```
   Type: A
   Name: @
   Content: YOUR_DROPLET_IP
   Proxy: ON (orange cloud)

   Type: A
   Name: www
   Content: YOUR_DROPLET_IP
   Proxy: ON (orange cloud)
   ```

3. **SSL Settings in Cloudflare:**
   - Go to SSL/TLS → Overview
   - Set to "Full" or "Full (strict)"

4. **Wait 5-10 minutes** for DNS propagation

---

## Step 10: Test Deployment

```bash
# Check backend
curl http://localhost:8001/api/

# Check PM2 status
pm2 status

# Check Nginx
systemctl status nginx

# View backend logs
pm2 logs future11-backend
```

**Visit your domain:** https://yourdomain.com

---

## Step 11: Initialize Database

```bash
# Run seed script
cd /var/www/future11/backend
source venv/bin/activate
python seed_db.py

# Create admin user
python make_admin.py YOUR_PHONE_NUMBER
```

---

## Maintenance Commands

```bash
# Restart backend
pm2 restart future11-backend

# View logs
pm2 logs future11-backend

# Update code (if using Git)
cd /var/www/future11
git pull
cd backend && source venv/bin/activate && pip install -r requirements.txt
cd ../frontend && yarn install && yarn build
pm2 restart future11-backend
systemctl reload nginx

# Check disk space
df -h

# Check memory
free -h

# MongoDB backup
mongodump --out /backups/$(date +%Y%m%d)
```

---

## Security Checklist

✅ Change MongoDB default port or add authentication
✅ Setup firewall (UFW)
✅ Use strong JWT secret key
✅ Enable Cloudflare DDoS protection
✅ Regular backups of MongoDB
✅ Keep system updated: `apt update && apt upgrade`

---

## Estimated Costs

- **DigitalOcean Droplet:** $6/month
- **Domain Name:** $10-15/year
- **Cloudflare:** FREE
- **Total:** ~$6-7/month

---

## Troubleshooting

**Backend not starting:**
```bash
cd /var/www/future11/backend
source venv/bin/activate
python server.py
# Check error messages
```

**Frontend not loading:**
```bash
# Check Nginx logs
tail -f /var/log/nginx/error.log

# Rebuild frontend
cd /var/www/future11/frontend
yarn build
```

**Database connection error:**
```bash
# Check MongoDB status
systemctl status mongodb

# Restart MongoDB
systemctl restart mongodb
```

---

## Need Help?

Common issues and solutions at the end of deployment.

Your app will be live at: **https://yourdomain.com**

Users can access it from any browser on mobile or desktop!
