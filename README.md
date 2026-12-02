# AK NAILS · Plataforma Mobile-First (PWA) con Cotizador IA Multimodal

Aplicación Full-Stack en **Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion** diseñada para **AK NAILS Boutique Studio**.

## ✨ Módulos Implementados

1. **Identidad Visual & Design System (`tailwind.config.ts`, `src/app/globals.css`):**
   - Fondo Blanco Mármol Cálido (`#FCF9F7`) con overlay vectorial de vetas en Rosa Palo (`#F3E3DF`) y Oro (`#C5A06D`) en `/public/marble-veins.svg`.
   - Botones tipo hoja (`border-radius: 24px 4px 24px 4px`) con degradado metálico interactivo (`#C88D7C` → `#E8C3B8` → `#C88D7C`) y tipografías Google Fonts (`Playfair Display`, `Great Vibes`, `Montserrat`, `Poppins`).

2. **Motor Determinista de Precios y Tiempos (`src/lib/pricing-matrix.ts`):**
   - Calcula de forma 100% determinista el costo en Soles (`S/`) y la duración en minutos (`min`) a partir de la matriz del salón:
     - **Sistemas Base:** Semipermanente, Baño de Gel (Kapping), Soft Gel, Polygel Esculpido y Acrílico Esculpido.
     - **Geometría y Largo (#1 al #5):** Almendrada, Coffin, Cuadrada, Natural/Ovalada y Stiletto.
     - **Extras de Nail Art (conteo de 0 a 10 uñas):** Francesa, Efecto Glaseado/Aurora, Baby Boomer, Mano Alzada, Encapsulado, Pedrería y Relieve 3D.
     - **Retiro Previo:** Natural (Gratis), Retiro Semipermanente y Retiro de Acrílico/Polygel.

3. **Cotizador Didáctico Híbrido con IA Multimodal (`src/components/AiQuoterSection.tsx` & `src/app/api/analyze-nails/route.ts`):**
   - **Camino A (Sube tu Inspiración):** Conectado a **Gemini 2.5 Flash Structured Outputs** (`src/lib/ai-vision-schema.ts`) con etiquetas visuales flotantes, validación didáctica y ajustes en 1 toque.
   - **Camino B (Constructor Visual Paso a Paso):** Incluye el simulador vectorial interactivo (`src/components/InteractiveNailHandSvg.tsx`) cuya silueta de uñas cambia de forma, largo y decoración en tiempo real.

4. **Agendamiento Inteligente `freebusy` + Voucher Digital (`src/components/BookingDrawerModal.tsx`, `src/app/api/availability/route.ts`, `src/app/api/book/route.ts`):**
   - Filtra dinámicamente los bloques horarios según los minutos continuos requeridos por el diseño cotizado.
   - Genera el **Voucher Digital AK NAILS**, enlace directo a **Google Calendar** y envío por **WhatsApp**, además de webhook listo para **n8n**.

5. **Panel Administrativo Ligero (`src/components/AdminPanelModal.tsx`):**
   - Permite editar en vivo los precios (`S/`) y tiempos (`min`) de cada sistema y decoración, bloquear horarios en la agenda e inspeccionar el *System Prompt* y *JSON Schema* de IA.

## 🚀 Cómo Ejecutar en Desarrollo

```bash
npm run dev
```

Luego abre `http://localhost:3000` en tu navegador o celular.
