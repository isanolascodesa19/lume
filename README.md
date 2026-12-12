# Lume Studio

Dashboard responsive para la gestion diaria de un centro de estetica. Proyecto de portfolio desarrollado a partir de un caso de uso real del sector.

## Incluye

- Resumen con facturacion, citas, nuevas clientas y valoracion media.
- Calendario diario en el resumen con una columna por trabajadora y citas diferenciadas por color.
- Agenda diaria con estados de cita.
- Directorio de clientas con busqueda instantanea.
- Una clienta pasa automaticamente a estado Habitual al superar 5 citas completadas.
- Catalogo de tratamientos.
- Modal para crear nuevas citas.
- Calendario navegable por dias con filtros de citas.
- Altas rapidas de clientas y tratamientos desde formularios.
- Edicion de los datos de las clientas desde el menu de opciones del directorio.
- Panel de notificaciones y ajustes del espacio de trabajo.
- Navegacion responsive con menu movil.
- Diseño accesible, responsive y sin dependencias de build.
- Backend Spring Boot con API REST y persistencia H2.
- Frontend conectado a la API cuando el backend esta disponible, con fallback local.
- Trabajadoras con roles de administradora o trabajadora y agenda filtrable por persona.
- Cambio de rol desde Configuracion > Equipo y permisos, con guardado local o en la API.
- La sesion de una trabajadora solo muestra sus citas en el resumen y en la agenda; la administradora mantiene la vista completa.
- La agenda calcula huecos por trabajadora entre las 09:30 y las 20:30, teniendo en cuenta la duracion de cada tratamiento.
- Las administradoras ven el proximo hueco de cada trabajadora activa; una trabajadora solo ve su propio hueco.

## Como verlo

Abre `index.html` directamente en el navegador o ejecuta un servidor local:

```text
python -m http.server 5173
```

Despues visita `http://localhost:5173`.

## Backend

El backend se encuentra en `backend/` y necesita Java 11 o superior y Maven.

```text
cd backend
mvn spring-boot:run
```

La API queda disponible en `http://localhost:8080` y utiliza una base de datos H2 en fichero, dentro de `backend/data/`.

Cuando el backend esta iniciado, el frontend carga y guarda clientas, tratamientos y citas en la base de datos. Si solo se abre el frontend, funciona con datos locales temporales.

### Endpoints principales

| Metodo | Endpoint | Uso |
| --- | --- | --- |
| GET | `/api/clientes?buscar=ana` | Listar y buscar clientas |
| POST | `/api/clientes` | Crear una clienta |
| PUT / DELETE | `/api/clientes/{id}` | Actualizar o borrar |
| GET | `/api/tratamientos?soloActivos=true` | Listar tratamientos |
| POST | `/api/tratamientos` | Crear un tratamiento |
| PUT / DELETE | `/api/tratamientos/{id}` | Actualizar o borrar |
| GET | `/api/trabajadoras?soloActivas=true` | Listar trabajadoras activas |
| POST | `/api/trabajadoras` | Crear una trabajadora con rol |
| PUT / DELETE | `/api/trabajadoras/{id}` | Actualizar o borrar |
| GET | `/api/citas?fecha=2026-09-29` | Listar citas, opcionalmente por fecha |
| POST | `/api/citas` | Crear una cita |
| PUT / DELETE | `/api/citas/{id}` | Actualizar o borrar |

Para crear una cita, el cuerpo usa `customerId`, `treatmentId` y `workerId` para relacionar clienta, tratamiento y trabajadora. Los roles ya se guardan en las trabajadoras; la autenticacion de usuarios queda para una siguiente iteracion.

Para cambiar un rol, abre `Configuracion`, selecciona una trabajadora en `Equipo y permisos`, elige `Administradora` o `Trabajadora` y pulsa `Guardar ajustes`. Con el backend activo se actualiza `PUT /api/trabajadoras/{id}`; sin backend se conserva durante la sesion del frontend.

En esta demo, activar `Administradora` requiere la contraseña `123456`.

## Siguiente evolucion

1. Añadir autenticacion y roles.
2. Implementar edicion completa desde los menus de opciones.
3. Migrar H2 a PostgreSQL para produccion.
4. Conectar recordatorios por email y exportacion de agenda.
5. Añadir pruebas unitarias y despliegue continuo.
