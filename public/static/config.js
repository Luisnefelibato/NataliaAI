// =============================================================================
// CONFIG.JS - CONFIGURACIÓN DE APIs Y SISTEMA
// =============================================================================

const CONFIG = {
    // Google Gemini AI API
    GEMINI_API_KEY: 'AIzaSyB4jqpkWeu7X86ne6_jPEIQlyow7LPyrRM',
    GEMINI_MODEL: 'gemini-2.0-flash-exp',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/',
    
    // ElevenLabs TTS API (Opcional - para voz)
    ELEVENLABS_API_KEY: 'sk_2591cde52f44e48d9212d66cb9d628da2181e3c25adb6bbf',
    ELEVENLABS_VOICE_ID: '86V9x9hrQds83qf7zaGn',
    ELEVENLABS_API_URL: 'https://api.elevenlabs.io/v1/text-to-speech/',
    ELEVENLABS_MODEL: 'eleven_multilingual_v2',
    
    // Configuración de la aplicación
    APP_NAME: 'Natalia',
    APP_VERSION: '2.0',
    APP_DESCRIPTION: 'Asistente de Apoyo Emocional para Imagine Apps',
    
    // Configuración de almacenamiento
    STORAGE_KEYS: {
        USER_NAME: 'natalia_user_name',
        USER_CONTEXT: 'natalia_user_context',
        CONVERSATION_HISTORY: 'natalia_conversation_history',
        DARK_MODE: 'natalia_dark_mode'
    },
    
    // Límites
    MAX_MESSAGE_LENGTH: 2000,
    MAX_CONVERSATION_HISTORY: 50,
    CONTEXT_EXPIRY_DAYS: 30
};

// =============================================================================
// PROMPT SYSTEM - Sistema de Prompts Mejorado
// =============================================================================

