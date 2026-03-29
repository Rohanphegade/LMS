# 🏗️ Ultimate AWS Deployment Guide: Detailed Step-by-Step

This guide is designed for a **Decoupled Architecture**: 
- **Frontend**: React (S3 + CloudFront) -> `students.simplesphere.in`
- **Backend API**: Django (EC2 + RDS) -> `students1.simplesphere.in`

---

## 🛡️ PHASE 0: Pre-Deployment & Safety Check (MUST DO)

### 1. Database Backup (Safety First)
Go to **AWS Console > RDS > Databases**. Select your PostgreSQL instance.
- **Action**: Click `Actions` > `Take Snapshot`.
- **Name**: `student-portal-backup-pre-react-migration`.
*This ensures your existing data is 100% safe even if you make a mistake.*

### 2. IAM User Credentials
You need an IAM user with `Programmatic Access` and the following policies:
- `AmazonS3FullAccess`
- `CloudFrontFullAccess`
*Keep your **Access Key ID** and **Secret Access Key** handy.*

---

## 🌎 PHASE 1: AWS Console Configuration (Manual)

### 1. S3 Buckets
- Create **Bucket A** (`student-portal-frontend`): Store React build.
- Create **Bucket B** (`student-portal-media`): Store user-uploaded student documents/certificates.

### 2. ACM SSL Certificates
- **IMPORTANT**: Change region to **N. Virginia (us-east-1)**.
- Request a certificate for `students.simplesphere.in`. 
- **Validation**: Use DNS validation (it will provide CNAMES to add to your Route 53 or domain provider).

### 3. CloudFront Distribution (Professional Routing)
This is the "Brain" that connects your frontend and backend.
- **Origin 1 (Frontend)**: Point to S3 Bucket A.
- **Origin 2 (Backend)**: Point to `students1.simplesphere.in` (Port 443).
- **Behaviors**:
  1. Default (*): Point to **Origin 1**.
  2. `/api/*`: Point to **Origin 2**. (Cache disabled, all headers/cookies allowed).
  3. `/ai/*`: Point to **Origin 2**. (Cache disabled, all headers/cookies allowed).

---

## 🖥️ PHASE 2: EC2 Server Preparation (Manual One-Time)

### 1. Folder Structure
The best practice is to keep your code in the `/home/ubuntu/` directory.
- `~/Student-Management-Portal/`: Your main root.
- `~/Student-Management-Portal/backend/`: Where the Django code lives.
- `~/Student-Management-Portal/media/`: (Backup local media if needed).

### 2. System Dependencies
SSH into your EC2 and run:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv nginx certbot python3-certbot-nginx
```

---

## ⚙️ PHASE 3: Full Stack Infrastructure (Nginx, Redis, Celery)

To handle the "Professional" requirements of this portal, we will set up the complete stack on your EC2.

### 1. Redis Installation (Option 1 - Professional)
Redis acts as the message broker between Django and your background workers.
*(Follow the yum/apt commands from the previous section if they work)*

### 🚀 1b. Skip Redis (Option 2 - RECOMMENDED FOR YOU)
If you cannot install Redis, you can skip it. Your portal will still work perfectly, but AI tasks will run slightly slower. 

**Add this to your `.env` on the EC2:**
```env
# Tells Django to run tasks immediately without Redis
CELERY_TASK_ALWAYS_EAGER=True
```
If you do this, you do **NOT** need to start the `celery` or `celerybeat` services.

### 2. Nginx Configuration (Advanced Proxy)
Replace `/etc/nginx/sites-available/studentportal` with this content:
```nginx
server {
    listen 80;
    server_name students1.simplesphere.in;

    # API and Admin Traffic
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Optional: Serve backend static files directly if needed
    location /static/ {
        alias /home/ubuntu/Student-Management-Portal/backend/staticfiles/;
    }
}
```
Run `sudo ln -s /etc/nginx/sites-available/studentportal /etc/nginx/sites-enabled/` if you haven't already.

### 3. Celery Worker (Background Tasks)
Create `sudo nano /etc/systemd/system/celery.service`:
```ini
[Unit]
Description=Celery Service
After=network.target redis-server.service

