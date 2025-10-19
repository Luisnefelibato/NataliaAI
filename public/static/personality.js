// =============================================================================
// PERSONALITY.JS - Sistema de Test de Personalidad y Análisis
// =============================================================================

// Base de datos de preguntas optimizada
const PERSONALITY_QUESTIONS = [
    // PERSONALIDAD CORE - MBTI (4 preguntas)
    { 
        text: "Te sientes con energía después de pasar tiempo con mucha gente.", 
        dimension: 'EI', 
        direction: 1, 
        category: 'personality' 
    },
    { 
        text: "Te centras más en los detalles y en lo que es real y presente.", 
        dimension: 'SN', 
        direction: 1, 
        category: 'personality' 
    },
    { 
        text: "Tus decisiones se basan más en la lógica y la razón que en los sentimientos.", 
        dimension: 'TF', 
        direction: 1, 
        category: 'personality' 
    },
    { 
        text: "Te gusta tener un plan claro y seguirlo; no te gustan las sorpresas.", 
        dimension: 'JP', 
        direction: 1, 
        category: 'personality' 
    },
    
    // BIENESTAR EMOCIONAL (3 preguntas)
    { 
        text: "Últimamente me siento abrumado/a por las demandas del trabajo.", 
        dimension: 'STRESS', 
        direction: 1, 
        category: 'emotional' 
    },
    { 
        text: "Me preocupa constantemente si estoy haciendo bien mi trabajo.", 
        dimension: 'ANXIETY', 
        direction: 1, 
        category: 'emotional' 
    },
    { 
        text: "Me siento motivado/a y energizado/a con mis proyectos actuales.", 
        dimension: 'MOTIVATION', 
        direction: 1, 
        category: 'emotional' 
    },
    
    // CONTEXTO LABORAL (4 preguntas)
    { 
        text: "Disfruto trabajando en equipo y colaborando en proyectos.", 
        dimension: 'COLLABORATION', 
        direction: 1, 
        category: 'work' 
    },
    { 
        text: "Me siento cómodo/a pidiendo ayuda cuando enfrento problemas técnicos.", 
        dimension: 'HELP_SEEKING', 
        direction: 1, 
        category: 'work' 
    },
    { 
        text: "Los cambios constantes en los requerimientos me generan frustración.", 
        dimension: 'CHANGE_TOLERANCE', 
        direction: -1, 
        category: 'work' 
    },
    { 
        text: "Me siento valorado/a por mis contribuciones al proyecto.", 
        dimension: 'RECOGNITION', 
        direction: 1, 
        category: 'work' 
    },
    
    // COMUNICACIÓN Y RELACIONES (3 preguntas)
    { 
        text: "Me resulta fácil expresar mis preocupaciones al equipo.", 
        dimension: 'COMMUNICATION', 
        direction: 1, 
        category: 'social' 
    },
    { 
        text: "Prefiero resolver conflictos de manera directa y abierta.", 
        dimension: 'CONFLICT_RESOLUTION', 
        direction: 1, 
        category: 'social' 
    },
    { 
        text: "Tengo buenas relaciones con mis compañeros de trabajo.", 
        dimension: 'RELATIONSHIPS', 
        direction: 1, 
        category: 'social' 
    }
];

// Títulos de personalidad MBTI
const PERSONALITY_TITLES = {
    'ISTJ': 'El Logista',
    'ISFJ': 'El Defensor',
    'INFJ': 'El Abogado',
    'INTJ': 'El Arquitecto',
    'ISTP': 'El Virtuoso',
    'ISFP': 'El Aventurero',
    'INFP': 'El Mediador',
    'INTP': 'El Lógico',
    'ESTP': 'El Emprendedor',
    'ESFP': 'El Animador',
    'ENFP': 'El Activista',
    'ENTP': 'El Innovador',
    'ESTJ': 'El Ejecutivo',
    'ESFJ': 'El Cónsul',
    'ENFJ': 'El Protagonista',
    'ENTJ': 'El Comandante'
};

