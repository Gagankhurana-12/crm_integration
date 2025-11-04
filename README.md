# 🚀 **KalviumLabs Full stack Template (Next.js + TypeScript)**

A modern full-stack application template built with **Next.js (TypeScript)**, **Prisma ORM**, and **PostgreSQL** — containerized using **Docker** for easy setup and persistent data management.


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

* The application must be properly **Dockerized**, ensuring a **minimal image size** — only include necessary files in the final artifact.
* Use the `infra.yml` GitHub Actions workflow to automatically create required **GCP resources**:

  * Cloud SQL instance
  * Cloud Artifact Registry
  * GCS bucket
* The **Cloud Run instance** will be deployed as part of the **`dev-workflow`**.
* Set up **Mathesar** for both developers (hosted on Cloud Run) and clients (if required by user stories).

  * Developers should have **read-only access** to production databases via Mathesar.
  * Any elevated access must go through a formal review process.
* Be mindful of **GCP billing** — monitor resource costs and usage regularly.
* **Only mount environment variables** in Cloud Run, never hardcode them.
* Manage and maintain separate **database URLs** for development and production environments.
* All developer database access should be **read-only via Mathesar** for safety and compliance.

---

Would you like me to add a **"🌐 Cloud Deployment (GCP)"** section explaining how Cloud Run, Artifact Registry, and Cloud SQL connect (with environment examples)? It would make the README even more production-ready.
