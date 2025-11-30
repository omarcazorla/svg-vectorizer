# Guía de Deployment en Vercel

## Pre-requisitos

✅ Build compilado exitosamente
✅ Dependencias optimizadas para serverless
✅ TypeScript configurado correctamente
✅ Sin dependencias nativas problemáticas

## Opción 1: Deploy directo con Vercel CLI (Recomendado)

### 1. Instalar Vercel CLI

```bash
npm install -g vercel
```

### 2. Login en Vercel

```bash
vercel login
```

Sigue las instrucciones en el navegador para autenticarte.

### 3. Deploy a Preview

```bash
cd /Users/omar/svg-vectorizer
vercel
```

Esto creará un deployment de preview. Vercel te dará una URL temporal.

### 4. Deploy a Producción

```bash
vercel --prod
```

Esto desplegará a tu dominio de producción.

## Opción 2: Deploy desde GitHub

### 1. Crear repositorio en GitHub

```bash
cd /Users/omar/svg-vectorizer
git init
git add .
git commit -m "Initial commit: SVG Vectorizer"
git branch -M main
git remote add origin <tu-url-de-github>
git push -u origin main
```

### 2. Importar en Vercel

1. Ve a [vercel.com/new](https://vercel.com/new)
2. Click en "Import Git Repository"
3. Selecciona tu repositorio
4. Vercel detectará automáticamente Next.js
5. Click en "Deploy"

## Configuración Automática

Vercel detectará automáticamente:
- ✅ Framework: Next.js 16
- ✅ Build Command: `npm run build`
- ✅ Output Directory: `.next`
- ✅ Install Command: `npm install`

## Configuración Avanzada (vercel.json)

Ya está configurado en `vercel.json`:

```json
{
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30,
      "memory": 3008
    }
  }
}
```

### Límites por Plan

**Hobby (Free):**
- Max Duration: 10s
- Memory: 1024 MB
- Body Size: 4.5 MB

**Pro:**
- Max Duration: 60s
- Memory: 3008 MB
- Body Size: 4.5 MB

**Enterprise:**
- Max Duration: 900s
- Memory: 3008 MB
- Body Size: Custom

## Variables de Entorno

No se requieren variables de entorno para este proyecto.

## Post-Deployment

### Verificar el deployment

1. Visita la URL proporcionada por Vercel
2. Sube una imagen de prueba
3. Verifica que la vectorización funcione
4. Descarga el SVG y verifica la calidad

### Dominios personalizados

En el dashboard de Vercel:
1. Ve a Settings → Domains
2. Agrega tu dominio personalizado
3. Configura los DNS según las instrucciones

## Troubleshooting

### Build Errors

Si el build falla:

```bash
# Limpiar cache
rm -rf .next node_modules
npm install
npm run build
```

### Timeout Errors

Si las funciones hacen timeout:
- Considera upgrade a plan Pro
- Optimiza las imágenes antes de subir
- Reduce el tamaño máximo de imagen

### Memory Errors

Si hay errores de memoria:
- Aumenta `memory` en vercel.json (requiere plan Pro)
- Limita el tamaño de imagen en el cliente

## Monitoreo

En el dashboard de Vercel puedes ver:
- Logs de funciones
- Métricas de performance
- Errores en tiempo real
- Analytics de uso

## Costos Estimados

**Plan Hobby (Free):**
- 100GB bandwidth
- 100 hours serverless execution
- Unlimited projects

**Plan Pro ($20/month):**
- 1TB bandwidth
- 1000 hours serverless execution
- Advanced analytics

## Siguientes Pasos

1. Configura dominio personalizado
2. Habilita analytics
3. Configura monitoreo de errores
4. Considera CDN para assets estáticos
5. Optimiza performance con Lighthouse

## Comandos Útiles

```bash
# Ver logs en tiempo real
vercel logs

# Ver deployments
vercel list

# Rollback a deployment anterior
vercel rollback

# Ver información del proyecto
vercel inspect
```

## Soporte

- Documentación: https://vercel.com/docs
- Discord: https://vercel.com/discord
- GitHub Issues: Tu repositorio
