# Production Readiness Guide (No Docker)

This project is now structured for production using standard Linux deployment patterns (Gunicorn + Nginx + Systemd). All existing files remain untouched to ensure compatibility with your development environment.

## 1. Backend Production Configuration

### A. New Files Added:
- `backend/requirements_prod.txt`: Includes WhiteNoise, CORS headers, Sentry, and Gunicorn.
- `backend/core/settings_production.py`: Specialized settings for security, logging, and static files.
- `.env.production.example`: Template for environment variables.

### B. Deployment Steps:
1. **Set up Virtual Environment**:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements_prod.txt
   ```

2. **Configure Environment Variables**:
   Copy `.env.production.example` to your server as `.env` and fill in the values:
   ```bash
   cp .env.production.example .env
   # Edit .env with your real values
   ```

3. **Run Migrations & Collect Static**:
   Always use the production settings module:
   ```bash
   export DJANGO_SETTINGS_MODULE=core.settings_production
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```

4. **Serve with Gunicorn**:
   ```bash
   gunicorn --workers 3 --bind 0.0.0.0:8000 core.wsgi:application
   ```

## 2. Frontend Production Configuration

### A. Environment Variables:
Create a `.env.production` file in the `frontend` directory if you need environment-specific API endpoints. (Currently, it uses relative `/api/` paths which work automatically when served from the same domain).

### B. Build Process:
```bash
cd frontend
npm install
npm run build
```
This will generate a `dist/` folder.

## 3. Serving Both (Nginx)

In a non-Docker production environment, Nginx should serve the built frontend files and proxy API requests to Gunicorn.

**Example Nginx Configuration (`/etc/nginx/sites-available/studentportal`):**

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend Build Files
    location / {
        root /path/to/project/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Django Admin / AI endpoints
    location ~ ^/(admin|ai|static|media)/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 4. CI/CD Pipeline

The `.github/workflows/production.yml` file is now active. It will:
1. Run backend tests and linting on every push to `main`.
2. Install, lint, and build the frontend to ensure no breaking changes are pushed.
3. Provide a `frontend-dist` artifact in GitHub Actions for easy deployment manually or automatically.

---

### Important Checklist:
- [ ] Set `DEBUG=False` in your server's `.env`.
- [ ] Generate a secure random `SECRET_KEY`.
- [ ] Use a PostgreSQL database for the backend (highly recommended).
- [ ] Configure `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` to match your production domain.
- [ ] Set up Gunicorn as a systemd service to keep it running.
