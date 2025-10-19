# 💙 Natalia - Asistente de Apoyo Emocional v3.0

**Natalia** es una psicóloga de apoyo emocional con IA para **Imagine Apps**, con **conversación VOZ A VOZ en tiempo real** como una llamada telefónica. Integra test de personalidad para ofrecer apoyo personalizado tanto en aspectos laborales como personales.

---

## ✨ Características Principales

### 🎯 Sistema Completo de Onboarding
- **Captura de nombre**: Experiencia personalizada desde el inicio
- **Test de personalidad MBTI**: 14 preguntas optimizadas
- **Análisis emocional**: Evaluación de estrés, ansiedad y motivación
- **Perfil laboral**: Estilo de colaboración, tolerancia al cambio
- **Perfil social**: Estilo de comunicación y resolución de conflictos

### 🤖 IA Personalizada con Gemini 2.0
- **Google Gemini 2.0 Flash**: IA conversacional de última generación
- **Prompt dinámico**: Se adapta al perfil del usuario
- **Contexto persistente**: Recuerda información entre sesiones
- **Recomendaciones específicas**: Basadas en el perfil emocional

### 🎤 Conversación VOZ A VOZ en Tiempo Real (NUEVO v3.0)
- **Web Speech API**: Reconocimiento de voz del usuario en español
- **Transcripción en tiempo real**: Muestra lo que estás diciendo mientras hablas
- **Sin teclado**: 100% conversación por voz, como una llamada telefónica
- **ElevenLabs TTS**: Respuestas de Natalia con voz natural de alta calidad
- **Flujo completo**: Hablas → Natalia escucha → piensa → responde con voz
- **Indicadores visuales**: Estados claros (escuchando, procesando, hablando)

### 💬 Apoyo Integral
- **Apoyo Laboral**: Estrés, burnout, síndrome del impostor, relaciones de equipo
- **Apoyo Personal**: Bienestar emocional, ansiedad, autoestima, relaciones
- **Enfoque Profesional**: Natalia es psicóloga especializada en tech
- **24/7 Disponible**: Siempre lista para escuchar y apoyar

### 🎨 Interfaz Moderna
- **Modo oscuro/claro**: Toggle con persistencia
- **Gradientes y animaciones**: Diseño estilo Jarvis (Iron Man)
- **Responsive**: Optimizado para móvil, tablet y escritorio
- **Efectos glassmorphism**: Interfaz premium y profesional
- **Estrellas animadas**: Fondo dinámico y atractivo

---

## 📋 Flujo de Usuario

```
1. Bienvenida → Usuario ingresa su nombre
   ↓
2. Test de Personalidad → 14 preguntas (MBTI + emocional + laboral)
   ↓
3. Resultados → Muestra tipo de personalidad y descripción
   ↓
4. Conversación VOZ A VOZ con Natalia 🎤🔊
   • Usuario toca el micrófono 🎤
   • HABLA su mensaje (Web Speech API transcribe en tiempo real)
   • Transcripción aparece en pantalla
   • Al terminar de hablar, se envía a Gemini
   • Gemini genera respuesta inteligente 🤖
   • ElevenLabs convierte respuesta a voz 🔊
   • Audio se reproduce automáticamente
   • Usuario ESCUCHA la respuesta de Natalia
   • Listo para siguiente turno de conversación
   ↓
5. Sesiones futuras → Recuerda contexto (expira en 30 días)
```

---

## 🚀 Inicio Rápido

### Instalación
```bash
cd /home/user/webapp
npm install
```

### Desarrollo
```bash
# Construir el proyecto
npm run build

# Iniciar servidor de desarrollo con PM2
pm2 start ecosystem.config.cjs

# Verificar servicio
npm run test

# Ver logs
pm2 logs natalia-app --nostream
```

### Reiniciar Servicio
```bash
# Limpiar puerto
npm run clean-port

# Reconstruir y reiniciar
npm run build
pm2 restart natalia-app

# O forzar recreación
pm2 delete natalia-app
pm2 start ecosystem.config.cjs
```

---

## 🌐 Despliegue a Cloudflare Pages

### Requisitos Previos
1. **Cuenta de Cloudflare**: Con acceso a Pages
2. **API Token**: Configurado en el sandbox
3. **Wrangler CLI**: Incluido en dependencias

### Despliegue
```bash
# Setup de Cloudflare API (REQUERIDO)
# Ejecutar primero desde el assistant

# Construir proyecto
npm run build

# Crear proyecto en Cloudflare Pages
npx wrangler pages project create natalia-imagine-apps \
  --production-branch main \
  --compatibility-date 2024-01-01

# Desplegar
npm run deploy:prod
```

### URLs de Despliegue
- **Producción**: `https://natalia-imagine-apps.pages.dev`
- **Preview**: `https://[branch].natalia-imagine-apps.pages.dev`

---

## 📁 Estructura del Proyecto

```
natalia-imagine-apps/
├── public/
│   ├── index.html              # HTML principal con todos los pasos
│   └── static/
│       ├── config.js           # Configuración y API setup
│       ├── personality.js      # Sistema de test y análisis
│       └── app.js              # Lógica principal de la app
├── dist/                       # Build output (generado)
├── vite.config.ts              # Configuración de Vite
├── wrangler.jsonc              # Configuración de Cloudflare
├── package.json                # Dependencias y scripts
├── ecosystem.config.cjs        # PM2 para desarrollo
└── README.md                   # Esta documentación
```

