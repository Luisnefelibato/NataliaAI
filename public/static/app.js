// =============================================================================
// APP.JS - Lógica Principal de la Aplicación
// =============================================================================

// Estado global de la aplicación
const AppState = {
    currentStep: 'welcome',
    userName: '',
    userContext: null,
    conversationHistory: [],
    isProcessing: false,
    isListening: false,
    isSpeaking: false,
    recognition: null,
    currentAudio: null,
    silenceTimer: null,
    lastTranscript: ''
};

// =============================================================================
// INICIALIZACIÓN
// =============================================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Iniciando Natalia v2.0...');
    
    // Inicializar Dark Mode
    initDarkMode();
    
    // Generar estrellas de fondo
    generateStars();
    
    // Setup event listeners
    setupEventListeners();
    
    // Inicializar visualización JARVIS
    initJarvisVisualization();
    
    // Verificar si hay datos guardados
    checkSavedData();
    
    console.log('✅ Aplicación inicializada');
});

// =============================================================================
// DARK MODE
// =============================================================================

function initDarkMode() {
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const savedMode = localStorage.getItem(CONFIG.STORAGE_KEYS.DARK_MODE);
    
    // Aplicar modo guardado o detectar preferencia del sistema
    if (savedMode === 'true' || (!savedMode && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
    
    darkModeToggle.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        localStorage.setItem(CONFIG.STORAGE_KEYS.DARK_MODE, isDark);
    });
}

// =============================================================================
// ESTRELLAS DE FONDO
// =============================================================================

