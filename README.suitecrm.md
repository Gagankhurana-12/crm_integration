SuiteCRM local integration
=========================

This project includes a small Docker Compose configuration that runs SuiteCRM and a MariaDB instance locally, plus a few sample CSVs you can import from the SuiteCRM UI to populate a dummy dataset.

What I added
- `docker-compose.suitecrm.yml` — runs SuiteCRM (port 8080) and MariaDB.
- `suitecrm-samples/` — CSVs for Contacts, Accounts, and Leads that you can import from the CRM UI.
- `src/app/crm/page.tsx` — a small Next.js page that embeds the SuiteCRM UI in an iframe (so you can keep working inside this app).

Quick start
1. Start the SuiteCRM stack:

```bash
sudo docker compose -f docker-compose.suitecrm.yml up -d
```

2. Open the CRM in your browser: http://localhost:8080

   Default admin credentials (set in docker-compose):

   - username: `admin`
   - password: `admin`

3. In SuiteCRM go to the import feature for Accounts / Contacts / Leads and import the CSVs from `suitecrm-samples/` to populate a dummy dataset.

Notes & next steps
- If you want me to automatically seed the CRM via API, I can add a small Node script that authenticates and posts sample records once the CRM is ready. Ask and I'll add it.
- If you'd prefer SuiteCRM to use a different port or DB credentials, tell me the values and I'll update `docker-compose.suitecrm.yml`.
