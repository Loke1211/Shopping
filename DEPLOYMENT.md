# 🚀 Deployment Guide: Deploying ShopEasy on AWS EC2 with Docker

This guide walks you through deploying the **ShopEasy E-Commerce Platform** on an **AWS EC2** instance using **Docker** and **Docker Compose**.

---

## 📋 Prerequisites
- An active **AWS Account**
- **Git** installed on your local machine
- Basic understanding of SSH terminal commands

---

## Step 1: Launch an AWS EC2 Instance

1. Log in to your [AWS Management Console](https://aws.amazon.com/console/) and navigate to **EC2**.
2. Click **Launch Instance**.
3. **Name**: `ShopEasy-Server`
4. **AMI (OS)**: Select **Ubuntu 22.04 LTS** (or Amazon Linux 2023).
5. **Instance Type**: Select `t2.micro` (Free tier) or `t3.small` (recommended for faster builds).
6. **Key Pair**: Select an existing key pair or create a new `.pem` key pair (e.g., `shopeasy-key.pem`) and download it.
7. **Network Settings (Security Group Rules)**:
   - Allow **SSH** (Port `22`) from your IP.
   - Allow **HTTP** (Port `80`) from Anywhere (`0.0.0.0/0`).
   - Allow **HTTPS** (Port `443`) from Anywhere (`0.0.0.0/0`).
   - Allow **Custom TCP** (Port `3000`) from Anywhere (`0.0.0.0/0`).
8. **Storage**: 15 GB – 20 GB gp3 storage.
9. Click **Launch Instance**.

---

## Step 2: Connect to your EC2 Instance via SSH

Open your local terminal and connect to your EC2 public IP:

```bash
chmod 400 shopeasy-key.pem
ssh -i "shopeasy-key.pem" ubuntu@<YOUR_EC2_PUBLIC_IP>
```

---

## Step 3: Install Docker & Docker Compose on EC2

Run the following commands on your EC2 instance to install Docker:

```bash
# Update package index
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install -y docker.io docker-compose-plugin

# Enable and start Docker service
sudo systemctl enable --now docker

# Add your user to the docker group (so you don't need 'sudo' for docker commands)
sudo usermod -aG docker $USER

# Apply group membership changes
newgrp docker
```

Verify Docker installation:
```bash
docker --version
docker compose version
```

---

## Step 4: Clone or Transfer Project Files to EC2

### Option A: Using Git (Recommended)
Push your code repository to GitHub/GitLab, then clone it on EC2:
```bash
git clone https://github.com/your-username/shopeasy-app.git
cd shopeasy-app
```

### Option B: Transferring Files directly via SCP
From your local project directory:
```bash
scp -i "shopeasy-key.pem" -r ./* ubuntu@<YOUR_EC2_PUBLIC_IP>:/home/ubuntu/shopeasy-app/
```

---

## Step 5: Build and Run with Docker / Docker Compose

Navigate to the project root directory on EC2 and start the application:

### Using Docker Compose (Simplest Method):
```bash
# Build and run container in detached (background) mode
docker compose up -d --build
```

### Or using Docker CLI directly:
```bash
# 1. Build Docker image
docker build -t shopeasy-app .

# 2. Run Docker container mapping port 80 & 3000
docker run -d \
  --name shopeasy-store \
  --restart always \
  -p 80:3000 \
  -p 3000:3000 \
  shopeasy-app
```

---

## Step 6: Verify Deployment

1. Check running container status:
```bash
docker ps
```
2. Test health check endpoint:
```bash
curl http://localhost:3000/api/health
```
3. Open your browser and navigate to:
```
http://<YOUR_EC2_PUBLIC_IP>
```
or
```
http://<YOUR_EC2_PUBLIC_IP>:3000
```

---

## 🔒 Step 7: (Optional) Setup SSL / HTTPS with Nginx & Let's Encrypt

If you have a custom domain pointing to your EC2 Elastic IP:

1. Install Nginx and Certbot on EC2:
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

2. Configure Nginx reverse proxy (`/etc/nginx/sites-available/shopeasy`):
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

3. Enable configuration and test:
```bash
sudo ln -s /etc/nginx/sites-available/shopeasy /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

4. Obtain free SSL certificate:
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🛠️ Useful Management Commands

- **View live container logs**:
  ```bash
  docker logs -f shopeasy-store
  ```
- **Stop application**:
  ```bash
  docker compose down
  ```
- **Restart application**:
  ```bash
  docker compose restart
  ```
- **Rebuild after updates**:
  ```bash
  git pull
  docker compose up -d --build
  ```