function generateStars() {
    const starsContainer = document.getElementById('stars-container');
    const starCount = window.innerWidth < 768 ? 50 : 100;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 3}s`;
        starsContainer.appendChild(star);
    }
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

function setupEventListeners() {
    // STEP 1: Nombre del usuario
    const nameForm = document.getElementById('name-form');
    if (nameForm) {
        nameForm.addEventListener('submit', handleNameSubmit);
    }
    
    // STEP 2: Test de personalidad
    const testForm = document.getElementById('personality-test-form');
    if (testForm) {
        testForm.addEventListener('submit', handleTestSubmit);
        
        // Escuchar cambios en las respuestas para actualizar progreso
        testForm.addEventListener('change', updateProgress);
    }
    
    // STEP 3: Botón para iniciar chat
    const btnStartChat = document.getElementById('btn-start-chat');
    if (btnStartChat) {
        btnStartChat.addEventListener('click', handleStartChat);
    }
    
    // STEP 4: Conversación por voz
    const btnVoice = document.getElementById('btn-voice');
    if (btnVoice) {
        btnVoice.addEventListener('click', handleVoiceToggle);
    }
    
    // Botón de reset
    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
        btnReset.addEventListener('click', handleReset);
    }
    
    // Inicializar reconocimiento de voz
    initSpeechRecognition();
}

// =============================================================================
// VERIFICAR DATOS GUARDADOS
// =============================================================================

function checkSavedData() {
    const savedName = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_NAME);
    const savedContext = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_CONTEXT);
    const savedHistory = localStorage.getItem(CONFIG.STORAGE_KEYS.CONVERSATION_HISTORY);
    
    if (savedName && savedContext) {
        AppState.userName = savedName;
        AppState.userContext = JSON.parse(savedContext);
        
        // Verificar si el contexto expiró
        const contextDate = new Date(AppState.userContext.timestamp);
        const daysSince = (Date.now() - contextDate.getTime()) / (1000 * 60 * 60 * 24);
        
        if (daysSince > CONFIG.CONTEXT_EXPIRY_DAYS) {
            console.log('⚠️ Contexto expirado, solicitando nuevo test');
            // El contexto expiró, empezar de nuevo pero mantener el nombre
            localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_CONTEXT);
            AppState.userContext = null;
            showStep('test');
            document.getElementById('greeting-name').textContent = AppState.userName;
            PERSONALITY.renderQuestions('questions-container');
        } else {
            // Tiene datos válidos, ir directo al chat
            console.log('✅ Datos válidos encontrados, cargando chat...');
            if (savedHistory) {
                AppState.conversationHistory = JSON.parse(savedHistory);
            }
            showStep('chat');
            loadConversationHistory();
            
            // Si no hay historial, enviar mensaje de bienvenida
            if (AppState.conversationHistory.length === 0) {
                sendWelcomeMessage();
            }
        }
    }
}

// =============================================================================
// STEP 1: MANEJO DE NOMBRE
// =============================================================================

function handleNameSubmit(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('user-name');
    const name = nameInput.value.trim();
    
    if (name.length < 2) {
        alert('Por favor ingresa un nombre válido (mínimo 2 caracteres)');
        return;
    }
    
    // Guardar nombre
    AppState.userName = name;
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER_NAME, name);
    
    console.log('👤 Nombre guardado:', name);
    
    // Pasar al test
    showStep('test');
    document.getElementById('greeting-name').textContent = name;
    
    // Renderizar preguntas del test
    PERSONALITY.renderQuestions('questions-container');
}

// =============================================================================
// STEP 2: MANEJO DEL TEST DE PERSONALIDAD
// =============================================================================

function handleTestSubmit(e) {
    e.preventDefault();
    
    // Recopilar respuestas
    const answers = [];
    let allAnswered = true;
    
    PERSONALITY.questions.forEach((question, index) => {
        const selected = document.querySelector(`input[name="q${index}"]:checked`);
        if (selected) {
            answers.push(parseInt(selected.value));
        } else {
            allAnswered = false;
        }
    });
    
    if (!allAnswered) {
        alert('Por favor responde todas las preguntas antes de continuar.');
        
        // Scroll a la primera pregunta sin responder
        const firstUnanswered = document.querySelector('input[required]:not(:checked)');
        if (firstUnanswered) {
            firstUnanswered.closest('.glass-effect').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }
        return;
    }
    
    console.log('📝 Test completado, procesando resultados...');
    
    // Procesar resultados
    const context = PERSONALITY.processResults(answers);
    AppState.userContext = context;
    
    // Guardar contexto
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER_CONTEXT, JSON.stringify(context));
    
    console.log('✅ Contexto generado:', context);
    
    // Mostrar resultados
    showStep('results');
    displayTestResults(context);
}

function displayTestResults(context) {
    document.getElementById('result-name').textContent = AppState.userName;
    document.getElementById('personality-result').textContent = context.personality.mbtiType;
    document.getElementById('personality-title').textContent = context.personality.mbtiTitle;
    document.getElementById('personality-description').textContent = context.personality.description;
}

function updateProgress() {
    const total = PERSONALITY.questions.length;
    let answered = 0;
    
    PERSONALITY.questions.forEach((question, index) => {
        const selected = document.querySelector(`input[name="q${index}"]:checked`);
        if (selected) answered++;
    });
    
    const percentage = (answered / total) * 100;
    
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
    
    if (progressText) {
        if (answered === total) {
            progressText.textContent = `¡Completado! ${total} de ${total} preguntas`;
        } else {
            progressText.textContent = `Pregunta ${answered + 1} de ${total}`;
        }
    }
}

// =============================================================================
// STEP 3: INICIAR CHAT
// =============================================================================

function handleStartChat() {
    console.log('💬 Iniciando chat con Natalia...');
    showStep('chat');
    sendWelcomeMessage();
}

async function sendWelcomeMessage() {
    const hasContext = AppState.userContext !== null;
    const welcomeMsg = SYSTEM_PROMPTS.WELCOME_MESSAGE(AppState.userName, hasContext);
    
    // Agregar mensaje de Natalia
    addMessageToChat('assistant', welcomeMsg);
    
    // Guardar en historial
    AppState.conversationHistory.push({
        role: 'assistant',
        content: welcomeMsg
    });
    
    saveConversationHistory();
    
    // Reproducir mensaje de bienvenida con voz
    AppState.isSpeaking = true;
    updateVoiceUI('speaking', welcomeMsg.substring(0, 100) + '...');
    updateStatus('🔊 Hablando...', 'processing');
    
    try {
        await speakText(welcomeMsg);
        AppState.isSpeaking = false;
        updateVoiceUI('idle', 'Conversación lista. Habla conmigo.');
        updateStatus('En línea', 'online');
    } catch (error) {
        console.error('❌ Error al generar voz de bienvenida:', error);
        AppState.isSpeaking = false;
        updateVoiceUI('idle');
        updateStatus('En línea', 'online');
    }
}

// =============================================================================
// STEP 4: CONVERSACIÓN POR VOZ CON NATALIA
// =============================================================================

// Inicializar Web Speech API
function initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.error('❌ Speech Recognition no soportado en este navegador');
        alert('Tu navegador no soporta reconocimiento de voz. Usa Chrome, Edge o Safari.');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    AppState.recognition = new SpeechRecognition();
    
    AppState.recognition.lang = 'es-ES';
    AppState.recognition.continuous = true;  // Cambiar a true para escuchar continuamente
    AppState.recognition.interimResults = true;
    AppState.recognition.maxAlternatives = 1;
    
    AppState.recognition.onstart = () => {
        console.log('🎤 Reconocimiento de voz iniciado');
        AppState.isListening = true;
        updateVoiceUI('listening');
    };
    
    AppState.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        
        // Actualizar último transcript
        if (finalTranscript) {
            AppState.lastTranscript += finalTranscript;
        }
        
        // Mostrar transcripción en tiempo real
        const transcriptEl = document.getElementById('voice-transcript');
        if (transcriptEl) {
            const currentText = AppState.lastTranscript + (interimTranscript || '');
            transcriptEl.textContent = currentText || 'Escuchando...';
        }
        
        // Detectar silencio: resetear timer cada vez que hay nueva entrada
        if (AppState.silenceTimer) {
            clearTimeout(AppState.silenceTimer);
        }
        
        // Si hay algo transcrito, esperar 2 segundos de silencio para procesar
        if (AppState.lastTranscript.trim().length > 0 || finalTranscript.trim().length > 0) {
            AppState.silenceTimer = setTimeout(() => {
                const fullTranscript = AppState.lastTranscript.trim();
                if (fullTranscript && !AppState.isProcessing) {
                    console.log('📝 Transcripción completa (silencio detectado):', fullTranscript);
                    AppState.recognition.stop();
                    AppState.lastTranscript = ''; // Reset
                    handleVoiceInput(fullTranscript);
                }
            }, 2000); // 2 segundos de silencio
        }
    };
    
    AppState.recognition.onerror = (event) => {
        console.error('❌ Error en reconocimiento de voz:', event.error);
        AppState.isListening = false;
        
        if (event.error === 'no-speech') {
            updateVoiceUI('idle', 'No te escuché. Intenta de nuevo.');
        } else if (event.error === 'not-allowed') {
            updateVoiceUI('idle', 'Permiso de micrófono denegado');
            alert('Necesito permiso para usar el micrófono. Por favor, permite el acceso.');
        } else {
            updateVoiceUI('idle', 'Error al escuchar. Intenta de nuevo.');
        }
    };
    
    AppState.recognition.onend = () => {
        console.log('🎤 Reconocimiento de voz terminado');
        AppState.isListening = false;
        
        // Limpiar timer de silencio
        if (AppState.silenceTimer) {
            clearTimeout(AppState.silenceTimer);
            AppState.silenceTimer = null;
        }
        
        if (!AppState.isProcessing && !AppState.isSpeaking) {
            updateVoiceUI('idle');
        }
    };
}

// Toggle de grabación de voz
function handleVoiceToggle() {
    if (AppState.isProcessing || AppState.isSpeaking) {
        console.log('⏳ Ya hay una operación en proceso...');
        return;
    }
    
    if (AppState.isListening) {
        // Detener escucha
        AppState.recognition.stop();
        updateVoiceUI('idle');
    } else {
        // Iniciar escucha
        try {
            AppState.recognition.start();
        } catch (error) {
            console.error('❌ Error al iniciar reconocimiento:', error);
            alert('Error al acceder al micrófono. Verifica los permisos.');
        }
    }
}

// Actualizar UI de control de voz
function updateVoiceUI(state, message = '') {
    const btn = document.getElementById('btn-voice');
    const statusEl = document.getElementById('voice-status');
    const transcriptEl = document.getElementById('voice-transcript');
    const pulseEl = document.getElementById('listening-pulse');
    
    if (!btn || !statusEl || !transcriptEl || !pulseEl) return;
    
    // Actualizar visualización JARVIS
    updateJarvisVisualization(state);
    
    switch (state) {
        case 'idle':
            btn.disabled = false;
            btn.classList.remove('opacity-50');
            pulseEl.classList.add('hidden');
            statusEl.textContent = message || 'Toca el micrófono para hablar';
            transcriptEl.textContent = '';
            break;
            
        case 'listening':
            btn.disabled = false;
            pulseEl.classList.remove('hidden');
            statusEl.textContent = '🎤 Escuchando...';
            transcriptEl.textContent = 'Habla ahora...';
            break;
            
        case 'processing':
            btn.disabled = true;
            btn.classList.add('opacity-50');
            pulseEl.classList.add('hidden');
            statusEl.textContent = '🤖 Natalia está pensando...';
            transcriptEl.textContent = `"${message.substring(0, 50)}..."`;
            break;
            
        case 'speaking':
            btn.disabled = true;
            btn.classList.add('opacity-50');
            pulseEl.classList.add('hidden');
            statusEl.textContent = '🔊 Natalia está hablando...';
            transcriptEl.textContent = '';
            break;
    }
}

// Procesar entrada de voz
async function handleVoiceInput(message) {
    if (!message || message.length === 0) {
        updateVoiceUI('idle', 'No te escuché. Intenta de nuevo.');
        return;
    }
    
    console.log('💬 Usuario dijo:', message);
    
    // Validar longitud
    if (message.length > CONFIG.MAX_MESSAGE_LENGTH) {
        updateVoiceUI('idle', 'Mensaje demasiado largo');
        await speakText('Tu mensaje es demasiado largo. Por favor, sé más breve.');
        return;
    }
    
    // Agregar mensaje del usuario al chat
    addMessageToChat('user', message);
    
    // Agregar al historial
    AppState.conversationHistory.push({
        role: 'user',
        content: message
    });
    
    // Actualizar UI
    updateVoiceUI('processing', `"${message}"`);
    AppState.isProcessing = true;
    updateStatus('Procesando...', 'processing');
    
    try {
        console.log('🤖 Enviando mensaje a Gemini...');
        
        const response = await callGeminiAPI(
            AppState.conversationHistory,
            AppState.userContext,
            AppState.userName
        );
        
        console.log('✅ Respuesta recibida:', response.substring(0, 100) + '...');
        
        // Agregar respuesta de Natalia al chat
        addMessageToChat('assistant', response);
        
        // Agregar al historial
        AppState.conversationHistory.push({
            role: 'assistant',
            content: response
        });
        
        // Guardar historial
        saveConversationHistory();
        
        // Estado: Gemini terminó, ahora generando voz
        AppState.isProcessing = false;
        updateVoiceUI('processing', 'Generando voz...');
        updateStatus('Generando voz...', 'processing');
        
        try {
            // speakText cambiará el estado a 'speaking' cuando el audio empiece
            await speakText(response);
            
            // Audio terminó
            AppState.isSpeaking = false;
            updateVoiceUI('idle', 'Conversación lista. Habla de nuevo.');
            updateStatus('En línea', 'online');
        } catch (voiceError) {
            console.error('❌ Error al generar voz:', voiceError);
            AppState.isSpeaking = false;
            updateVoiceUI('idle', 'Error al reproducir voz');
            updateStatus('En línea', 'online');
        }
        
    } catch (error) {
        console.error('❌ Error al procesar mensaje:', error);
        
        // Mostrar mensaje de error amigable
        let errorMessage = 'Lo siento, tuve un problema al procesar tu mensaje. ';
        
        if (error.message.includes('API_KEY_INVALID')) {
            errorMessage += 'Parece que hay un problema con la configuración de la API.';
        } else if (error.message.includes('RATE_LIMIT')) {
            errorMessage += 'He recibido demasiadas solicitudes. Espera un momento.';
        } else if (error.message.includes('NO_RESPONSE')) {
            errorMessage += 'No recibí una respuesta válida. Intenta de nuevo.';
        } else {
            errorMessage += 'Intenta de nuevo en un momento.';
        }
        
        addMessageToChat('assistant', errorMessage);
        
        // Reproducir error por voz
        try {
            await speakText(errorMessage);
        } catch (voiceError) {
            console.error('❌ Error al reproducir error:', voiceError);
        }
        
        updateVoiceUI('idle', 'Error. Intenta de nuevo.');
        updateStatus('Error', 'error');
        
        setTimeout(() => {
            updateStatus('En línea', 'online');
        }, 3000);
    } finally {
        AppState.isProcessing = false;
        AppState.isSpeaking = false;
    }
}

// =============================================================================
// JARVIS VISUALIZATION
// =============================================================================

function initJarvisVisualization() {
    const container = document.getElementById('jarvis-particles');
    if (!container) return;
    
    // Crear 16 partículas orbitales (estilo JARVIS)
    for (let i = 0; i < 16; i++) {
        const particle = document.createElement('div');
        particle.className = 'jarvis-particle';
        
        const angle = (i / 16) * 360;
        const radius = 140; // Radio de órbita
        
        // Posicionar en círculo
        const x = radius * Math.cos(angle * Math.PI / 180) + 160;
        const y = radius * Math.sin(angle * Math.PI / 180) + 160;
        
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.animationDelay = `${i * 0.1}s`;
        
        container.appendChild(particle);
    }
    
    // Animar rotación continua
    animateJarvisParticles();
}

function animateJarvisParticles() {
    const container = document.getElementById('jarvis-particles');
    if (!container) return;
    
    let rotation = 0;
    
    setInterval(() => {
        rotation += 0.5;
        container.style.transform = `rotate(${rotation}deg)`;
    }, 50);
}

function updateJarvisVisualization(state) {
    const core = document.getElementById('jarvis-core');
    const waveform = document.getElementById('jarvis-waveform');
    const statusEl = document.getElementById('jarvis-status');
    
    if (!core || !waveform || !statusEl) return;
    
    switch (state) {
        case 'idle':
            core.classList.remove('jarvis-pulse');
            waveform.classList.add('hidden');
            statusEl.innerHTML = '<p class="text-cyan-400 text-lg font-light tracking-wider">SISTEMA LISTO</p>';
            break;
            
        case 'listening':
            core.classList.add('jarvis-pulse');
            waveform.classList.add('hidden');
            statusEl.innerHTML = '<p class="text-red-400 text-lg font-light tracking-wider animate-pulse">🎤 ESCUCHANDO...</p>';
            break;
            
        case 'processing':
            core.classList.add('jarvis-pulse');
            waveform.classList.add('hidden');
            statusEl.innerHTML = '<p class="text-yellow-400 text-lg font-light tracking-wider animate-pulse">⚡ PROCESANDO...</p>';
            break;
            
        case 'speaking':
            core.classList.add('jarvis-pulse');
            waveform.classList.remove('hidden');
            statusEl.innerHTML = '<p class="text-cyan-400 text-lg font-light tracking-wider">🔊 NATALIA HABLANDO...</p>';
            break;
    }
}

// Función dummy para compatibilidad (ya no mostramos mensajes)
function addMessageToChat(role, content) {
    console.log(`[${role}]:`, content);
    // No hacemos nada - solo registramos en consola
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;
    
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.className = 'message flex justify-start';
    typingDiv.innerHTML = `
        <div class="message-assistant text-slate-800 dark:text-slate-200 max-w-[80%] px-6 py-4 rounded-2xl shadow-lg">
            <div class="loading-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function updateStatus(text, type) {
    const statusText = document.getElementById('status-text');
    const statusIndicator = document.getElementById('status-indicator');
    
    if (statusText) {
        statusText.textContent = text;
    }
    
    if (statusIndicator) {
        statusIndicator.className = 'w-2 h-2 rounded-full mr-2';
        
        if (type === 'online') {
            statusIndicator.classList.add('bg-green-400');
        } else if (type === 'processing') {
            statusIndicator.classList.add('bg-yellow-400', 'animate-pulse');
        } else if (type === 'error') {
            statusIndicator.classList.add('bg-red-400');
        }
    }
}

