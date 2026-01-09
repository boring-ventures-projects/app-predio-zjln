# Prisma Setup

Este proyecto usa Prisma **solo para gestión del schema**, no para el cliente en runtime.

## Uso

### Actualizar el schema desde la base de datos

```bash
npx prisma db pull
```

### Aplicar cambios del schema a la base de datos

```bash
npx prisma db push
```

### Generar el cliente Prisma (solo para desarrollo)

```bash
npx prisma generate
```

**Nota importante:** El cliente Prisma generado NO se usa en la aplicación React Native. Solo usamos Supabase Client (`@supabase/supabase-js`) para las operaciones de base de datos en la app.

## Estructura

- `schema.prisma` - Schema de la base de datos sincronizado con Supabase
- `generated/` - Cliente Prisma generado (excluido del bundle de la app)

## Variables de entorno necesarias

- `DATABASE_URL` - URL de conexión con pooling para queries
- `DIRECT_URL` - URL de conexión directa para migraciones