// Descripciones de personalidad
const PERSONALITY_DESCRIPTIONS = {
    'ISTJ': 'Personas prácticas y orientadas a los hechos, cuya fiabilidad no puede ser puesta en duda.',
    'ISFJ': 'Protectores muy dedicados y cálidos, siempre listos para defender a sus seres queridos.',
    'INFJ': 'Callados y místicos, que sin embargo son inspiradores e idealistas incansables.',
    'INTJ': 'Pensadores imaginativos y estratégicos, con un plan para todo.',
    'ISTP': 'Experimentadores audaces y prácticos, maestros de todo tipo de herramientas.',
    'ISFP': 'Artistas flexibles y encantadores, siempre listos para explorar y experimentar algo nuevo.',
    'INFP': 'Personas poéticas, amables y altruistas, siempre dispuestas a ayudar a una buena causa.',
    'INTP': 'Inventores innovadores con una sed insaciable de conocimiento.',
    'ESTP': 'Personas inteligentes, enérgicas y muy perspicaces, que realmente disfrutan viviendo al límite.',
    'ESFP': 'Animadores espontáneos, enérgicos y entusiastas. La vida nunca es aburrida a su alrededor.',
    'ENFP': 'Espíritus libres entusiastas, creativos y sociables, que siempre pueden encontrar una razón para sonreír.',
    'ENTP': 'Pensadores inteligentes y curiosos que no pueden resistir un desafío intelectual.',
    'ESTJ': 'Excelentes administradores, inigualables en la gestión de cosas o personas.',
    'ESFJ': 'Personas extraordinariamente afectuosas, sociales y populares, siempre dispuestas a ayudar.',
    'ENFJ': 'Líderes carismáticos e inspiradores, capaces de cautivar a quienes los escuchan.',
    'ENTJ': 'Líderes audaces, imaginativos y de voluntad fuerte, siempre en busca de un camino, o creando uno.'
};

// =============================================================================
// FUNCIONES DE ANÁLISIS
// =============================================================================

/**
 * Normalizar puntuación a escala 0-1
 */
function normalizeScore(score, min, max) {
    return (score - min) / (max - min);
}

/**
 * Calcular perfil emocional
 */
function calculateEmotionalProfile(scores) {
    // Normalizar puntuaciones (rango posible: -9 a 9 para cada dimensión)
    const normalizedStress = normalizeScore(scores.STRESS, -9, 9);
    const normalizedAnxiety = normalizeScore(scores.ANXIETY, -3, 3);
    const normalizedMotivation = normalizeScore(scores.MOTIVATION, -3, 3);
    
    // Calcular niveles
    const stressLevel = normalizedStress > 0.6 ? 'high' : normalizedStress > 0.3 ? 'medium' : 'low';
    const anxietyLevel = normalizedAnxiety > 0.6 ? 'high' : normalizedAnxiety > 0.3 ? 'medium' : 'low';
    const motivationLevel = normalizedMotivation > 0.6 ? 'high' : normalizedMotivation > 0.3 ? 'medium' : 'low';
    
    // Calcular bienestar compuesto
    const wellbeingScore = (
        (1 - normalizedStress) * 0.4 +
        (1 - normalizedAnxiety) * 0.3 +
        normalizedMotivation * 0.3
    );
    
    const overallWellbeing = wellbeingScore > 0.7 ? 'good' : wellbeingScore > 0.4 ? 'moderate' : 'concerning';
    
    // Detectar patrones específicos
    const alerts = [];
    
    if (stressLevel === 'high' && anxietyLevel === 'high') {
        alerts.push({
            severity: 'high',
            type: 'stress_anxiety',
            message: 'Alto estrés y ansiedad detectados',
            recommendations: [
                'Técnicas de respiración profunda',
                'Pausas frecuentes durante el día',
                'Considerar hablar con un profesional'
            ]
        });
    }
    
    if (motivationLevel === 'low' && stressLevel === 'high') {
        alerts.push({
            severity: 'high',
            type: 'burnout',
            message: 'Posibles señales de burnout',
            recommendations: [
                'Evaluar carga de trabajo actual',
                'Establecer límites claros',
                'Priorizar descanso y desconexión'
            ]
        });
    }
    
    if (anxietyLevel === 'high' && motivationLevel === 'high') {
        alerts.push({
            severity: 'medium',
            type: 'high_achiever_anxiety',
            message: 'Ansiedad de alto rendimiento',
            recommendations: [
                'Practicar autocompasión',
                'Celebrar logros pequeños',
                'Desafiar pensamientos perfeccionistas'
            ]
        });
    }
    
    return {
        stressLevel,
        anxietyLevel,
        motivationLevel,
        overallWellbeing,
        wellbeingScore,
        normalizedScores: {
            stress: normalizedStress,
            anxiety: normalizedAnxiety,
            motivation: normalizedMotivation
        },
        alerts,
        needsAttention: overallWellbeing === 'concerning' || alerts.some(a => a.severity === 'high')
    };
}

