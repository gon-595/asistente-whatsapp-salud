// ============================================
// BACKEND PARA ASISTENTE WHATSAPP - TWILIO
// ============================================

// INSTALACIÓN REQUERIDA:
// npm install express twilio dotenv body-parser

// archivo: server.js
const express = require('express');
const twilio = require('twilio');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// ============================================
// BASE DE DATOS DE RESPUESTAS
// ============================================
const responseDatabase = {
  // Estados emocionales negativos
  'ansiedad': 'Entiendo que estés sintiendo ansiedad. Recuerda que estos sentimientos son temporales. Intenta respirar profundamente: inhala por 4 segundos, mantén por 4, exhala por 4. Estás haciendo un gran trabajo al buscar apoyo. 💚',
  'ansioso': 'La ansiedad es difícil, pero estás dando un paso importante al hablar de ello. Prueba enfocarte en el momento presente. ¿Qué 5 cosas puedes ver a tu alrededor? Este ejercicio puede ayudarte a conectar con el ahora.',
  'deprimido': 'Lamento que estés pasando por esto. La depresión es muy real y mereces apoyo. Por favor, considera hablar con un profesional de salud mental. No estás solo en esto, y hay personas que quieren ayudarte.',
  'triste': 'Es válido sentirse triste. Todos pasamos por momentos difíciles. Recuerda ser amable contigo mismo/a. ¿Has pensado en hacer algo pequeño que antes disfrutabas? A veces los pasos pequeños marcan la diferencia.',
  'solo': 'La soledad es un sentimiento muy difícil. Recuerda que hay personas que se preocupan por ti. Considera llamar a un ser querido o a una línea de ayuda. Tu vida tiene valor y mereces conexión.',
  'sola': 'La soledad es un sentimiento muy difícil. Recuerda que hay personas que se preocupan por ti. Considera llamar a un ser querido o a una línea de ayuda. Tu vida tiene valor y mereces conexión.',
  
  // Crisis y pensamientos graves
  'suicidio': '⚠️ URGENTE: Si estás teniendo pensamientos suicidas, por favor busca ayuda INMEDIATA. Llama al 135 (Argentina) o acude a emergencias. Tu vida importa y hay profesionales disponibles 24/7 para ayudarte. No estás solo/a.',
  'suicidarme': '⚠️ URGENTE: Por favor, busca ayuda profesional INMEDIATAMENTE. Llama al 135 o acude a la emergencia más cercana. Tu vida es valiosa y estos sentimientos pueden mejorar con el apoyo adecuado.',
  'morir': '⚠️ URGENTE: Por favor, busca ayuda profesional inmediatamente. Llama al 135 o acude a la emergencia más cercana. Estos sentimientos pueden mejorar con el apoyo adecuado. Tu vida es valiosa.',
  'morirme': '⚠️ URGENTE: Por favor, busca ayuda profesional inmediatamente. Llama al 135 o acude a la emergencia más cercana. Tu vida tiene valor.',
  'acabar': '⚠️ URGENTE: Si estás en crisis, contacta inmediatamente al 135 o emergencias. Hay personas capacitadas esperando para ayudarte en este momento. No tienes que enfrentar esto solo/a.',
  'matar': '⚠️ URGENTE: Contacta INMEDIATAMENTE al 135 o acude a emergencias. Tu vida importa. Hay ayuda disponible ahora.',
  
  // Adicciones
  'droga': 'Reconocer una lucha con sustancias es un acto de valentía. La recuperación es posible y hay apoyo disponible. Considera contactar a SEDRONAR al 141 o buscar grupos de apoyo. Cada día en recuperación es una victoria.',
  'drogas': 'Reconocer una lucha con sustancias es un acto de valentía. La recuperación es posible. SEDRONAR: 141. Grupos de apoyo están disponibles. Cada paso cuenta.',
  'alcohol': 'Hablar sobre el alcohol es un primer paso importante. Si sientes que necesitas ayuda, hay recursos disponibles. Alcohólicos Anónimos y profesionales pueden brindarte apoyo. La recuperación es un camino que vale la pena.',
  'tomar': 'Si sientes que el consumo de alcohol es un problema, buscar ayuda es un signo de fortaleza. AA y profesionales especializados pueden acompañarte. No estás solo/a en esto.',
  'adicción': 'La adicción es una enfermedad, no una falla personal. Mereces apoyo y tratamiento. Hay grupos de ayuda mutua y profesionales especializados. El camino a la recuperación comienza con pedir ayuda, y ya lo estás haciendo.',
  'adicto': 'Reconocer la adicción es valiente. Es una enfermedad tratable. Hay grupos de apoyo (AA, NA) y profesionales que pueden ayudarte. La recuperación es posible.',
  'recaída': 'Una recaída no significa fracaso. Es parte del proceso de recuperación para muchas personas. Lo importante es volver a levantarse. Contacta a tu red de apoyo o profesional de confianza. Sigues siendo valiente.',
  'consumir': 'Si el consumo te preocupa, hablar de ello es importante. Considera contactar a profesionales o grupos de apoyo. SEDRONAR: 141. Hay caminos hacia la recuperación.',
  
  // Estados positivos y progreso
  'mejor': '¡Qué bueno saber que te sientes mejor! Celebra estos momentos. El progreso no siempre es lineal, pero cada día mejor cuenta. Sigue cuidándote y siendo amable contigo mismo/a. 🌟',
  'bien': 'Me alegra que estés bien. Recuerda seguir con tus rutinas de autocuidado incluso en los días buenos. Estás haciendo un gran trabajo.',
  'feliz': '¡Qué maravilloso! Disfruta este momento de felicidad. Estos sentimientos son igual de válidos e importantes. Te lo mereces. 😊',
  'logro': '¡Felicitaciones! Cada logro, por pequeño que parezca, es significativo en tu camino de recuperación. Estás demostrando gran fortaleza.',
  'contento': '¡Me alegro mucho! Disfruta de este momento. Tu bienestar es importante y estos sentimientos positivos también cuentan.',
  
  // Apoyo y recursos
  'ayuda': 'Pedir ayuda es un signo de fortaleza, no de debilidad. En Argentina: 135 (prevención suicidio), 141 (SEDRONAR), 0800-222-1002 (salud mental). Este servicio es complementario a la atención profesional.',
  'terapeuta': 'Buscar un terapeuta es un paso excelente. Los profesionales de salud mental están capacitados para ayudarte. Puedes consultar en hospitales públicos, obras sociales o prepagas. La terapia puede hacer una gran diferencia.',
  'psicologo': 'Consultar con un psicólogo es una decisión muy positiva. Hay servicios en hospitales públicos, obras sociales y prepagas. La terapia es una herramienta valiosa para tu bienestar.',
  'psiquiatra': 'El psiquiatra puede evaluar si necesitas medicación además de terapia. Puedes conseguir turnos en hospitales públicos o a través de tu cobertura de salud. Es un paso importante.',
  'medicación': 'La medicación puede ser una herramienta valiosa cuando es recetada por un profesional. Si tienes dudas, consulta con tu psiquiatra o médico. Nunca dejes o cambies medicación sin supervisión profesional.',
  'grupo': 'Los grupos de apoyo pueden ser muy beneficiosos. Compartir experiencias con personas que entienden tu situación crea conexión. Busca grupos de AA, NA u otros grupos de apoyo mutuo en tu zona.',
  
  // Técnicas de afrontamiento
  'pánico': 'Un ataque de pánico es aterrador pero no es peligroso. Intenta respirar lentamente. Recuerda: esto pasará. Enfócate en tus 5 sentidos. Estás seguro/a, aunque no lo parezca ahora.',
  'panico': 'Un ataque de pánico es aterrador pero no es peligroso. Intenta respirar lentamente. Recuerda: esto pasará. Enfócate en tus 5 sentidos. Estás seguro/a.',
  'ataque': 'Si estás teniendo un ataque de pánico, recuerda: es temporal y no es peligroso. Respira lento. Enfócate en nombrar 5 cosas que ves, 4 que tocas, 3 que escuchas, 2 que hueles, 1 que saboreas.',
  'respirar': 'Excelente elección enfocarte en la respiración. Prueba: inhala 4 segundos, retén 4 segundos, exhala 6 segundos. Repite. La respiración consciente calma el sistema nervioso. 🌬️',
  'dormir': 'El sueño es fundamental para la salud mental. Intenta mantener horarios regulares, evita pantallas antes de dormir y crea un ambiente tranquilo. Si persisten los problemas, consulta con un profesional.',
  'insomnio': 'El insomnio afecta mucho el bienestar. Prueba: horarios regulares, rutina relajante antes de dormir, evitar cafeína tarde. Si continúa, consulta con un profesional. El sueño es clave para la salud mental.',
  'ejercicio': 'El ejercicio es excelente para la salud mental. Incluso 10 minutos de caminata pueden mejorar el ánimo. Empieza de a poco y sé consistente. Tu cuerpo y mente te lo agradecerán.',
  'comer': 'La alimentación afecta tu salud mental. Intenta comer regularmente, incluir frutas y verduras, e hidratarte. Si tienes problemas con la comida, considera hablar con un profesional.',
  
  // Saludos y comunicación general
  'hola': '¡Hola! 👋 Somos Reconectar y estoy aquí para escucharte y ofrecerte palabras de apoyo. Recuerda que este servicio es complementario, no reemplaza la atención profesional. ¿Cómo te sientes hoy?',
  'buenos dias': '¡Buenos días! Espero que hoy sea un buen día para ti. Estoy aquí si necesitas hablar. ¿Cómo estás?',
  'buenas tardes': '¡Buenas tardes! Estoy aquí para apoyarte. ¿Cómo te encuentras hoy?',
  'buenas noches': 'Buenas noches. Espero que puedas descansar bien. Si necesitas hablar, estoy aquí. Cuídate.',
  'gracias': 'No tienes nada que agradecer. Estoy aquí para apoyarte. Recuerda que buscar ayuda es un acto de valentía. Sigue cuidándote. 💚',
  'chau': 'Cuídate mucho. Recuerda que puedes escribir cuando lo necesites. Si estás en crisis, llama al 135. Siempre hay esperanza y apoyo disponible. 🌟',
  'adios': 'Hasta pronto. Recuerda: siempre hay ayuda disponible. En crisis: 135. Cuídate mucho. 💚',
  
  // Default
  'default': 'Gracias por contactarte. Tu mensaje es importante. Si estás experimentando una crisis, por favor llama al 135 o acude a emergencias. Este servicio es de apoyo, pero no reemplaza la atención profesional. Te recomiendo hablar con un psicólogo o psiquiatra que pueda darte el apoyo personalizado que mereces. 💚\n\nRecursos:\n📞 135 - Prevención del suicidio\n📞 141 - SEDRONAR (adicciones)\n📞 0800-222-1002 - Salud Mental'
};

