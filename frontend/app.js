// Chat-CDT App State Management & Bananero Simulator Engine

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const themeToggle = document.getElementById('theme-toggle');
const chatTextarea = document.getElementById('chat-textarea');
const sendButton = document.getElementById('send-button');
const messagesContainer = document.getElementById('messages-container');
const welcomeContainer = document.getElementById('welcome-container');
const messagesFeed = document.getElementById('messages-feed');
const typingIndicator = document.getElementById('typing-indicator');
const activeChatTitle = document.getElementById('active-chat-title');
const activeChatSubtitle = document.getElementById('active-chat-subtitle');
const modelSelect = document.getElementById('model-select');
const topCountSelect = document.getElementById('top-count-select');
const newChatBtn = document.getElementById('new-chat-btn');
const chatList = document.getElementById('chat-list');

// Modal Elements
const cdModal = document.getElementById('cd-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalGaugeFill = document.getElementById('modal-gauge-fill');
const modalGaugeScore = document.getElementById('modal-gauge-score');
const modalGaugeLevel = document.getElementById('modal-gauge-level');
const modalCriteriosBody = document.getElementById('modal-criterios-body');
const modalExplanation = document.getElementById('modal-explanation');

// App State
let chats = JSON.parse(localStorage.getItem('chat_cdt_chats')) || [];
let activeChatId = localStorage.getItem('chat_cdt_active_id') || null;

// Vocabulary and Examples Reference for generating replies
const BANANERO_WORDS = [
    "japi", "shinwenwensha", "orto", "OGT", "trabuco", "tragachele", "tragasable", "poronga", 
    "pete", "PT", "ACM1PT", "pajero", "jeropa", "peloconcha", "gordo cornudo", "soplavela",
    "frutishita", "LOKITA", "SAAAAPPEEE", "garka", "más bien lokita", "más bien viejita", 
    "garchar", "sos un sabandija", "grones", "brownies", "llegó el lechero", "llegó el bigote", 
    "mica", "más capo", "que pedo que tengo", "te cagué", "wachin"
];

const SIGNATURES = [
    "¿Es este el fin del hombre araña acaso?",
    "Más bien viejitaaaaa.",
    "SAAAAPPEEEEE!!!",
    "BDBBRRRBBBRRR!!!",
    "CEO del trollazo nivel internacional.",
    "Masterclass de CDT.",
    "Tragachele de altísima alcurnia."
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Theme setup
    const savedTheme = localStorage.getItem('chat_cdt_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Auto-resize textarea
    chatTextarea.addEventListener('input', handleTextareaInput);
    
    // Mobile Drawer events
    sidebarToggleBtn.addEventListener('click', toggleSidebar);
    sidebarOverlay.addEventListener('click', toggleSidebar);
    
    // Theme toggle click
    themeToggle.addEventListener('click', toggleTheme);
    
    // Model and Top count changes
    modelSelect.addEventListener('change', updateActiveChatHeader);
    topCountSelect.addEventListener('change', updateActiveChatHeader);
    
    // Chat action events
    newChatBtn.addEventListener('click', startNewChat);
    sendButton.addEventListener('click', sendMessage);
    chatTextarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Suggest cards
    document.querySelectorAll('.suggest-card').forEach(card => {
        card.addEventListener('click', () => {
            const promptText = card.getAttribute('data-prompt');
            chatTextarea.value = promptText;
            handleTextareaInput();
            sendMessage();
        });
    });

    // Close Modal
    modalCloseBtn.addEventListener('click', () => {
        cdModal.style.display = 'none';
    });
    cdModal.addEventListener('click', (e) => {
        if (e.target === cdModal) {
            cdModal.style.display = 'none';
        }
    });
    
    // Render Sidebar list and load active chat
    renderSidebar();
    if (activeChatId) {
        loadChat(activeChatId);
    } else {
        startNewChat();
    }
});

// Sidebar & Layout Utilities
function toggleSidebar() {
    sidebar.classList.toggle('open');
    if (sidebar.classList.contains('open')) {
        sidebarOverlay.style.display = 'block';
    } else {
        sidebarOverlay.style.display = 'none';
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('chat_cdt_theme', newTheme);
}

function handleTextareaInput() {
    chatTextarea.style.height = 'auto';
    chatTextarea.style.height = (chatTextarea.scrollHeight) + 'px';
    sendButton.disabled = chatTextarea.value.trim().length === 0;
}

function updateActiveChatHeader() {
    if (!activeChatId) return;
    const chat = chats.find(c => c.id === activeChatId);
    if (chat) {
        chat.model = modelSelect.value;
        chat.topCount = parseInt(topCountSelect.value);
        saveChats();
        
        // Update subtitle to show active details
        const modelName = modelSelect.options[modelSelect.selectedIndex].text;
        activeChatSubtitle.innerText = `${modelName} • Top ${chat.topCount} CDT`;
    }
}

// State Management
function saveChats() {
    localStorage.setItem('chat_cdt_chats', JSON.stringify(chats));
}

function renderSidebar() {
    chatList.innerHTML = '';
    
    if (chats.length === 0) {
        chatList.innerHTML = `<div style="text-align:center; padding: 20px; font-size: 0.8rem; color: var(--text-muted);">No hay chats guardados. ¡Empezá uno nuevo, soplavela!</div>`;
        return;
    }
    
    chats.forEach(chat => {
        const item = document.createElement('div');
        item.className = `chat-item ${chat.id === activeChatId ? 'active' : ''}`;
        item.setAttribute('data-id', chat.id);
        
        item.innerHTML = `
            <span class="chat-item-name">🍌 ${chat.title}</span>
            <button class="chat-item-delete" title="Borrar chat">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
        `;
        
        // Item selection
        item.addEventListener('click', (e) => {
            if (e.target.closest('.chat-item-delete')) {
                e.stopPropagation();
                deleteChat(chat.id);
            } else {
                loadChat(chat.id);
                if (window.innerWidth < 768) {
                    toggleSidebar(); // Close mobile drawer
                }
            }
        });
        
        chatList.appendChild(item);
    });
}

function startNewChat() {
    activeChatId = null;
    localStorage.removeItem('chat_cdt_active_id');
    
    // Clear display
    activeChatTitle.innerText = "Nuevo Top CDT";
    activeChatSubtitle.innerText = "Comienza a bananear...";
    messagesFeed.innerHTML = '';
    welcomeContainer.style.display = 'flex';
    
    // Reset inputs
    modelSelect.value = 'gemini-2.5-flash';
    topCountSelect.value = '5';
    chatTextarea.value = '';
    handleTextareaInput();
    
    // De-activate sidebar items
    document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));
}