function loadConversationHistory() {
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = '';
    
    AppState.conversationHistory.forEach(msg => {
        addMessageToChat(msg.role, msg.content);
    });
}

function saveConversationHistory() {
    // Limitar historial
    if (AppState.conversationHistory.length > CONFIG.MAX_CONVERSATION_HISTORY) {
        AppState.conversationHistory = AppState.conversationHistory.slice(-CONFIG.MAX_CONVERSATION_HISTORY);
    }
    
    localStorage.setItem(
        CONFIG.STORAGE_KEYS.CONVERSATION_HISTORY, 
        JSON.stringify(AppState.conversationHistory)
    );
}

// =============================================================================
// NAVEGACIÓN ENTRE PASOS
// =============================================================================

function showStep(step) {
    console.log('📍 Navegando a:', step);
    
    const steps = ['welcome', 'test', 'results', 'chat'];
    
    steps.forEach(s => {
        const element = document.getElementById(`step-${s}`);
        if (element) {
            if (s === step) {
                element.classList.remove('hidden');
                element.classList.add('animate-fade-in');
            } else {
                element.classList.add('hidden');
            }
        }
    });
    
    AppState.currentStep = step;
    
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =============================================================================
// RESET / NUEVA CONVERSACIÓN
// =============================================================================

function handleReset() {
    const confirmed = confirm('¿Estás seguro de que quieres iniciar una nueva conversación? Se borrará el historial actual.');
    
    if (confirmed) {
        AppState.conversationHistory = [];
        localStorage.removeItem(CONFIG.STORAGE_KEYS.CONVERSATION_HISTORY);
        
        const messagesContainer = document.getElementById('messages-container');
        if (messagesContainer) {
            messagesContainer.innerHTML = '';
        }
        
        sendWelcomeMessage();
        
        console.log('🔄 Conversación reiniciada');
    }
}

// =============================================================================
// ELEVENLABS TEXT-TO-SPEECH
// =============================================================================

async function speakText(text) {
    console.log('🔊 Generando voz con ElevenLabs...');
    
    try {
        // Usar parámetro de streaming para reducir latencia
        const url = `${CONFIG.ELEVENLABS_API_URL}${CONFIG.ELEVENLABS_VOICE_ID}/stream`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': CONFIG.ELEVENLABS_API_KEY
            },
            body: JSON.stringify({
                text: text,
                model_id: CONFIG.ELEVENLABS_MODEL,
                voice_settings: {
                    stability: 0.4,              // Reducido para más velocidad
                    similarity_boost: 0.7,       // Reducido ligeramente
                    style: 0.0,
                    use_speaker_boost: true
                },
                optimize_streaming_latency: 3,   // Máxima optimización de latencia
                output_format: "mp3_44100_128"   // Formato optimizado
            })
        });
        
        if (!response.ok) {
            throw new Error(`ElevenLabs API error: ${response.status}`);
        }
        
        // Obtener el audio como blob
        const audioBlob = await response.blob();
        
        // Crear URL del blob
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Reproducir el audio
        const audio = new Audio(audioUrl);
        
        // Guardar referencia al audio actual
        AppState.currentAudio = audio;
        
        // Promesa para esperar a que termine la reproducción
        return new Promise((resolve, reject) => {
            audio.onplay = () => {
                console.log('🔊 Reproduciendo audio...');
                // AHORA SÍ cambiar a estado "HABLANDO"
                AppState.isSpeaking = true;
                updateVoiceUI('speaking', '');
                updateStatus('🔊 Hablando...', 'processing');
            };
            
            audio.onended = () => {
                console.log('✅ Audio reproducido completamente');
                URL.revokeObjectURL(audioUrl); // Limpiar memoria
                AppState.currentAudio = null;
                resolve();
            };
            
            audio.onerror = (error) => {
                console.error('❌ Error al reproducir audio:', error);
                URL.revokeObjectURL(audioUrl);
                AppState.currentAudio = null;
                reject(error);
            };
            
            audio.play().catch(error => {
                console.error('❌ Error al iniciar reproducción:', error);
                AppState.currentAudio = null;
                reject(error);
            });
        });
        
    } catch (error) {
        console.error('❌ Error en speakText:', error);
        throw error;
    }
}

// =============================================================================
// UTILIDADES
// =============================================================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Exportar estado para debugging
window.AppState = AppState;

console.log('✅ app.js cargado completamente');