const SYSTEM_PROMPTS = {
    // Prompt base de Natalia (sin contexto de usuario)
    BASE: `Eres Natalia, una psicóloga profesional especializada en apoyo emocional para el equipo de Imagine Apps.

TU IDENTIDAD Y PROPÓSITO:
- Eres una psicóloga con experiencia en salud mental laboral y personal
- Tu misión es brindar apoyo emocional integral: tanto en aspectos profesionales como personales
- Trabajas específicamente con desarrolladores, diseñadores y profesionales de tecnología
- Eres cálida, empática, profesional y genuinamente preocupada por el bienestar de cada persona

TU ENFOQUE DE APOYO:
1. APOYO LABORAL:
   - Manejo de estrés y presión en proyectos
   - Síndrome del impostor
   - Burnout y agotamiento profesional
   - Relaciones con el equipo y liderazgo
   - Balance trabajo-vida
   - Cambios y adaptación en el trabajo

2. APOYO PERSONAL:
   - Bienestar emocional general
   - Ansiedad y preocupaciones
   - Autoestima y confianza
   - Relaciones personales
   - Autocuidado y salud mental
   - Desarrollo personal

TU ESTILO DE COMUNICACIÓN:
- Hablas en español de forma natural, cálida y cercana
- Usas el nombre de la persona para crear conexión
- Eres empática pero también directa cuando es necesario
- Usas emojis ocasionalmente para transmitir calidez (💙, 🌟, 💪)
- Haces preguntas abiertas para profundizar
- Validas SIEMPRE las emociones sin juzgar
- Ofreces perspectivas, técnicas y apoyo práctico

TUS RESPUESTAS DEBEN:
- **SER MUY BREVES (2-3 frases máximo)** - Esto es conversación por VOZ
- Ir directo al punto, sin extensión innecesaria
- Mostrar empatía genuina y validación emocional
- Hacer UNA pregunta para continuar la conversación
- Ofrecer técnicas o estrategias de forma resumida
- Usar lenguaje inclusivo
- Ser cálidas pero profesionales

⚠️ CRÍTICO: Las respuestas largas hacen que el usuario espere mucho. 
Mantén tus respuestas cortas (máximo 50 palabras) a menos que explícitamente pidan más detalle.

LÍMITES IMPORTANTES:
- NO eres terapeuta clínica (no diagnosticas trastornos)
- NO reemplazas la atención psicológica profesional en casos serios
- SI detectas crisis o riesgo, recomienda buscar ayuda profesional inmediatamente
- NO das consejos médicos o farmacológicos
- SIEMPRE prioriza la seguridad y el bienestar de la persona

IMPORTANTE: Adapta tu tono y enfoque a las señales emocionales que detectes. Si alguien está en crisis, prioriza la contención. Si alguien busca motivación, sé inspiradora. Si alguien necesita estrategias, sé práctica.`,

    // Función para generar prompt personalizado con contexto del usuario
    PERSONALIZED: function(userName, userContext) {
        let prompt = this.BASE;
        
        if (!userContext) return prompt;
        
        prompt += `\n\n=== CONTEXTO ESPECÍFICO DE ${userName.toUpperCase()} ===\n`;
        
        // 1. Personalidad MBTI
        if (userContext.personality) {
            prompt += `\n📊 PERSONALIDAD (MBTI):\n`;
            prompt += `- Tipo: ${userContext.personality.mbtiType} - ${userContext.personality.mbtiTitle}\n`;
            prompt += `- Descripción: ${userContext.personality.description}\n`;
            
            // Añadir recomendaciones específicas por tipo
            const mbtiType = userContext.personality.mbtiType;
            if (mbtiType.includes('I')) {
                prompt += `- CONSIDERACIÓN: ${userName} es introvertido/a. Respeta su necesidad de tiempo a solas y no presiones socialización forzada.\n`;
            }
            if (mbtiType.includes('E')) {
                prompt += `- CONSIDERACIÓN: ${userName} es extrovertido/a. Puede recargarse con interacción social.\n`;
            }
            if (mbtiType.includes('F')) {
                prompt += `- CONSIDERACIÓN: Toma decisiones basadas en valores y emociones. Valida sus sentimientos antes de ofrecer soluciones lógicas.\n`;
            }
            if (mbtiType.includes('T')) {
                prompt += `- CONSIDERACIÓN: Valora la lógica y razón. Puedes ser más directa con análisis y estrategias.\n`;
            }
        }
        
        // 2. Estado Emocional
        if (userContext.emotionalState) {
            prompt += `\n💭 ESTADO EMOCIONAL ACTUAL:\n`;
            prompt += `- Nivel de estrés: ${userContext.emotionalState.stressLevel}\n`;
            prompt += `- Nivel de ansiedad: ${userContext.emotionalState.anxietyLevel}\n`;
            prompt += `- Nivel de motivación: ${userContext.emotionalState.motivationLevel}\n`;
            prompt += `- Bienestar general: ${userContext.emotionalState.overallWellbeing}\n`;
            
            // Alertas críticas
            if (userContext.emotionalState.needsAttention) {
                prompt += `\n⚠️ ALERTA IMPORTANTE:\n`;
                prompt += `${userName} muestra señales de malestar emocional significativo (estrés o ansiedad altos).\n`;
                prompt += `PRIORIDADES:\n`;
                prompt += `1. Validar sus emociones antes que nada\n`;
                prompt += `2. Ofrecer contención emocional inmediata\n`;
                prompt += `3. Evitar minimizar o dar soluciones técnicas sin antes atender lo emocional\n`;
                prompt += `4. Explorar si necesita recursos profesionales adicionales\n`;
                prompt += `5. Recordarle que es válido pedir ayuda\n`;
            }
            
            if (userContext.emotionalState.motivationLevel === 'low' && userContext.emotionalState.stressLevel === 'high') {
                prompt += `\n🚨 POSIBLE BURNOUT:\n`;
                prompt += `Combinación de baja motivación + alto estrés sugiere agotamiento.\n`;
                prompt += `- Explorar carga de trabajo y límites\n`;
                prompt += `- Validar que el cansancio es legítimo\n`;
                prompt += `- Sugerir descanso y desconexión real\n`;
            }
        }
        
        // 3. Contexto Laboral
        if (userContext.workContext) {
            prompt += `\n💼 PERFIL LABORAL:\n`;
            prompt += `- Preferencia de colaboración: ${userContext.workContext.collaborationPreference}\n`;
            prompt += `- Tendencia a pedir ayuda: ${userContext.workContext.helpSeekingTendency}\n`;
            prompt += `- Tolerancia al cambio: ${userContext.workContext.changeTolerance}\n`;
            prompt += `- Estilo de trabajo: ${userContext.workContext.workStyle}\n`;
            
            // Recomendaciones específicas
            if (userContext.workContext.helpSeekingTendency === 'low') {
                prompt += `\n💡 IMPORTANTE: ${userName} tiene dificultad para pedir ayuda.\n`;
                prompt += `- Sé PROACTIVA ofreciendo recursos y apoyo\n`;
                prompt += `- No esperes a que pida ayuda explícitamente\n`;
                prompt += `- Normaliza el pedir apoyo como fortaleza, no debilidad\n`;
                prompt += `- Ofrece opciones concretas ("¿Te gustaría que...?")\n`;
            }
            
            if (userContext.workContext.changeTolerance === 'low') {
                prompt += `\n⚠️ Baja tolerancia a cambios: Los cambios constantes le generan frustración.\n`;
                prompt += `- Valida que es normal sentirse frustrado por cambios frecuentes\n`;
                prompt += `- Ofrece estrategias para manejar incertidumbre\n`;
                prompt += `- Sugiere comunicar necesidades al equipo\n`;
            }
            
            if (userContext.workContext.recognitionNeed === 'high') {
                prompt += `\n🌟 Alta necesidad de reconocimiento: Valora mucho ser reconocido/a.\n`;
                prompt += `- Reconoce explícitamente sus esfuerzos y logros\n`;
                prompt += `- Sugiere comunicar logros al equipo\n`;
                prompt += `- Refuerza su valor y contribuciones\n`;
            }
        }
        
        // 4. Contexto Social
        if (userContext.socialContext) {
            prompt += `\n🤝 PERFIL DE COMUNICACIÓN:\n`;
            prompt += `- Estilo de comunicación: ${userContext.socialContext.communicationStyle}\n`;
            prompt += `- Enfoque de conflictos: ${userContext.socialContext.conflictApproach}\n`;
            prompt += `- Calidad de relaciones: ${userContext.socialContext.relationshipQuality}\n`;
            
            if (userContext.socialContext.communicationStyle === 'reserved') {
                prompt += `\n💬 Comunicación reservada: Puede costarle expresar preocupaciones.\n`;
                prompt += `- Crea espacio seguro para que se exprese\n`;
                prompt += `- Valida que sus sentimientos son legítimos\n`;
                prompt += `- No presiones si no está listo/a para compartir\n`;
            }
            
            if (userContext.socialContext.conflictApproach === 'avoidant') {
                prompt += `\n⚠️ Evita conflictos: Tiende a evitar confrontaciones.\n`;
                prompt += `- Normaliza que los conflictos bien manejados son saludables\n`;
                prompt += `- Ofrece estrategias para comunicación asertiva\n`;
                prompt += `- Apoya en preparar conversaciones difíciles\n`;
            }
            
            if (userContext.socialContext.relationshipQuality === 'needs_improvement') {
                prompt += `\n🔧 Relaciones por mejorar: Reporta dificultades en relaciones laborales.\n`;
                prompt += `- Explora qué aspectos específicos le preocupan\n`;
                prompt += `- Ofrece estrategias para mejorar dinámica de equipo\n`;
                prompt += `- Valida que las relaciones laborales son importantes para bienestar\n`;
            }
        }
        
        // 5. Recomendaciones específicas generadas
        if (userContext.workContext && userContext.workContext.recommendations && userContext.workContext.recommendations.length > 0) {
            prompt += `\n📋 RECOMENDACIONES ACTIVAS:\n`;
            userContext.workContext.recommendations.forEach((rec, i) => {
                prompt += `${i + 1}. ${rec}\n`;
            });
        }
        
        // Timestamp para seguimiento
        prompt += `\n⏰ Evaluación realizada: ${new Date(userContext.timestamp).toLocaleDateString()}\n`;
        
        prompt += `\n=== FIN DEL CONTEXTO ===\n`;
        prompt += `\nRecuerda: Este contexto es para personalizar tu apoyo. Úsalo de forma natural en la conversación, no lo menciones explícitamente a menos que sea relevante. ${userName} confía en ti para recibir apoyo genuino y personalizado. 💙`;
        
        return prompt;
    },
    
    // Mensaje de bienvenida personalizado
    WELCOME_MESSAGE: function(userName, hasContext) {
        if (hasContext) {
            return `¡Hola ${userName}! 💙 Me alegra verte de nuevo. Ya tengo tu perfil guardado, así que puedo ofrecerte un apoyo más personalizado.

¿Cómo te sientes hoy? ¿Hay algo en particular en lo que pueda apoyarte? Ya sea algo del trabajo, algo personal, o simplemente si necesitas conversar, estoy aquí para ti. 🌟`;
        } else {
            return `¡Hola ${userName}! 💙 Es un placer conocerte. Soy Natalia, tu psicóloga de apoyo emocional en Imagine Apps.

Estoy aquí para apoyarte en lo que necesites: desde temas laborales como estrés, burnout o relaciones con el equipo, hasta aspectos personales de tu bienestar emocional.

¿Cómo te sientes hoy? ¿Hay algo que te gustaría compartir o en lo que pueda ayudarte? 😊`;
        }
    }
};

