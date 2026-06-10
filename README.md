## Local Services Reviews (projekt chmurowy)

Platforma do recenzji i rekomendacji lokalnych usług (restauracje, sklepy, usługi, atrakcje).

### Szybki start (lokalnie)

Wymagania:
- Node.js 20+
- Docker Desktop (albo lokalny PostgreSQL)

Uruchom bazę:

```bash
docker compose up -d db
```

Jeśli nie masz Dockera, zainstaluj PostgreSQL lokalnie i ustaw `DATABASE_URL` w `backend/.env`.

Backend:

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Aplikacja:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- Healthcheck: `http://localhost:8080/api/health`

### Wdrożenie AWS (ocena 4,0)

Instrukcja krok po kroku:
- **Etap 1 (EC2 + RDS):** `docs/ETAP_1_AWS_KROK_PO_KROKU.txt`
- **Etap 2 (CI/CD):** `docs/ETAP_2_CI_CD.txt`

### Dokumentacja

Treść do Worda znajduje się w `docs/DOKUMENTACJA_DO_WORDA.txt`.