// ============================================
// FUNCIÓN PARA BUSCAR RESPUESTA
// ============================================
function findResponse(text) {
  const lowerText = text.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u');
  
  // Buscar coincidencia de palabra clave
  for (const [keyword, response] of Object.entries(responseDatabase)) {
    if (keyword !== 'default' && lowerText.includes(keyword)) {
      console.log(`✅ Palabra clave encontrada: "${keyword}"`);
      return response;
    }
  }
  
  // Si no hay coincidencia, retornar respuesta default
  console.log('ℹ️ Sin palabra clave específica, usando respuesta default');
  return responseDatabase.default;
}

// ============================================
// ENDPOINT WEBHOOK PARA TWILIO
// ============================================
app.post('/webhook/whatsapp', (req, res) => {
  const incomingMessage = req.body.Body;
  const from = req.body.From;
  
  console.log('\n📱 Nuevo mensaje recibido:');
  console.log(`De: ${from}`);
  console.log(`Mensaje: ${incomingMessage}`);
  
  // Buscar respuesta en la base de datos
  const responseText = findResponse(incomingMessage);
  
  // Crear respuesta TwiML
  const twiml = new twilio.twiml.MessagingResponse();
  twiml.message(responseText);
  
  console.log(`📤 Respuesta enviada: ${responseText.substring(0, 50)}...`);
  
  // Enviar respuesta
  res.type('text/xml');
  res.send(twiml.toString());
});

// ============================================
// ENDPOINT PARA ENVIAR MENSAJES (OPCIONAL)
// ============================================
app.post('/send-message', async (req, res) => {
  try {
    const { to, message } = req.body;
    
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    
    const result = await client.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`
    });
    
    console.log(`✅ Mensaje enviado: ${result.sid}`);
    res.json({ success: true, messageSid: result.sid });
    
  } catch (error) {
    console.error('❌ Error al enviar mensaje:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ENDPOINT DE SALUD
// ============================================
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'WhatsApp Mental Health Assistant',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
  console.log('\n🚀 ========================================');
  console.log('   ASISTENTE WHATSAPP - SERVIDOR ACTIVO');
  console.log('========================================');
  console.log(`📡 Puerto: ${PORT}`);
  console.log(`🌐 Webhook: http://localhost:${PORT}/webhook/whatsapp`);
  console.log(`💚 Servicio: Salud Mental y Adicciones`);
  console.log('========================================\n');
});