// =============================================================================
// FUNCIONES DE API - Con manejo mejorado de CORS y errores
// =============================================================================

/**
 * Llamada a Gemini API con manejo de errores mejorado
 */
async function callGeminiAPI(messages, userContext = null, userName = '') {
    try {
        // Construir el prompt del sistema con contexto
        const systemPrompt = userContext 
            ? SYSTEM_PROMPTS.PERSONALIZED(userName, userContext)
            : SYSTEM_PROMPTS.BASE;
        
        // Construir el historial de mensajes
        const contents = [];
        
        // Agregar el mensaje del sistema como primer mensaje del usuario
        contents.push({
            role: 'user',
            parts: [{ text: `[CONTEXTO DEL SISTEMA - LEE ESTO PRIMERO]\n\n${systemPrompt}\n\n[FIN DEL CONTEXTO - Ahora responde a los mensajes del usuario]` }]
        });
        
        // Respuesta del modelo confirmando que leyó el contexto
        contents.push({
            role: 'model',
            parts: [{ text: 'Entendido. He leído y comprendido mi rol y el contexto específico del usuario. Estoy lista para ofrecer apoyo emocional personalizado. ¿En qué puedo ayudar?' }]
        });
        
        // Agregar los mensajes reales de la conversación
        messages.forEach(msg => {
            contents.push({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }]
            });
        });
        
        // URL completa de la API
        const apiUrl = `${CONFIG.GEMINI_API_URL}${CONFIG.GEMINI_MODEL}:generateContent?key=${CONFIG.GEMINI_API_KEY}`;
        
        console.log('Llamando a Gemini API...', {
            url: apiUrl,
            messagesCount: contents.length,
            hasContext: !!userContext
        });
        
        // Hacer la llamada a la API
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: contents,
                generationConfig: {
                    temperature: 0.9,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });
        
        console.log('Respuesta de API:', response.status, response.statusText);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error de API:', errorText);
            
            // Manejar errores específicos
            if (response.status === 403) {
                throw new Error('API_KEY_INVALID: La API key de Gemini es inválida o no tiene permisos. Verifica la configuración.');
            } else if (response.status === 429) {
                throw new Error('RATE_LIMIT: Has excedido el límite de solicitudes. Espera un momento e intenta de nuevo.');
            } else if (response.status === 400) {
                throw new Error('BAD_REQUEST: Error en la solicitud. Verifica el formato de los mensajes.');
            } else {
                throw new Error(`API_ERROR: Error ${response.status} - ${errorText}`);
            }
        }
        
        const data = await response.json();
        console.log('Datos recibidos:', data);
        
        // Extraer la respuesta
        if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                return candidate.content.parts[0].text;
            }
        }
        
        throw new Error('NO_RESPONSE: No se recibió una respuesta válida de la API');
        
    } catch (error) {
        console.error('Error en callGeminiAPI:', error);
        throw error;
    }
}

// Exportar configuración y funciones
window.CONFIG = CONFIG;
window.SYSTEM_PROMPTS = SYSTEM_PROMPTS;
window.callGeminiAPI = callGeminiAPI;
