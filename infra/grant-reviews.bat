@echo off
set PGPASSWORD=admin
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -U postgres -d reviews -f "%~dp0grant-reviews.sql"
set PGPASSWORD=
