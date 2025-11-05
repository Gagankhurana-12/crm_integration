# 🚀 **KalviumLabs Full Stack Template (Next.js + TypeScript)**

A modern full-stack application template built with **Next.js (TypeScript)**, **Prisma ORM**, and **PostgreSQL** — containerized using **Docker** for easy setup and persistent data management.

---

## 🧱 **Tech Stack**

| Layer          | Technology           |
| -------------- | -------------------- |
| Framework      | Next.js (TypeScript) |
| Database       | PostgreSQL           |
| ORM            | Prisma               |
| Authentication | NextAuth / JWT       |
| Deployment     | Docker               |

---

## ⚙️ **Prerequisites**

Before you begin, ensure the following tools are installed and configured:

* [Docker](https://docs.docker.com/get-docker/)
* Node.js (v18 or later) with npm
* `.env` file properly configured (see section below)

---

## 🐳 **PostgreSQL Setup (Persistent Container)**

### 1️⃣ Create a persistent Docker volume

```bash
docker volume create pgdata
```

### 2️⃣ Run PostgreSQL container

```bash
docker run -d \
  --name postgres-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=kalviumdb \
  -v pgdata:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres
```

✅ This command launches a PostgreSQL instance with persistent data storage in the `pgdata` volume.

> 💡 **Note:** If port `5432` is already in use, you can modify the port mapping using the `-p` flag.

---

### 3️⃣ Configure your `.env.local`

Create a `.env.local` file in the root directory of your Next.js project:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kalviumdb?schema=public"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

---

### 4️⃣ Restart the database anytime

```bash
docker start postgres-db
```

No data will be lost — the `pgdata` volume ensures database persistence.

---

## 🚀 **Run the Application (Dockerized)**

### 1️⃣ Build the app image

```bash
docker build -t kalviumlabs-app .
```

### 2️⃣ Run the app linked to the PostgreSQL container

```bash
docker run -d \
  --name kalviumlabs-app \
  -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres@postgres-db:5432/kalviumdb \
  --link postgres-db \
  kalviumlabs-app
```

### 3️⃣ Restart the application later

```bash
docker start kalviumlabs-app
```

Both the app and database containers can be safely restarted anytime with `docker start`.

---

## 💻 **Run Locally (Without Docker)**

For local development and migrations:

```bash
npm install
npx prisma migrate dev
npm run dev
```

Then open your browser at:
👉 [http://localhost:3000](http://localhost:3000)

---

## 🧰 **Useful Docker Commands**

| Command                                        | Description                |
| ---------------------------------------------- | -------------------------- |
| `docker start postgres-db`                     | Start PostgreSQL container |
| `docker start kalviumlabs-app`                 | Start Next.js container    |
| `docker stop postgres-db`                      | Stop PostgreSQL container  |
| `docker stop kalviumlabs-app`                  | Stop Next.js container     |
| `docker logs -f kalviumlabs-app`               | Stream application logs    |
| `docker exec -it postgres-db psql -U postgres` | Open PostgreSQL shell      |
| `docker volume inspect pgdata`                 | Inspect Postgres volume    |

---

## 🧪 **Prisma Commands**

For schema management and data inspection:

```bash
npx prisma migrate dev
npx prisma studio
```

If running inside a container:

```bash
docker exec -it kalviumlabs-app npx prisma studio
```

---

## 📁 **Project Structure**

A minimal base template for Next.js + Prisma projects.
Each project’s README should further expand on its specific directory structure for better understanding of the codebase.

```
.
├── .github/workflows/         # CI/CD workflows for build, migrate, deploy, and infra setup
├── prisma/                    # Prisma ORM configuration and database schema
│   ├── schema.prisma          # Data models and relations
│   └── migrations/            # Auto-generated migration history
│
├── src/                       # Main application source
│   ├── app/                   # Next.js App Router (layouts, routes, pages)
│   ├── components/            # Reusable React UI components
│   ├── lib/                   # Utilities, Prisma client, helpers
│   └── types/                 # Global TypeScript definitions
│
├── public/                    # Static assets (images, icons, etc.)
│
├── Dockerfile                 # Docker build instructions
├── .dockerignore              # Files excluded from Docker image
├── .gitignore                 # Files ignored by Git
│
├── .env.example               # Sample environment variables
│
├── package.json               # Scripts, dependencies, and metadata
├── package-lock.json          # Locked dependency versions
│
├── tsconfig.json              # TypeScript configuration
├── tsconfig.tsbuildinfo       # TypeScript build cache
│
├── next.config.ts             # Next.js configuration
├── postcss.config.mjs         # TailwindCSS + Autoprefixer setup
├── eslint.config.mjs          # ESLint rules and settings
├── node_modules/              # Auto-generated npm dependencies
│
└── README.md                  # Project documentation
```

---

## 🧑‍💻 **Developer Notes**

* Built with **Next.js 14+ (App Router)** and **TypeScript**.
* Fully integrated with **Prisma ORM** for PostgreSQL.
* Database runs in a Docker container with persistent storage.
* Use `docker start` to easily resume containers after system restarts.

---

## ⚙️ **DevOps Notes**

* The application must be properly **Dockerized**, ensuring a **minimal image size**.
* Use `store.yml.example` in `.github/workflows` as reference for **GCP resource setup**.
* GCP resources:

  * Cloud SQL instance
  * Cloud Artifact Registry
  * GCS bucket
* **Cloud Run instance** will be deployed as part of the `dev-workflow`.
* **Mathesar**:

  * Hosted on Cloud Run for developers and clients.
  * Developers have **read-only access** to production DBs.
* Monitor **GCP billing** regularly.
* Only mount environment variables — never hardcode them.
* Maintain separate `DATABASE_URL` for dev and prod.
* Database access via Mathesar is **read-only** for safety and compliance.

---

# ☁️ **Google Cloud Platform (GCP) Infrastructure Overview**

All infrastructure resources are provisioned under the **KalviumLabs GCP organization** and deployed in the **`asia-southeast1` (Singapore)** region for low latency and compliance.

### 📁 Project Naming Convention

| Resource           | Naming Pattern                       | Example          |
| ------------------ | ------------------------------------ | ---------------- |
| GCP Project        | `client-<client-name>`               | `client-fyule`   |
| Cloud SQL Instance | `<client>-postgres`                       | `fyule-postgres`      |
| Artifact Registry  | `<client>-artifact-repo`                  | `fyule-artifact-repo` |
| Cloud Run Service  | `<client>-app` / `<client>-mathesar` | `fyule-app`      |

---

## 🧱 **Core Infrastructure Components**

### 🚀 Cloud Run

* Stateless app containers for Next.js and Mathesar.
* Autoscaling enabled, min instances = 0.
* Environment variables injected via GCP Secrets.
* Cloud SQL and GCS linked privately.

### 🗄️ Cloud SQL

* PostgreSQL instance with `dev-db`, `prod-db`, `mathesar-db`.
* Private IP, no public endpoint.
* Migrations handled via Cloud Run Job:

  ```bash
  npx prisma migrate deploy
  ```

### 🪣 GCS Buckets

* Two per environment: `dev` and `prod`.
* Used for media uploads, backups, and Mathesar file storage.
* Private access only (no public buckets).

### 🧰 Artifact Registry

* Stores Docker images built from GitHub Actions.
* Tags follow semantic versioning (`v1.0.0`).

---

## 🔐 **Security, Access Control & Secret Management**

### 👥 Roles and Permissions

| Role            | Access  | Responsibilities                       |
| --------------- | ------- | -------------------------------------- |
| DevOps Engineer | Full    | Infra, CI/CD, secrets, deployments     |
| Developer       | Limited | Code contribution, read-only DB access |

### 🧾 Bitwarden Secret Management

* Centralized under **Labs Bitwarden account**.
* DevOps maintains the master vault and rotates credentials periodically.
* Developers access only non-prod credentials.
* Must not store secrets locally or in `.env` files.

### 🔑 GitHub Secrets

| Secret            | Description                    |
| ----------------- | ------------------------------ |
| `GCP_SA_KEY`      | Service account JSON for CI/CD |
| `GCP_PROJECT_ID`  | Project identifier             |
| `DATABASE_URL`    | Cloud SQL connection string    |
| `NEXTAUTH_SECRET` | Auth encryption                |
| `FILE_STORAGE_*`  | GCS bucket credentials         |

---

## ⚙️ **CI/CD Workflows**

### 1️⃣ Build Workflow (`build.yml`)

Triggered on version tag push (`v*`):

* Authenticates to GCP
* Builds Docker image
* Tags image (`vX.Y.Z`)
* Pushes to Artifact Registry

### 2️⃣ Deploy Workflow (`deploy.yml`)

Triggered on `dev` tag:

* Authenticates to GCP
* Pulls image
* Takes Cloud SQL snapshot
* Runs Prisma migrations
* Deploys to Cloud Run (dev)

### 3️⃣ Production Workflow (`production.yml`)

Triggered on `prod` tag — mirrors dev, targets prod Cloud Run.

---

## 🧩 **Access Roles — Quick Summary**

| Area           | DevOps         | Developer      |
| -------------- | -------------- | -------------- |
| GCP Management | ✅ Full         | 👀 View only   |
| Cloud Run      | ✅ Deploy       | ❌              |
| Cloud SQL      | ✅ Manage       | 👀 Read-only   |
| GCS            | ✅ Manage       | 👀 Via app     |
| CI/CD          | ✅ Modify       | ❌ Trigger only |
| Secrets        | ✅ Manage       | ❌ No           |
| Codebase       | ✅ Merge/Review | ✅ Develop/PR   |

---

## 🧰 **Local Development Guidelines**

* Use `.env.example` to configure `.env.local`.
* For Cloud SQL connections, use **Cloud SQL Auth Proxy**:

  ```bash
  ./cloud-sql-proxy --port 5432 <INSTANCE_CONNECTION_NAME>
  ```
* Prisma commands:

  ```bash
  npx prisma migrate dev
  npx prisma studio
  ```

---

## 🧩 **12-Factor App Compliance**

| Principle         | Implementation                 |
| ----------------- | ------------------------------ |
| Codebase          | Single repo per project        |
| Dependencies      | Explicit in `package.json`     |
| Config            | Stored in env vars & secrets   |
| Backing Services  | Cloud SQL, GCS                 |
| Build/Release/Run | Separated (GitHub Actions)     |
| Processes         | Stateless (Cloud Run)          |
| Port Binding      | via `$PORT`                    |
| Concurrency       | Autoscaled                     |
| Disposability     | Fast startup/shutdown          |
| Dev/Prod Parity   | Same image, different env vars |
| Logs              | Cloud Logging                  |
| Admin Processes   | Prisma jobs via Cloud Run      |

---

## 📦 **Repository Governance**

* `main` is **protected** (PR + review required).
* CI runs:

  * Lint + Type checks
  * Prisma schema validation
  * Build test
* **Rebase & merge** strategy enforced.
* `.gitignore` and `.dockerignore` exclude secrets and large files.

---

## 💰 **Billing & Monitoring**

* Billing alerts enabled in **GCP → Billing → Budgets & Alerts**.
* Use **Cloud Logging + Monitoring** for visibility.
* Regularly review cost reports.

---

## 🧑‍🔧 **Responsibilities Summary**

| Component         | Managed By          | Description                |
| ----------------- | ------------------- | -------------------------- |
| GitHub Repo       | Labs Admin / DevOps | Version control, workflows |
| Cloud Run         | DevOps              | Hosting & scaling          |
| Cloud SQL         | DevOps              | DB setup & migrations      |
| GCS               | DevOps              | File storage               |
| Artifact Registry | DevOps              | Docker image storage       |
| Developers        | Dev Team            | Code & local testing       |

---

## 🧩 **Recommended Tools**

| Tool            | Purpose                |
| --------------- | ---------------------- |
| Bitwarden       | Secret management      |
| Docker          | Local container builds |
| Cloud SQL Proxy | Secure DB tunnel       |
| GCP Console     | Monitoring             |
| Prisma Studio   | DB inspection          |
| Postman         | API testing            |

---

## 🧠 **Best Practices**

* Never commit `.env` or credentials.
* No public IP for Cloud SQL.
* Keep GCS buckets private.
* Rotate credentials quarterly.
* Maintain IAM **least privilege**.
* Use semantic version tags for releases.

For more details , refer to this officical Kalvium Labs stack-01 template: 
https://docs.google.com/document/d/1y8IlOVAJ7Obhug40lF3eHjI9moJZEQudZQgh0_lY6qQ/edit?tab=t.0#heading=h.mqvhvh5j1juf