function loadChat(id) {
    const chat = chats.find(c => c.id === id);
    if (!chat) return;
    
    activeChatId = id;
    localStorage.setItem('chat_cdt_active_id', id);
    
    // Set UI configuration
    modelSelect.value = chat.model || 'gemini-2.5-flash';
    topCountSelect.value = chat.topCount || '5';
    
    // Header
    activeChatTitle.innerText = chat.title;
    const modelName = modelSelect.options[modelSelect.selectedIndex].text;
    activeChatSubtitle.innerText = `${modelName} • Top ${chat.topCount || 5} CDT`;
    
    // Feed
    welcomeContainer.style.display = 'none';
    messagesFeed.innerHTML = '';
    
    chat.messages.forEach(msg => {
        appendMessageUI(msg.role, msg.content, msg.timestamp, msg.metrics);
    });
    
    renderSidebar();
    scrollToBottom();
}

function deleteChat(id) {
    chats = chats.filter(c => c.id !== id);
    saveChats();
    
    if (activeChatId === id) {
        if (chats.length > 0) {
            loadChat(chats[0].id);
        } else {
            startNewChat();
        }
    } else {
        renderSidebar();
    }
}

// Web search helper using public Wikipedia API (CORS enabled, keyless)
async function fetchSearchInformation(query) {
    try {
        const url = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
        const response = await fetch(url);
        const data = await response.json();
        if (data.query && data.query.search && data.query.search.length > 0) {
            return data.query.search.map(item => ({
                title: item.title,
                snippet: item.snippet.replace(/<\/?[^>]+(>|$)/g, "") // remove HTML markup tags from snippet
            }));
        }
    } catch (e) {
        console.error("Error fetching web search results:", e);
    }
    return null;
}

