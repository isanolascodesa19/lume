# Lume Studio

Dashboard responsive para la gestion diaria de un centro de estetica. Proyecto de portfolio desarrollado a partir de un caso de uso real del sector.

## Incluye

### Acceso y gestion del equipo

- Pantalla inicial para seleccionar el rol y un perfil activo antes de entrar al panel. El acceso de administradora utiliza una contraseña de demostracion.
- Vista completa del equipo para la administradora; cada trabajadora consulta unicamente sus propias citas en el resumen y la agenda.
- Cambio de perfil desde el boton `Cambiar rol`, sin modificar los permisos guardados del equipo.
- Gestion de roles desde `Configuracion > Equipo y permisos`, con guardado en la API o durante la sesion local.

### Agenda y reservas

- Calendario diario con una columna por trabajadora y citas diferenciadas por color, para visualizar la distribucion de la jornada.
- Navegacion entre dias y acceso directo a la fecha actual mediante el boton `Hoy`.
- Creacion de citas seleccionando clienta, tratamiento, trabajadora, fecha y hora, con notas adicionales.
- Consulta del estado de cada cita y filtros para ver todas, pendientes o completadas. La administradora tambien puede filtrar por trabajadora.
- Calculo de huecos libres entre las 09:30 y las 20:30 segun la duracion del tratamiento, con validacion para evitar solapamientos y reservas fuera del horario.
- Consulta del proximo hueco disponible de cada trabajadora activa para la administradora, o del propio hueco para una trabajadora, con acceso rapido para reservar.

### Directorio de clientas

- Alta, edicion y eliminacion de clientas, con nombre, telefono, email, notas y tratamiento favorito.
- Busqueda instantanea por nombre o tratamiento favorito para localizar una clienta en el directorio.
- Consulta del numero de visitas y clasificacion automatica como `Habitual` al superar cinco citas completadas.

### Catalogo de tratamientos

- Consulta de los servicios del centro con su nombre, descripcion, duracion y precio.
- Alta y eliminacion de tratamientos, disponibles para seleccionarlos al crear nuevas citas.

### Resumen y uso diario

- Indicadores de facturacion del mes, citas de la semana y nuevas clientas para consultar la actividad del estudio.
- Panel de la siguiente clienta destacada, con los datos de su cita y acciones para ir al directorio o marcar su llegada.
- Accesos rapidos para añadir clientas, agendar citas y crear tratamientos sin salir del resumen.
- Panel de notificaciones y configuracion del nombre del espacio de trabajo.
- Interfaz adaptable a movil y escritorio, con menu movil y mensajes de validacion de formularios en español.
- Guardado de clientas, tratamientos y citas en la base de datos cuando el backend esta disponible; modo de demostracion con datos locales temporales cuando no lo esta.

## Como verlo

Abre `index.html` directamente en el navegador o ejecuta un servidor local:

```text
python -m http.server 5173
```

Despues visita `http://localhost:5173`.

Al abrir la pagina, selecciona `Administradora` o `Trabajadora`, elige tu perfil y pulsa `Entrar al estudio`. El acceso de administradora de la demo requiere la contraseña `123456`; las trabajadoras no necesitan contraseña y ven unicamente sus citas en el resumen y la agenda. Solo se muestran perfiles activos del rol seleccionado, cargados desde la API o desde los datos locales si el backend no esta disponible.

El boton `Cambiar rol` vuelve a la pantalla de acceso sin modificar los roles guardados del equipo. Cada recarga de la pagina vuelve a pedir la seleccion de perfil. Este acceso es una seleccion de perfil de demostracion, no una autenticacion real ni un control de autorizacion del backend.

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
