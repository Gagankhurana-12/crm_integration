---

````markdown
# 🚀 KalviumLabs Platform (Next.js + TypeScript)

A modern full-stack application template built with **Next.js (TypeScript)**, **Prisma ORM**, and **PostgreSQL**, containerized using **Docker** for easy setup and persistence.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-------------|
| Framework | Next.js (TypeScript) |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | NextAuth / JWT |
| Deployment | Docker |

---

## ⚙️ Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed  
- Node.js (v18 or above) with npm  
- `.env` file configured (see below)


---

## 🐳 PostgreSQL Setup (Persistent Container)

### 1️⃣ Create a Docker volume for data persistence
```bash
docker volume create pgdata
````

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

✅ This starts a PostgreSQL instance with a persistent data volume (`pgdata`).
NOTE: we can change the port in -p argument if port 5432 is running some other service or local postgres.

### 3️⃣ Configure your `.env.local`

Create a `.env.local` in your Next.js project root:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kalviumdb?schema=public"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### 4️⃣ Restart database anytime

```bash
docker start postgres-db
```

No data loss — the `pgdata` volume ensures persistence.

---

## 🚀 Run the Application (Dockerized)

### 1️⃣ Build your app image

```bash
docker build -t kalviumlabs-app .
```

### 2️⃣ Run it linked to your database

```bash
docker run -d \
  --name kalviumlabs-app \
  -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres@postgres-db:5432/kalviumdb \
  --link postgres-db \
  kalviumlabs-app
```

### 3️⃣ Restart later

```bash
docker start kalviumlabs-app
```

Both app and database can be restarted anytime with `docker start`.

---

## 💻 Run Locally (Without Docker)

For running the migrations for local db:

```bash
npm install
npx prisma migrate dev
npm run dev
```

Then open: [http://localhost:3000](http://localhost:3000)

---

## 🧰 Useful Docker Commands

| Command                                        | Description             |
| ---------------------------------------------- | ----------------------- |
| `docker start postgres-db`                     | Restart PostgreSQL      |
| `docker start kalviumlabs-app`                 | Restart Next.js app     |
| `docker stop postgres-db`                      | Stop PostgreSQL         |
| `docker stop kalviumlabs-app`                  | Stop Next.js app        |
| `docker logs -f kalviumlabs-app`               | View app logs           |
| `docker exec -it postgres-db psql -U postgres` | Access DB shell         |
| `docker volume inspect pgdata`                 | Inspect Postgres volume |

---

## 🧪 Prisma Commands

Run migrations or open Prisma Studio locally:

```bash
npx prisma migrate dev
npx prisma studio
```

If running inside the container:

```bash
docker exec -it kalviumlabs-app npx prisma studio
```

---

## 📁 Project Structure

```
.
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app/
│   ├── pages/api/
│   ├── components/
│   └── lib/
├── Dockerfile
├── package.json
└── README.md
```

---

## 🧑‍💻 Developer Notes

* The app uses **Next.js 14+ with the App Router**.
* TypeScript and Prisma are fully integrated.
* Database is containerized with persistent storage.
* Use `docker start` to quickly resume both app and DB containers.

> ⚡ **Tip:** The database volume persists automatically — you never lose data between restarts.