// Messaging Operations
async function sendMessage() {
    const text = chatTextarea.value.trim();
    if (!text) return;
    
    // Create new chat if not active
    if (!activeChatId) {
        const newId = 'chat_' + Date.now();
        const words = text.split(' ');
        const title = words.slice(0, 3).join(' ') + (words.length > 3 ? '...' : '');
        
        const newChat = {
            id: newId,
            title: title,
            model: modelSelect.value,
            topCount: parseInt(topCountSelect.value),
            messages: []
        };
        
        chats.unshift(newChat);
        activeChatId = newId;
        localStorage.setItem('chat_cdt_active_id', newId);
        
        activeChatTitle.innerText = title;
        welcomeContainer.style.display = 'none';
    }
    
    const chat = chats.find(c => c.id === activeChatId);
    if (!chat) return;
    
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // User message
    const userMessage = {
        role: 'user',
        content: text,
        timestamp: timestamp
    };
    
    chat.messages.push(userMessage);
    appendMessageUI('user', text, timestamp);
    
    // Clear input
    chatTextarea.value = '';
    handleTextareaInput();
    scrollToBottom();
    
    // Trigger simulated bot reply
    showTyping(true);
    
    const startTime = Date.now();
    
    // Check if we need to search the web (e.g. not one of the pre-defined template keywords)
    const repliesDatabaseKeywords = ["gimnasio", "gym", "ejercicio", "pesas", "entrenar", "redes", "tiktok", "instagram", "fotos", "celular", "filtro", "influencer", "comida", "restaurant", "comer", "café", "starbucks", "pretencioso"];
    const needsSearch = !repliesDatabaseKeywords.some(k => text.toLowerCase().includes(k));
    
    let searchResults = null;
    if (needsSearch) {
        searchResults = await fetchSearchInformation(text);
    }
    
    // Calculate remaining delay to ensure typing indicator shows naturally
    const elapsedTime = Date.now() - startTime;
    const delay = Math.max(1500, Math.min(3000, text.length * 15));
    const remainingDelay = Math.max(0, delay - elapsedTime);
    
    setTimeout(() => {
        showTyping(false);
        const botReply = generateBananeroReply(text, chat.topCount, searchResults);
        
        const botMessage = {
            role: 'assistant',
            content: botReply.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            metrics: botReply.metrics // Array of metrics for the CDTermómetro calculator
        };
        
        chat.messages.push(botMessage);
        saveChats();
        renderSidebar();
        
        appendMessageUI('assistant', botReply.text, botMessage.timestamp, botReply.metrics);
        scrollToBottom();
    }, remainingDelay);
}