/**
 * Calcular perfil laboral
 */
function calculateWorkProfile(scores) {
    const normalizedCollab = normalizeScore(scores.COLLABORATION, -3, 3);
    const normalizedHelp = normalizeScore(scores.HELP_SEEKING, -3, 3);
    const normalizedChange = normalizeScore(scores.CHANGE_TOLERANCE, -3, 3);
    const normalizedRecog = normalizeScore(scores.RECOGNITION, -3, 3);
    
    const collaborationPreference = normalizedCollab > 0.6 ? 'collaborative' : normalizedCollab > 0.3 ? 'mixed' : 'independent';
    const helpSeekingTendency = normalizedHelp > 0.6 ? 'high' : normalizedHelp > 0.3 ? 'medium' : 'low';
    const changeTolerance = normalizedChange > 0.6 ? 'high' : normalizedChange > 0.3 ? 'medium' : 'low';
    const recognitionNeed = normalizedRecog > 0.6 ? 'high' : normalizedRecog > 0.3 ? 'medium' : 'low';
    
    const workStyle = `${collaborationPreference} con tendencia ${helpSeekingTendency} a pedir ayuda`;
    
    return {
        collaborationPreference,
        helpSeekingTendency,
        changeTolerance,
        recognitionNeed,
        workStyle
    };
}

/**
 * Calcular perfil social
 */
function calculateSocialProfile(scores) {
    const normalizedComm = normalizeScore(scores.COMMUNICATION, -3, 3);
    const normalizedConflict = normalizeScore(scores.CONFLICT_RESOLUTION, -3, 3);
    const normalizedRel = normalizeScore(scores.RELATIONSHIPS, -3, 3);
    
    const communicationStyle = normalizedComm > 0.6 ? 'open' : normalizedComm > 0.3 ? 'moderate' : 'reserved';
    const conflictApproach = normalizedConflict > 0.6 ? 'direct' : normalizedConflict > 0.3 ? 'balanced' : 'avoidant';
    const relationshipQuality = normalizedRel > 0.6 ? 'strong' : normalizedRel > 0.3 ? 'good' : 'needs_improvement';
    
    return {
        communicationStyle,
        conflictApproach,
        relationshipQuality
    };
}

/**
 * Generar recomendaciones específicas
 */
function generateWorkRecommendations(workProfile, emotionalProfile) {
    const recommendations = [];
    
    // Basado en estado emocional
    if (emotionalProfile.overallWellbeing === 'concerning') {
        recommendations.push("Priorizar apoyo emocional y recursos de bienestar");
    }
    
    if (emotionalProfile.alerts.length > 0) {
        emotionalProfile.alerts.forEach(alert => {
            recommendations.push(...alert.recommendations);
        });
    }
    
    // Basado en estilo de trabajo
    if (workProfile.helpSeekingTendency === 'low') {
        recommendations.push("Ofrecer apoyo técnico de forma proactiva");
    }
    
    if (workProfile.changeTolerance === 'low' && emotionalProfile.stressLevel === 'high') {
        recommendations.push("Comunicar cambios con anticipación y ofrecer estructura");
    }
    
    if (workProfile.recognitionNeed === 'high') {
        recommendations.push("Destacar logros y contribuciones regularmente");
    }
    
    if (workProfile.collaborationPreference === 'independent' && emotionalProfile.stressLevel === 'high') {
        recommendations.push("Respetar necesidad de trabajo independiente mientras se ofrece apoyo");
    }
    
    return [...new Set(recommendations)]; // Eliminar duplicados
}

