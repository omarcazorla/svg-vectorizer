# SVG Vectorizer

Herramienta web profesional para convertir imágenes bitmap (PNG, JPG, etc.) a SVG vectorial con curvas ultra-suaves y opciones avanzadas de color.

## Características

### Vectorización de Alta Calidad
- **Pipeline de 3 pasos**: Pre-procesamiento → Vectorización → Post-procesamiento
- **Curvas ultra-suaves**: Elimina completamente escalones y pixelación
- **Upscaling inteligente**: Escala 2x con Lanczos3 para mejor calidad
- **Blur gaussiano**: Suavizado agresivo antes de vectorizar

### Modos de Color
- **Monocromo**: Convierte a un solo color personalizable
- **Paleta de colores**: 2-32 colores con detección automática
  - Mínimo (2): Simplificación máxima
  - Varios (8-16): Balance entre detalle y simplicidad
  - Todos (32): Máxima fidelidad

### Controles Avanzados
- **Threshold**: Control de nivel de detalle (0-255)
- **Turd Size**: Eliminación de áreas pequeñas/ruido
- **Suavizado**: Ajuste de curvas bezier (0-15)
- **Número de colores**: Slider dinámico para paleta

## Tecnologías

- **Next.js 16**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS 4**: Estilos modernos
- **Sharp**: Procesamiento de imágenes de alto rendimiento
- **ImageTracerJS**: Vectorización JavaScript pura (compatible con Vercel)

## Instalación Local

```bash
# Clonar repositorio
git clone <url-del-repo>
cd svg-vectorizer

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Abrir navegador en http://localhost:3000
```

## Uso

1. **Subir imagen**: Arrastra o selecciona una imagen (PNG, JPG, etc.)
2. **Configurar opciones**:
   - Selecciona modo: Monocromo o Paleta
   - Ajusta suavizado según necesites
   - Configura número de colores (si usas paleta)
3. **Vectorizar**: Click en "Vectorizar Imagen"
4. **Descargar**: Click en "Descargar SVG"

## Deployment en Vercel

### Opción 1: Deploy con CLI

```bash
# Instalar Vercel CLI
npm install -g vercel

# Hacer login
vercel login

# Deploy
vercel

# Deploy a producción
vercel --prod
```

### Opción 2: Deploy desde GitHub

1. Sube el código a GitHub
2. Importa el proyecto en [vercel.com](https://vercel.com)
3. Vercel detectará automáticamente Next.js
4. Click en "Deploy"

### Variables de Entorno

No se requieren variables de entorno especiales.

## Optimizaciones para Vercel

- ✅ Sin dependencias nativas (solo JavaScript puro)
- ✅ Sharp optimizado para serverless
- ✅ ImageTracerJS compatible con edge functions
- ✅ Build time optimization automática
- ✅ Sin configuración adicional necesaria

## Licencia

MIT