function showTyping(show) {
    typingIndicator.style.display = show ? 'flex' : 'none';
    if (show) scrollToBottom();
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// UI Message Bubble Rendering
function appendMessageUI(role, content, timestamp, metricsList) {
    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${role}`;
    
    const meta = document.createElement('div');
    meta.className = 'message-meta';
    meta.innerText = role === 'user' ? `Tú • ${timestamp}` : `Chat-CDT • ${timestamp}`;
    bubble.appendChild(meta);
    
    const body = document.createElement('div');
    body.className = 'bubble-body';
    
    if (role === 'user') {
        body.innerText = content;
    } else {
        // Format the assistant's simulated Markdown message beautifully into custom HTML blocks
        body.innerHTML = parseBananeroMarkdown(content, metricsList);
    }
    
    bubble.appendChild(body);
    messagesFeed.appendChild(bubble);
    
    // Attach event listeners to CDTermómetro badges in the newly rendered HTML
    if (metricsList) {
        body.querySelectorAll('.cd-badge').forEach((badge, index) => {
            badge.addEventListener('click', () => {
                showCDCalculatorModal(metricsList[index]);
            });
        });
    }
}

// Custom Markdown parsing helper specifically for Bananero formatting
function parseBananeroMarkdown(text, metricsList) {
    // Escaping html tags for safety
    let html = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
        
    // Bold formats
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Formatting Top list headers
    html = html.replace(/(🏫|🔥|🏋️|📱|🍽️)\s*(CDT ÉPICO|TOP CDT[^\n]*)/gi, '<div class="cdt-header">$1 $2</div>');
    
    // Formatting CDT items
    // Matches: **1. Title** followed by text
    // E.g. **1. Quejarte del calor pero ponerte pantalón negro pegado**
    const lines = html.split('\n');
    let inList = false;
    let listHtml = '';
    let itemIdx = 0;
    
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if (!line) continue;
        
        // Matches numbered items e.g., "1. **Title**" or "**1. Title**"
        const itemMatch = line.match(/^(?:<strong>)?(\d+)\.\s+([^<*]+)(?:<\/strong>)?/);
        if (itemMatch) {
            if (!inList) {
                inList = true;
                listHtml += '<div class="cdt-list">';
            }
            
            const num = itemMatch[1];
            const title = itemMatch[2];
            
            // Look ahead for body/quotes
            let desc = '';
            let quote = '';
            let nextLineIdx = i + 1;
            
            while (nextLineIdx < lines.length && !lines[nextLineIdx].trim().match(/^(?:<strong>)?\d+\.\s+/)) {
                let nextLine = lines[nextLineIdx].trim();
                if (nextLine.startsWith('&gt;') || nextLine.startsWith('>')) {
                    quote += nextLine.replace(/^(&gt;|>)\s*/, '') + ' ';
                } else if (nextLine) {
                    desc += nextLine + ' ';
                }
                nextLineIdx++;
            }
            
            i = nextLineIdx - 1; // Advance outer loop
            
            // Build the CDT item markup
            let cdBadgeHtml = '';
            if (metricsList && metricsList[itemIdx]) {
                const metric = metricsList[itemIdx];
                cdBadgeHtml = `<div class="cd-badge" data-index="${itemIdx}">🧪 CDTermómetro: ${metric.total}/25 (${metric.level})</div>`;
            }
            
            listHtml += `
                <div class="cdt-item">
                    <div class="cdt-item-title">${num}. ${title}</div>
                    ${desc ? `<div class="cdt-item-desc">${desc}</div>` : ''}
                    ${quote ? `<div class="cdt-quote">${quote}</div>` : ''}
                    ${cdBadgeHtml}
                </div>
            `;
            
            itemIdx++;
        } else {
            if (inList) {
                listHtml += '</div>';
                inList = false;
            }
            
            // Quote lines or paragraphs
            if (line.startsWith('&gt;') || line.startsWith('>')) {
                listHtml += `<div class="cdt-quote">${line.replace(/^(&gt;|>)\s*/, '')}</div>`;
            } else {
                listHtml += `<p style="margin-bottom: 12px; line-height: 1.6;">${line}</p>`;
            }
        }
    }
    
    if (inList) {
        listHtml += '</div>';
    }
    
    return listHtml;
}

// Modal CDTermómetro Calculator Viewer
function showCDCalculatorModal(metric) {
    modalGaugeScore.innerText = `${metric.total} / 25`;
    modalGaugeLevel.innerText = metric.level;
    
    // Animate fill bar
    const percentage = (metric.total / 25) * 100;
    modalGaugeFill.style.width = `${percentage}%`;
    
    // Render criteria breakdown
    modalCriteriosBody.innerHTML = `
        <tr>
            <td>Pretensión</td>
            <td><strong>${metric.pretension} / 5</strong></td>
        </tr>
        <tr>
            <td>Necesidad de Atención</td>
            <td><strong>${metric.attention} / 5</strong></td>
        </tr>
        <tr>
            <td>Falta de Sentido Común</td>
            <td><strong>${metric.nonsense} / 5</strong></td>
        </tr>
        <tr>
            <td>Vergüenza Ajena</td>
            <td><strong>${metric.cringe} / 5</strong></td>
        </tr>
        <tr>
            <td>Nivel de Absurdo</td>
            <td><strong>${metric.absurdity} / 5</strong></td>
        </tr>
    `;
    
    // Text explanation based on level
    let explanation = '';
    switch(metric.level) {
        case 'ZCDT':
            explanation = "ZCDT (Zero CDT): Comportamiento completamente normal e higiénico. No hay rastros de pretensión ni actitudes delicadas. Sigue con tu vida wacho.";
            break;
        case 'CDTJ':
            explanation = "CDTJ (CDT Justificado): Comportamiento ligeramente sospechoso pero justificado por la fuerza mayor, la practicidad o el clima. Tenés pase libre, shinwenwensha.";
            break;
        case 'CD':
        case 'CDT':
            explanation = "CDT (Nivel 3): Trollazo moderado. Empezás a mostrar hábitos de soplavela y necesidad de atención de manual. Cuidado, te estás regalando.";
            break;
        case 'TCDT':
            explanation = "TCDT (Tremendo CDT): Nivel 4. Comportamiento elevado de trolazo. Posar en fotos, usar accesorios de dudosa procedencia o quejarte de cosas obvias de manera dramática.";
            break;
        case 'MCDT':
            explanation = "MCDT (Mega CDT): Nivel 5. Eres una lokita desquiciada con preferencias sumamente específicas. Estás a un paso de la consagración del trolazo supremo.";
            break;
        case 'UMCDT':
            explanation = "UMCDT (Ultra Mega CDT): Nivel 6. Veterana coqueta calientajapis con un nivel extremo de trollazo. No puede ser que exista alguien así. Felicitaciones, sos el CEO del trolazo.";
            break;
    }
    modalExplanation.innerText = explanation;
    
    // Show modal
    cdModal.style.display = 'flex';
}

// 🍌 SIMULATED BANANERO AI RESPONSE GENERATOR ENGINE 🍌
// This offline generator implements full Bananero personality, vocabulary terms, templates, and calculates CDTermómetro scores!
function generateBananeroReply(prompt, topCount, searchResults) {
    const topic = prompt.trim();
    
    // List of template variations depending on keywords
    let repliesDatabase = [
        {
            keywords: ["gimnasio", "gym", "ejercicio", "pesas", "entrenar"],
            title: "Tops Cosas De Trolazo en el Gimnasio 🏋️💪",
            intro: "¡SAAAAPPPEEEE LOKITA SUDOROSA! ¿Te vas a poner a levantar fierros o vas a andar pidiendo japi en calzas cortas? Acá te tiro los comportamientos más chupapijas del gym:",
            items: [
                {
                    title: "Filmase haciendo sentadillas para subirlo a TikTok.",
                    desc: "Hacer ejercicio ya es sospechoso, pero grabarte el orto en primer plano con calzas pegadas es gritar por espermatozoide a los cuatro vientos wacho.",
                    quote: "¡Ay, miren mi técnica! No soplavela, queremos ver si te rompes el OGT."
                },
                {
                    title: "Llevar un shaker de color rosa fluorescente y hacer el 'BDBBRRRBBBRRR' al batir la proteína.",
                    desc: "La baten con una emoción que parece que están ordeñando al lechero en persona. Son unos shinwenwenshas de cuidado.",
                    quote: "Es para que no queden grumos, garka."
                },
                {
                    title: "Usar guantes de cuero para no tener callos.",
                    desc: "¡¿Guantes de cuero?! Qué te pasa peloconcha, ¿tenés las manitos de princesa? Te gusta sentir el cuero pero en otro lado, tragasable.",
                    quote: "Es para proteger mi agarre delicado."
                },
                {
                    title: "Hacer ruidos orgásmicos levantando una mancuerna de 2 kilos.",
                    desc: "Gritan como si les estuvieran introduciendo un trabuco de 30 cm por el OGT en seco. Cállate gordo cornudo.",
                    quote: "¡AAAHG! ¡SIII! ¡UHHH!"
                },
                {
                    title: "Ir al gimnasio perfumado con fragancia francesa cara.",
                    desc: "Al gym se va a oler a sobaco, testosterona y bola sudada. Ir oliendo a rosas es de soplavela que busca garchar con el instructor de spinning.",
                    quote: "Me gusta estar limpio y presentable."
                }
            ],
            outro: "Si hacés alguna de estas, estás al borde del colapso del hombre araña. ¡Bañate con agua fría, no seas un CDT! SAAAAPPEEE!"
        },
        {
            keywords: ["redes", "tiktok", "instagram", "fotos", "celular", "filtro", "influencer"],
            title: "Tops Cosas De Trolazo en Redes Sociales 📱✨",
            intro: "¡OOOOOPPPAAA PELOCONCHAAAA! ¿Buscando likes de otros gordos cornudos? Las redes sociales son un criadero de soplavelas. Mirá este Top de pura shinwenwenshez cibernética:",
            items: [
                {
                    title: "Hacer los pasitos de TikTok con cara de bebote.",
                    desc: "Ya es de tragachele hacer videitos, pero menear el orto con musiquita de frutishita es pedir poronga a gritos de nivel internacional.",
                    quote: "Es un trend viral de baile, garka."
                },
                {
                    title: "Subir foto del termómetro en la playa con cara sexy.",
                    desc: "Estás hecho un mondongo sudado con filtro y cara de sopa caliente buscando que te digan 'ay qué lindo'. Más bien lokita hambrienta de likes.",
                    quote: "Disfrutando el veranito, jeje."
                },
                {
                    title: "Poner frases motivacionales de autoayuda en fotos de tu culo.",
                    desc: "Ponen 'El camino es difícil pero yo soy fuerte' y la foto es un primer plano de sus nalgas depiladas. Escribí 'quiero japi' y es más honesto, soplavela.",
                    quote: "Trabaja en tu paz mental."
                },
                {
                    title: "Crear una cuenta de Instagram para tu perro y hablar en primera persona.",
                    desc: "¡¿Qué sos, pelotudo?! Hablás como si fueras un caniche toy buscando novio. Sos un frutishita sin vida social.",
                    quote: "Guau guau, hoy papá me dio un huesito rico."
                },
                {
                    title: "Tener una cuenta secundaria privada para subir fotos llorando.",
                    desc: "Subís fotos con lágrimas para que tus amigos te digan '¿qué te pasa wacho?'. Buscás que te hagan un PT emocional, pedazo de jeropa.",
                    quote: "Solo mis verdaderos amigos entienden mi dolor."
                }
            ],
            outro: "Dejá el celular y ponete a laburar. ¡BDBBRRRBBBRRR para todos los influencers! ¿Querés otro Top, peloconcha?"
        },
        {
            keywords: ["comida", "restaurant", "comer", "café", "starbucks", "pretencioso"],
            title: "Tops Cosas De Trolazo al Comer y Tomar Café 🍽️☕",
            intro: "¡Qué hacés, tragasable de alta cocina! ¿Te gusta que te sirvan platos chiquitos con nombres largos para cobrarte un ojo del orto? Aquí tenés el Top CDT gourmet:",
            items: [
                {
                    title: "Tomar café caliente en un vaso de cartón a 40 grados de calor.",
                    desc: "Estás con el capuccino hirviendo el alma mientras el resto toma agua fría. Todo para parecer un intelectualoide de oficina con bufanda en Cancún.",
                    quote: "Es que necesito mi dosis de cafeína artesanal."
                },
                {
                    title: "Sacarle fotos a la comida antes de empezar a tragar.",
                    desc: "El plato enfriándose y vos haciendo malabares con el celular para subirlo a Instagram. Sos un soplavela de la fotografía gastronómica.",
                    quote: "La presentación es arte culinario."
                },
                {
                    title: "Pedir hamburguesa con cubiertos en lugar de usar las manos.",
                    desc: "¡¿Cubiertos?! La hamburguesa se agarra con las manos y se te tiene que chorrear la salsa por los codos. Usar tenedor es de frutishita refinada.",
                    quote: "Es para no ensuciarme los dedos."
                },
                {
                    title: "Pedir agua con gas 'gourmet' importada de manantial.",
                    desc: "Agua de la canilla de toda la vida wacho, pedir botellitas con nombres franceses es pedir que el mozo te meta la poronga en la cuenta.",
                    quote: "El gas es más fino y cuida mi digestión."
                },
                {
                    title: "Comer sushi con palitos y hacer ruidito de gozo.",
                    desc: "Comen el pescado crudo y hacen el 'BDBBRRRBBBRRR' relamiéndose los labios como si estuvieran garchando con el salmón. CDT certificado.",
                    quote: "¡Mmm, qué delicia de rolls!"
                }
            ],
            outro: "Comete un choripán en la costanera y déjate de joder. ¡SAAAAPPEEE!"
        }
    ];
    
    // Generic generator if no keyword matches, customized with the user's prompt topic
    const randomIntros = [
        `¡Opa, peloconcha! Acá te armé este Top CDT sobre **"${topic}"** que está más cargado que japi de trabuco en primavera:`,
        `¡SAAAAPPEEE guachín! Te escuché clarito y te armé este listado sobre **"${topic}"** bien jugado, con todo el humor Clase B que tu OGT necesita:`,
        `¡Qué hacés, soplavela! Mirá lo que me pedís, sos una soplavela de manual. Acá te va este Top sobre **"${topic}"** al hueso y sin filtro:`,
        `¡Llegó el bigote de la comedia, shinwenwensha! Agarrate las bolas porque este Top sobre **"${topic}"** se viene con toda la poronga del humor irreverente:`,
        `¡BDBBRRRBBBRRR! Tremendo tema me tiraste, pelado. Acá te dejo una masterclass de CDT sobre **"${topic}"** nivel internacional:`
    ];
    
    const randomOutros = [
        `Si te sentiste identificado con alguno, más bien viejitaaaa, hacete ver por un especialista. ¡SAAAAPPEEE!`,
        `¿Es este el fin del hombre araña acaso? No sé, pero de lo que estoy seguro es que sos el CEO del trolazo. ¡Chau, soplavela!`,
        `Si no te reíste con esto, debés tener las bolas llenas de chele. ¡Mandame otro tema y seguimos garchar con el humor!`,
        `¡Te cagué! Si pensaste que esto zafaba, estás más perdido que GPS de submarino. ¡Nos vemos, lokita!`
    ];
    
    const defaultTitle = `Tops Cosas De Trolazo sobre ${topic.slice(0, 30)}... 🍌`;
    const defaultIntro = randomIntros[Math.floor(Math.random() * randomIntros.length)];
    const defaultOutro = randomOutros[Math.floor(Math.random() * randomOutros.length)];
    
    const genericItemsPool = [
        {
            title: `Hablar del tema en tonos súper refinados e intelectuales.`,
            desc: `Te ponés a discutir sobre esto como si fueras un filósofo de Harvard con anteojitos redondos. Lo único que hacés es demostrar que te encanta el soplavelismo ilustrado.`,
            quote: "Es que analizo la deconstrucción socio-cultural del asunto..."
        },
        {
            title: `Filmarte haciendo esto y ponerle música de frutishita de fondo.`,
            desc: `Hacer esto ya es bastante CDT, pero meterle filtros estéticos y musiquita de piano es pedir japi a gritos nivel internacional.`,
            quote: "Miren este momento súper aesthetic de mi día."
        },
        {
            title: `Quejarte dramáticamente en redes si algo sale un poquito mal.`,
            desc: `Se te corta internet o se te ensucia la zapatilla y llorás como si te hubieran roto el orto en un callejón. Sos un peloconcha sediento de atención.`,
            quote: "Hoy el universo conspiró en mi contra, no puedo más."
        },
        {
            title: `Usar accesorios ridículamente específicos y caros para realizar esta actividad.`,
            desc: `Comprás la versión premium con luces RGB y estuche de cuero italiano. Gastás una fortuna para que los demás digan 'mira qué capo'. Puro CDT.`,
            quote: "Es una inversión para maximizar la experiencia."
        },
        {
            title: `Hacer el 'BDBBRRRBBBRRR' relamiéndote cuando ves a alguien más haciéndolo.`,
            desc: `Te quedás mirando con cara de degenerado y babeando la chocolatada. Estás re loco, soplavela.`,
            quote: "Opa, mirá qué suculento se ve ese garka."
        },
        {
            title: `Decir 'no está tan mal' cuando claramente te estás congelando, quemando o sufriendo.`,
            desc: `La hipocresía divertida de fingir que sos inmune para no quedar como un débil, pero por dentro tu OGT está pidiendo auxilio de manera desesperada.`,
            quote: "Yo controlo mi mente, el dolor es mental."
        },
        {
            title: `Llevar una cantimplora especial solo con agua gasificada y rodajas de pepino.`,
            desc: `El pepino en la ensalada wacho, meterlo en el agua para darle saborcito es de soplavela fashion que da conferencias sobre hidratación orgánica.`,
            quote: "Es súper refrescante y desintoxica el organismo."
        },
        {
            title: `Hacer poses de yoga o estiramientos exagerados antes de arrancar.`,
            desc: `Te ponés a elongar las patas y hacés ruiditos raros como si fueras un trabuco elástico en plena sesión. Dejate de joder y empezá de una.`,
            quote: "Hay que activar el flujo de energía vital."
        },
        {
            title: `Pedirle opinión a tu mamá o mandarle foto del proceso cada 5 minutos.`,
            desc: `¿Qué sos? ¿Un nene de primaria buscando estrellita en la frente? Sos un gordo cornudo madurando a paso de tortuga.`,
            quote: "Mami, mira cómo me está quedando esto, ¿está bien?"
        },
        {
            title: `Hacer una lista detallada de los pros y contras en un Excel con colorcitos pasteles.`,
            desc: `Armar planillas con colores rosa y celeste para decidir una pavada. El colmo del trolazo administrativo y obsesivo-compulsivo.`,
            quote: "Es para tener una visión holística de las variables."
        }
    ];
    
    // Find matching template in DB
    const cleanPrompt = prompt.toLowerCase();
    let template = repliesDatabase.find(r => r.keywords.some(k => cleanPrompt.includes(k)));
    
    let replyTitle = defaultTitle;
    let replyIntro = defaultIntro;
    let replyOutro = defaultOutro;
    let itemsToUse = [];
    
    if (template) {
        replyTitle = template.title;
        replyIntro = template.intro;
        replyOutro = template.outro;
        itemsToUse = [...template.items];
    } else if (searchResults && searchResults.length > 0) {
        // Build items dynamically from Wikipedia search results!
        replyTitle = `Tops Cosas De Trolazo sobre ${topic.slice(0, 30)} (Investigación Web) 🌐🧪`;
        
        const customItems = searchResults.map((result, idx) => {
            const title = result.title;
            const snippet = result.snippet || "...";
            
            const descTemplates = [
                `Wikipedia dice que es "${snippet}"... pero la verdad es que investigarlo ya es de todo un put1to sediento de likes y atención. Más bien viejitaaaa.`,
                `¡¿En serio te gusta ${title}?! Mirá que sos un shinwenwensha. Según internet: "${snippet}". Pero para mí que querés que te dejen cicatrices en el OGT.`,
                `¿${title}? ¡Llegó el lechero! Se nota que te la pasás haciendo la tuerta con esto. Encontramos que "${snippet}". Sos un gordo cornudo de manual.`,
                `¡BDBBRRRBBBRRR! Encontramos en la red que "${snippet}". Todo muy lindo, pero hacerle un top a esto grita CDT por todos lados.`,
                `Según Wikipedia es "${snippet}"... ¡¿Qué te pasa, soplavela intelectualoide?! Dejá de leer giladas y comete un choripán.`
            ];
            
            const quoteTemplates = [
                `Es que esto es fundamental para el lore de ${title}.`,
                `Dejame leer el artículo completo sobre ${title}.`,
                `Wikipedia es una fuente confiable, bro.`,
                `Es de nivel cultural e informativo.`
            ];
            
            const quoteSuffixes = [
                `¡Lore las bolas, soplavela!`,
                `¡Leéte esta zona, jeropa!`,
                `¡Confiable es el OGT de tu hermana, te cagué!`,
                `¡Nivel internacional de tragachele!`
            ];
            
            const desc = descTemplates[idx % descTemplates.length];
            const qIdx = idx % quoteTemplates.length;
            const quote = `${quoteTemplates[qIdx]}" - ${quoteSuffixes[qIdx]}`;
            
            return {
                title: `${title}`,
                desc: desc,
                quote: quote
            };
        });
        
        itemsToUse = customItems;
    } else {
        // Shuffle and pick items from generic pool
        const shuffled = genericItemsPool.sort(() => 0.5 - Math.random());
        itemsToUse = shuffled.slice(0, 10); // get enough options
    }
    
    // Adjust items list based on user's requested topCount
    const finalCount = Math.min(topCount, itemsToUse.length);
    itemsToUse = itemsToUse.slice(0, finalCount);
    
    // Generate text and compute CDTermómetro metrics for each item
    let textResult = `${replyIntro}\n\n🏫 ${replyTitle}\n`;
    const metrics = [];
    
    itemsToUse.forEach((item, index) => {
        // Calculate random but balanced formula scores (0-5 per metric)
        const pretension = Math.floor(Math.random() * 6); // 0 to 5
        const attention = Math.floor(Math.random() * 6);
        const nonsense = Math.floor(Math.random() * 6);
        const cringe = Math.floor(Math.random() * 6);
        const absurdity = Math.floor(Math.random() * 5) + 1; // 1 to 5 to avoid 0 absurd
        
        const total = pretension + attention + nonsense + cringe + absurdity;
        
        // Map total score to CDTermómetro scales
        let level = 'ZCDT';
        if (total >= 24) level = 'UMCDT';
        else if (total >= 21) level = 'MCDT';
        else if (total >= 16) level = 'TCDT';
        else if (total >= 11) level = 'CDT';
        else if (total >= 6) level = 'CDTJ';
        
        metrics.push({
            pretension,
            attention,
            nonsense,
            cringe,
            absurdity,
            total,
            level
        });
        
        textResult += `\n**${index + 1}. ${item.title}**\n\n`;
        textResult += `${item.desc}\n\n`;
        if (item.quote) {
            textResult += `> "${item.quote}"\n`;
        }
    });
    
    textResult += `\n🔥 CIERRE 🔥\n\n${replyOutro}`;
    
    return {
        text: textResult,
        metrics: metrics
    };
}