/**
 * Procesar respuestas del test
 */
function processTestResults(answers) {
    // Inicializar scores
    const scores = {
        EI: 0, SN: 0, TF: 0, JP: 0,
        STRESS: 0, ANXIETY: 0, MOTIVATION: 0,
        COLLABORATION: 0, HELP_SEEKING: 0, CHANGE_TOLERANCE: 0, RECOGNITION: 0,
        COMMUNICATION: 0, CONFLICT_RESOLUTION: 0, RELATIONSHIPS: 0
    };
    
    // Calcular scores
    PERSONALITY_QUESTIONS.forEach((question, index) => {
        const value = answers[index];
        if (value !== undefined && value !== null) {
            scores[question.dimension] += value * question.direction;
        }
    });
    
    // Calcular tipo MBTI
    let mbtiType = '';
    mbtiType += scores.EI >= 0 ? 'E' : 'I';
    mbtiType += scores.SN >= 0 ? 'S' : 'N';
    mbtiType += scores.TF >= 0 ? 'T' : 'F';
    mbtiType += scores.JP >= 0 ? 'J' : 'P';
    
    // Calcular perfiles
    const emotionalProfile = calculateEmotionalProfile(scores);
    const workProfile = calculateWorkProfile(scores);
    const socialProfile = calculateSocialProfile(scores);
    
    // Generar recomendaciones
    const recommendations = generateWorkRecommendations(workProfile, emotionalProfile);
    
    // Construir contexto completo
    const context = {
        personality: {
            mbtiType,
            mbtiTitle: PERSONALITY_TITLES[mbtiType],
            description: PERSONALITY_DESCRIPTIONS[mbtiType]
        },
        emotionalState: emotionalProfile,
        workContext: {
            ...workProfile,
            recommendations
        },
        socialContext: socialProfile,
        rawScores: scores,
        timestamp: new Date().toISOString(),
        version: '2.0'
    };
    
    return context;
}

/**
 * Renderizar preguntas en el DOM
 */
function renderPersonalityQuestions(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.error('Container not found:', containerId);
        return;
    }
    
    let html = '';
    
    PERSONALITY_QUESTIONS.forEach((question, index) => {
        html += `
            <div class="glass-effect dark:glass-effect-dark rounded-2xl p-6 md:p-8 border border-white/20 dark:border-slate-700/20 transition-all hover:shadow-xl">
                <div class="flex items-start space-x-4">
                    <div class="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        ${index + 1}
                    </div>
                    <div class="flex-1">
                        <p class="text-lg md:text-xl font-medium text-slate-800 dark:text-slate-200 mb-6 leading-relaxed">
                            ${question.text}
                        </p>
                        
                        <div class="space-y-3">
                            <div class="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 px-2 mb-2">
                                <span class="font-semibold">Totalmente en desacuerdo</span>
                                <span class="bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">Neutral</span>
                                <span class="font-semibold">Totalmente de acuerdo</span>
                            </div>
                            
                            <div class="grid grid-cols-7 gap-2">
                                ${[-3, -2, -1, 0, 1, 2, 3].map(value => `
                                    <div class="radio-option">
                                        <input 
                                            type="radio" 
                                            name="q${index}" 
                                            value="${value}" 
                                            required 
                                            class="sr-only peer" 
                                            id="q${index}_${value}"
                                        >
                                        <label 
                                            for="q${index}_${value}" 
                                            class="radio-label block w-full h-14 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-600 peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-purple-500 peer-checked:text-white peer-checked:scale-105 peer-checked:shadow-lg"
                                        >
                                            ${value === 0 ? '0' : value > 0 ? `+${value}` : value}
                                        </label>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Exportar funciones
window.PERSONALITY = {
    questions: PERSONALITY_QUESTIONS,
    titles: PERSONALITY_TITLES,
    descriptions: PERSONALITY_DESCRIPTIONS,
    renderQuestions: renderPersonalityQuestions,
    processResults: processTestResults
};