---

## 🔧 Configuración

### API Keys
Las API keys están en `public/static/config.js`:
```javascript
const CONFIG = {
    GEMINI_API_KEY: 'tu-api-key-aqui',
    // ...
}
```

⚠️ **IMPORTANTE**: Para producción, considera usar variables de entorno o un proxy backend.

### Almacenamiento Local
La aplicación usa `localStorage` para:
- **Nombre del usuario**: Persistente
- **Contexto del test**: Expira en 30 días
- **Historial de conversación**: Últimos 50 mensajes
- **Preferencia de dark mode**: Persistente

---

## 🧠 Sistema de Personalización

### Prompt Dinámico
Natalia ajusta su comportamiento según el perfil:

```javascript
// Ejemplo de contexto generado
{
  personality: {
    mbtiType: "INFP",
    mbtiTitle: "El Mediador",
    description: "..."
  },
  emotionalState: {
    stressLevel: "high",      // high/medium/low
    anxietyLevel: "medium",
    motivationLevel: "low",
    needsAttention: true       // Flag crítico
  },
  workContext: {
    helpSeekingTendency: "low", // Usuario no pide ayuda
    changeTolerance: "low",     // Frustra los cambios
    recommendations: [...]
  }
}
```

### Adaptaciones Automáticas

**Si el usuario tiene:**
- **Alto estrés + ansiedad** → Natalia prioriza contención emocional
- **Baja tendencia a pedir ayuda** → Natalia ofrece apoyo proactivamente
- **Introversión (I)** → Respeta necesidad de tiempo a solas
- **Baja tolerancia al cambio** → Sugiere estrategias de adaptación

---

## 🎨 Personalización de Estilos

### Colores (Tailwind Config)
```javascript
colors: {
  primary: { 50-900 }, // Azules
  accent: {
    purple: '#7b2ff7',
    pink: '#ff0099',
    cyan: '#00f2ff'
  }
}
```

### Dark Mode
```javascript
// Auto-detecta preferencia del sistema
// Toggle manual con persistencia
document.documentElement.classList.toggle('dark');
```

---

## 🔍 Solución de Problemas

### Error 403 de Gemini API
**Causa**: API key inválida o sin permisos
**Solución**: Verifica que la API key tenga acceso a `generativelanguage.googleapis.com`

### Test no carga preguntas
**Causa**: `PERSONALITY.renderQuestions()` no se ejecutó
**Solución**: Verifica que los scripts se carguen en orden:
1. `config.js`
2. `personality.js`
3. `app.js`

### Chat no responde
**Causa**: Contexto no guardado o error de API
**Solución**:
1. Verifica `localStorage` en DevTools
2. Revisa la consola para errores de API
3. Prueba limpiar localStorage y reiniciar

### Puerto 3000 ocupado
```bash
npm run clean-port
pm2 delete natalia-app
pm2 start ecosystem.config.cjs
```

---

## 📊 Datos Técnicos

### Dimensiones del Test
- **MBTI Core**: EI, SN, TF, JP (4 preguntas)
- **Emocional**: Estrés, Ansiedad, Motivación (3 preguntas)
- **Laboral**: Colaboración, Ayuda, Cambio, Reconocimiento (4 preguntas)
- **Social**: Comunicación, Conflictos, Relaciones (3 preguntas)
- **Total**: 14 preguntas con escala Likert -3 a +3

### Performance
- **Tamaño total**: ~70KB (HTML + JS + CSS)
- **Tiempo de carga**: <2s
- **API latency**: 2-5s (Gemini)
- **Límite de conversación**: 50 mensajes

---

## 🔐 Seguridad y Privacidad

### Datos Guardados Localmente
- Nombre del usuario
- Resultados del test de personalidad
- Historial de conversación

### Datos Enviados a APIs
- **Gemini**: Mensajes + contexto del usuario
- **NO se envía**: Información personal identificable

### Recomendaciones
- No compartir información médica sensible
- Natalia NO reemplaza terapia profesional
- En crisis, buscar ayuda profesional inmediata

---

## 🚧 Próximas Mejoras

- [ ] Exportar conversaciones en PDF
- [ ] Gráficas de evolución emocional
- [ ] Notificaciones de check-in semanal
- [ ] Integración con calendario
- [ ] Modo offline con respuestas locales
- [ ] Síntesis de voz (ElevenLabs TTS)
- [ ] Reconocimiento de voz

---

## 📄 Licencia

MIT License - Libre para uso personal y comercial

---

## 💙 Créditos

- **Concepto**: Asistente de apoyo emocional para Imagine Apps
- **Diseño**: Inspirado en Jarvis (Iron Man)
- **IA**: Google Gemini 2.0 Flash
- **Framework**: Vanilla JavaScript + TailwindCSS
- **Despliegue**: Cloudflare Pages

---

## 📞 Soporte

Si encuentras problemas:
1. Revisa la consola del navegador (F12)
2. Verifica las API keys en `config.js`
3. Limpia `localStorage` y prueba de nuevo
4. Revisa los logs de PM2: `pm2 logs natalia-app`

---

**¡Natalia está lista para apoyarte! 💙**

*Versión 2.0 - Enero 2025*
