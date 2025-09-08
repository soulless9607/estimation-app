# Estimation App

Una aplicación para crear y gestionar presupuestos de proyectos de manera eficiente, con cálculos en tiempo real de costos, impuestos, márgenes y contingencias.

## Características

- Gestión completa de proyectos de estimación (CRUD)
- Cálculos automáticos de totales en tiempo real
- Soporte para múltiples monedas (COP, USD, EUR)
- Interfaz responsiva y moderna con Bootstrap Vue 3
- Internacionalización con soporte multiidioma
- Backend GraphQL con Hasura
- Base de datos PostgreSQL
- Contenerización con Docker para desarrollo y despliegue sencillos

## Requisitos previos

- [Node.js](https://nodejs.org/) (v16 o superior)
- [Docker](https://www.docker.com/products/docker-desktop/) y Docker Compose
- [Git](https://git-scm.com/)

## Estructura del proyecto

```
estimation-app/
│
├── frontend/          # Aplicación Vue 3 con TypeScript
│   ├── src/           # Código fuente del frontend
│   └── ...
│
├── db/                # Scripts de SQL para la base de datos
│   ├── squema.sql     # Estructura de la base de datos
│   └── seed.sql       # Datos iniciales de prueba
│
└── infra/             # Configuración de infraestructura
    └── docker-compose.yml  # Configuración de Docker
```

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/soulless9607/estimation-app.git
cd estimation-app
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```

//estos valores estarían en un .env o utilizando un secret para no arriesgar las credenciales en un repositorio, en un escenario real. En este caso se dejan las credenciales de DB.

# Base de datos PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgrespassword
POSTGRES_DB=estimations



# Hasura GraphQL
HASURA_GRAPHQL_ADMIN_SECRET=adminsecret
JWT_SECRET=your-256-bit-secret-key-here-make-it-long-enough

# Frontend
VITE_API_URL=http://localhost:8080/v1/graphql
VITE_WS_URL=ws://localhost:8080/v1/graphql
```

### 3. Iniciar los servicios de backend (PostgreSQL y Hasura)

```bash
cd infra
docker-compose up -d
```

Esto iniciará:
- Base de datos PostgreSQL en el puerto 5432
- Motor Hasura GraphQL en el puerto 8080

### 4. Instalar dependencias y ejecutar el frontend

```bash
cd ../frontend
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` o el puerto que Vite asigne.

## Acceso a la consola de administración de Hasura

Puedes acceder a la consola de Hasura para explorar y probar la API GraphQL en:

```
http://localhost:8080/console
```

Credenciales:
- Admin Secret: `adminsecret` (o el valor que definiste en HASURA_GRAPHQL_ADMIN_SECRET)

## Uso de JWT para autenticación

La aplicación está configurada para trabajar con JWT para autenticación, aunque no está implementada en el frontend actual.

### Generar un token JWT para pruebas

Puedes generar un token JWT para probar la autenticación usando herramientas online como [jwt.io](https://jwt.io/).

1. Ve a [jwt.io](https://jwt.io/)
2. En el payload, incluye:
   ```json
   {
     "sub": "user-id",
     "name": "Test User",
     "iat": 1516239022,
     "https://hasura.io/jwt/claims": {
       "x-hasura-allowed-roles": ["user", "admin"],
       "x-hasura-default-role": "user",
       "x-hasura-user-id": "user-id"
     }
   }
   ```
3. Usa la clave secreta JWT que definiste en tu `.env` (JWT_SECRET)
4. El token generado se puede usar en los encabezados HTTP como:
   ```
   Authorization: Bearer <tu-token-jwt>
   ```

## Configuración de permisos en Hasura

Para configurar permisos basados en roles en Hasura:

1. Accede a la consola de Hasura (`http://localhost:8080/console`)
2. Ve a la pestaña "Data"
3. Selecciona una tabla
4. Ve a la pestaña "Permissions"
5. Define los permisos para cada rol (user, admin, etc.)

## Estructura de la base de datos

La base de datos consta de dos tablas principales:

- **projects**: Almacena información básica de los proyectos
- **estimate_items**: Almacena los elementos individuales de cada presupuesto

También incluye vistas para facilitar la obtención de datos calculados:

- **project_totals**: Vista que calcula los totales de cada proyecto
- **estimate_items_detailed**: Vista que incluye cálculos por elemento

## Decisiones técnicas

### Frontend
- **Vue 3 + TypeScript**: Para un desarrollo tipado y estructurado
- **Composition API**: Para mejor organización y reutilización de la lógica
- **Vuex 4**: Para gestión centralizada del estado
- **Vue Router**: Para navegación entre páginas
- **Bootstrap Vue 3**: Para UI consistente y responsiva
- **Vue I18n**: Para soporte multiidioma
- **Apollo Client**: Para comunicación con GraphQL

### Backend
- **Hasura GraphQL**: Motor GraphQL que genera automáticamente la API a partir del esquema de la base de datos
- **PostgreSQL**: Base de datos robusta con soporte para JSON y funciones avanzadas
- **Docker**: Para facilitar el despliegue y desarrollo

### Tiempo invertido
- Análisis y diseño: ~8 horas
- Configuración de la base de datos y Hasura: ~6 horas
- Desarrollo del frontend: ~24 horas
- Pruebas y correcciones: ~6 horas
- Documentación: ~2 horas
- **Total**: ~46 horas de desarrollo

## Posibles mejoras futuras

- Implementación completa de autenticación con JWT
- Integración con Keycloak para gestión avanzada de usuarios
- Agregar más monedas y opciones de conversión
- Implementar paginación para grandes conjuntos de datos
- Añadir gráficos para visualización de datos
- Sistema de exportación a PDF/Excel
- Implementar notificaciones en tiempo real con subscripciones GraphQL