[Service]
Type=forking
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/Student-Management-Portal/backend
Environment="DJANGO_SETTINGS_MODULE=core.settings"
ExecStart=/home/ubuntu/Student-Management-Portal/backend/venv/bin/celery -A core multi start worker \
    --pidfile=/run/celery/%n.pid \
    --logfile=/var/log/celery/%n.log --loglevel=INFO
ExecStop=/home/ubuntu/Student-Management-Portal/backend/venv/bin/celery multi stopwait worker \
    --pidfile=/run/celery/%n.pid
ExecReload=/home/ubuntu/Student-Management-Portal/backend/venv/bin/celery multi restart worker \
    --pidfile=/run/celery/%n.pid \
    --logfile=/var/log/celery/%n.log --loglevel=INFO

[Install]
WantedBy=multi-user.target
```

### 4. Celery Beat (Scheduled Tasks)
Create `sudo nano /etc/systemd/system/celerybeat.service`:
```ini
[Unit]
Description=Celery Beat Service
After=network.target redis-server.service

[Service]
Type=simple
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/Student-Management-Portal/backend
Environment="DJANGO_SETTINGS_MODULE=core.settings"
ExecStart=/home/ubuntu/Student-Management-Portal/backend/venv/bin/celery -A core beat \
    --pidfile=/run/celery/beat.pid \
    --logfile=/var/log/celery/beat.log --loglevel=INFO
Restart=always

[Install]
WantedBy=multi-user.target
```

---

## 🛠️ PHASE 4: Gunicorn Setup
(Follow the previous socket/service setup for Gunicorn in Phase 3)

### 5. Start and Enable All Services
```bash
# Create log and run directories
sudo mkdir -p /var/log/celery /run/celery
sudo chown ubuntu:www-data /var/log/celery /run/celery

# Reload and Start
sudo systemctl daemon-reload
sudo systemctl enable gunicorn.socket gunicorn.service redis-server celery celerybeat nginx
sudo systemctl start gunicorn.socket gunicorn.service nginx redis-server celery celerybeat
```

### 1. The `.env` File (Manual Creation on EC2)
You should **NEVER** upload your `.env` to GitHub. Create it manually on the EC2:
```bash
nano /home/ubuntu/Student-Management-Portal/backend/.env
```
**Contents to add (Production Values):**
```env
DEBUG=False
SECRET_KEY=Generating-Your-Secret-Key
ALLOWED_HOSTS=students1.simplesphere.in
DB_NAME=your_rds_db_name
DB_USER=your_rds_db_user
DB_PASSWORD=your_rds_db_password
DB_HOST=your-rds-endpoint.aws.com
DB_PORT=5432
USE_S3=True
SENTRY_DSN=your-dsn
```

---

## 🤖 PHASE 5: Automated GitHub Actions CI/CD

Now that the server is "Prepped," the **GitHub Actions** (`deploy.yml`) will handle the rest of the file updates automatically every time you push code.

### Required GitHub Secrets:
Go to your **GitHub Repo > Settings > Secrets and Variables > Actions** and add:
- `EC2_HOST`: `students1.simplesphere.in`
- `EC2_USER`: `ubuntu`
- `EC2_SSH_KEY`: Content of your `.pem` private key.
- `AWS_ACCESS_KEY_ID` & `AWS_SECRET_ACCESS_KEY`.
- `AWS_FRONTEND_BUCKET_NAME`: `student-portal-frontend`.
- `AWS_CLOUDFRONT_ID`: The ID from your CloudFront distribution console.

---

## 🔍 FINAL MANUAL CHECKS (The "Quality Control" List)

1. **[ ] SSL Active**: Visit `https://students1.simplesphere.in/api/auth/me/`. You should see a "Not Found" or "Unauthorized" but with a **🔒 Green Padlock**.
2. **[ ] S3 Media Check**: Upload a test document in the app. Check **Bucket B** (`student-portal-media`) to see if the file appeared there.
3. **[ ] Routing Check**: Visiting `students.simplesphere.in/settings` should load the React page, but it should successfully pull your user data from the backend.
4. **[ ] Cache Invalidation**: If you push a code change and don't see it, run a manual invalidation in CloudFront for `/*`.
