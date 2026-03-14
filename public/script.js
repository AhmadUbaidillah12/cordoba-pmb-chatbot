// =========================================================================
// LANDING PAGE SCRIPTS
// =========================================================================

// --- 1. Sticky Navbar & Mobile Menu ---
const navbar = document.getElementById('navbar');
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// --- 2. Smooth Scrolling for Anchor Links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if(this.getAttribute('href') === '#') return;
        e.preventDefault();
        const targetElement = document.querySelector(this.getAttribute('href'));
        if(targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 70, // offset for sticky navbar
                behavior: 'smooth'
            });
        }
    });
});

// --- 3. Scroll Reveal Animations ---
const revealElements = document.querySelectorAll('.reveal');

function reveal() {
    const windowHeight = window.innerHeight;
    const elementVisible = 150;

    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('active');
        }
    });
}

window.addEventListener('scroll', reveal);
reveal(); // Trigger on load

// --- 4. Animated Counters ---
const counters = document.querySelectorAll('.counter');
let countersAnimated = false;

function animateCounters() {
    if(countersAnimated) return;
    
    const statsContainer = document.querySelector('.stats-container');
    if(!statsContainer) return;
    
    const containerTop = statsContainer.getBoundingClientRect().top;
    
    if (containerTop < window.innerHeight) {
        countersAnimated = true;
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / 50; // Speed adjustment
                
                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 30);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    }
}

window.addEventListener('scroll', animateCounters);

// --- 5. Testimonial Slider ---
const slider = document.getElementById('testimonialSlider');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
let currentSlide = 0;

if (slider && prevBtn && nextBtn) {
    const slideCount = slider.children.length;
    
    function updateSlider() {
        slider.style.transform = `translateX(-${currentSlide * 100}%)`;
    }
    
    nextBtn.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % slideCount;
        updateSlider();
    });
    
    prevBtn.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + slideCount) % slideCount;
        updateSlider();
    });
    
    // Auto slide
    setInterval(() => {
        currentSlide = (currentSlide + 1) % slideCount;
        updateSlider();
    }, 5000);
}


// =========================================================================
// CHATBOT WIDGET INTEGRATION
// =========================================================================

// --- Chatbot Toggle Logic ---
const toggleBtn = document.getElementById('chatbot-toggle-btn');
const closeBtn = document.getElementById('close-chatbot');
const popup = document.getElementById('chatbot-popup');

function toggleChatbot() {
    popup.classList.toggle('hidden');
    // auto focus input if opened
    if(!popup.classList.contains('hidden')) {
        setTimeout(() => document.getElementById('messageInput').focus(), 300);
    }
}

toggleBtn.addEventListener('click', toggleChatbot);
closeBtn.addEventListener('click', toggleChatbot);


// --- Chatbot API Logic (Preserved from previous script) ---
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const chatContainer = document.getElementById('chatContainer');
const sendBtn = document.getElementById('sendBtn');

let conversationHistory = [];

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'bubble';
    
    // Convert newlines in raw text and capture bullet lists
    const formattedText = text.replace(/([^\n])\s*([•*-]\s)/g, '$1\n$2').trim();
    const lines = formattedText.split('\n');
    
    lines.forEach((line, index) => {
        bubbleDiv.appendChild(document.createTextNode(line));
        if (index < lines.length - 1) {
            bubbleDiv.appendChild(document.createElement('br'));
        }
    });
    
    messageDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(messageDiv);
    
    scrollToBottom();
}

function showTypingIndicator() {
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'message bot typing';
    indicatorDiv.id = 'typingIndicator';
    
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'bubble typing-indicator';
    bubbleDiv.innerHTML = '<span></span><span></span><span></span>';
    
    indicatorDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(indicatorDiv);
    
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const text = messageInput.value.trim();
    if (!text) return;

    appendMessage('user', text);
    messageInput.value = '';
    conversationHistory.push({ role: 'user', text: text });
    
    messageInput.disabled = true;
    sendBtn.disabled = true;
    
    showTypingIndicator();

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversation: conversationHistory })
        });
        
        removeTypingIndicator();
        messageInput.disabled = false;
        sendBtn.disabled = false;
        messageInput.focus();

        if (response.ok) {
            const data = await response.json();
            const aiText = data.result;
            appendMessage('bot', aiText);
            conversationHistory.push({ role: 'model', text: aiText });
        } else {
            const errText = await response.text();
            appendMessage('bot', `Maaf, terjadi kesalahan: ${errText}`);
        }
    } catch (error) {
        removeTypingIndicator();
        messageInput.disabled = false;
        sendBtn.disabled = false;
        messageInput.focus();
        appendMessage('bot', `Maaf, terjadi kesalahan koneksi jaringan.`);
        console.error('Error:', error);
    }
});
