# Lume Backend

API REST construida con Spring Boot 2.7, Java 11, Spring Data JPA y H2.

## Arranque

```text
mvn spring-boot:run
```

El servidor escucha en `http://localhost:8080`. La base H2 se guarda en `backend/data/lume` y se inicializa con datos de ejemplo la primera vez.

## Ejemplos

Crear una clienta:

```json
POST /api/clientes
{
  "name": "Paula Navarro",
  "phone": "644 123 987",
  "email": "paula@example.com",
  "notes": "Alergia a perfumes fuertes",
  "favoriteTreatmentId": 2
}
```

Crear una cita:

```json
POST /api/citas
{
  "date": "2026-09-29",
  "time": "17:30",
  "status": "CONFIRMED",
  "customerId": 1,
  "treatmentId": 2,
  "workerId": 2,
  "notes": "Primera visita"
}
```

Las trabajadoras se consultan en `GET /api/trabajadoras?soloActivas=true` y admiten los roles `ADMINISTRATOR` y `WORKER`. Todavia no se ha añadido autenticacion ni autorizacion; los endpoints estan preparados para conectarse al frontend local mediante CORS en el puerto `5173`.