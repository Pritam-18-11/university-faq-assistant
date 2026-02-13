// ============================================
// UNIVERSITY FAQ ASSISTANT - FRONTEND
// DEMO VERSION WITH MOCK RESPONSES
// ============================================

const API_BASE_URL = 'https://university-faq-assistant.onrender.com/api';

const messagesContainer = document.getElementById('messagesContainer');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');
const welcomeMessage = document.getElementById('welcomeMessage');

let isProcessing = false;
let universityData = null;

// ============================================
// MOCK AI RESPONSES (FOR DEMO)
// ============================================

function generateMockResponse(question) {
    const q = question.toLowerCase();
    
    // Fall semester
    if (q.includes('fall') && q.includes('semester')) {
        return "The Fall semester at TechVista University starts on **August 25, 2025** and ends on **December 15, 2025**.\n\n📅 Important dates:\n• Registration deadline: August 10, 2025\n• Midterm week: October 14-18, 2025\n• Final exams: December 9-15, 2025\n\nFor more details, contact the Registrar's office at registrar@techvista.edu";
    }
    
    // Courses
    if (q.includes('course') || q.includes('class')) {
        return "TechVista University offers a variety of courses! Here are some popular ones:\n\n**Computer Science:**\n• CS101 - Introduction to Computer Science (4 credits)\n• CS201 - Data Structures and Algorithms (4 credits)\n• CS301 - Artificial Intelligence (4 credits)\n\n**Business:**\n• BUS101 - Business Fundamentals (3 credits)\n\n**Engineering:**\n• ENG201 - Technical Writing (3 credits)\n\nFor the complete course catalog, visit the registrar's office or email registrar@techvista.edu";
    }
    
    // Financial aid
    if (q.includes('financial') || q.includes('scholarship') || q.includes('aid')) {
        return "TechVista University offers several financial aid options:\n\n💰 **Merit Scholarship:** $5,000-$15,000/year (GPA 3.5+ or SAT 1400+)\n💵 **Need-Based Grant:** Up to $10,000/year (FAFSA required)\n💼 **Work-Study Program:** $12-18/hour, up to 20 hours/week\n\n📅 Application deadline: March 1st for priority consideration\n🔢 FAFSA code: 012345\n\nContact: financialaid@techvista.edu";
    }
    
    // Housing
    if (q.includes('housing') || q.includes('dorm') || q.includes('apartment')) {
        return "TechVista University offers several housing options:\n\n🏠 **Freshman Halls:** $8,500/semester (double occupancy, meal plan required)\n🏢 **University Apartments:** $6,000/semester (2-4 bedrooms, kitchen included)\n🏘️ **Off-Campus Housing:** We provide listings and roommate matching\n\n📅 Application deadline: May 1st (Fall), November 1st (Spring)\n\nContact housing@techvista.edu for more information!";
    }
    
    // Facilities
    if (q.includes('facilities') || q.includes('library') || q.includes('gym') || q.includes('recreation')) {
        return "TechVista University has excellent campus facilities:\n\n📚 **Central Library:** Mon-Fri 7AM-11PM, Weekend 9AM-9PM\n• Study rooms, computer labs, printing services\n\n🏋️ **Recreation Center:** Daily 6AM-10PM\n• Gym, pool, basketball courts, yoga classes\n\n💼 **Career Services:** Mon-Fri 9AM-5PM\n• Resume review, mock interviews, job postings\n\n🏥 **Health Center:** Mon-Fri 8AM-6PM\n• Medical care, counseling, pharmacy\n\nAll located on Main Campus!";
    }
    
    // Admissions
    if (q.includes('admission') || q.includes('apply') || q.includes('requirement')) {
        return "**Undergraduate Admissions:**\n📅 Deadline: January 15 (Fall), October 1 (Spring)\n📋 Requirements: High school transcript, SAT/ACT, 2 recommendation letters, personal essay\n📊 Average GPA: 3.6 | Average SAT: 1320\n✅ Acceptance rate: 65%\n\n**Graduate Admissions:**\n📅 Deadline: December 1 (Fall), September 1 (Spring)\n📋 Requirements: Bachelor's degree, GRE (some programs), 3 recommendations, statement of purpose\n\nContact: admissions@techvista.edu";
    }
    
    // Tuition
    if (q.includes('tuition') || q.includes('cost') || q.includes('fee')) {
        return "**Tuition & Fees at TechVista University:**\n\n📚 **Undergraduate:**\n• In-state: $12,000/year\n• Out-of-state: $28,000/year\n\n🎓 **Graduate:**\n• $850 per credit\n• Typical program (36 credits): $30,600\n\n💳 **Additional Fees:**\n• Student activity: $200/semester\n• Technology: $150/semester\n• Health insurance: $1,800/year (waivable)\n\nContact: financialaid@techvista.edu";
    }
    
    // Default response
    return "Thanks for your question! I'm here to help with information about:\n\n• 📚 Courses and academics\n• 📅 Academic calendar\n• 💰 Financial aid and tuition\n• 🏠 Housing options\n• 🏛️ Campus facilities\n• 📝 Admissions\n\nCould you please rephrase your question or ask about one of these topics? For specific inquiries, contact our main office at (555) 123-4567.";
}

// ============================================
// INITIALIZATION
// ============================================

window.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/university-info`);
        universityData = await response.json();
        console.log('✅ Connected to:', universityData.name);
    } catch (error) {
        console.log('ℹ️ Using demo mode');
    }
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !isProcessing) {
        sendMessage();
    }
});

// ============================================
// MAIN FUNCTIONS
// ============================================

async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    if (isProcessing) return;

    if (welcomeMessage) {
        welcomeMessage.style.display = 'none';
    }

    addMessage(message, 'user');
    userInput.value = '';
    showTypingIndicator();
    
    isProcessing = true;
    sendButton.disabled = true;
    userInput.disabled = true;

    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
        const aiResponse = generateMockResponse(message);
        hideTypingIndicator();
        addMessage(aiResponse, 'assistant');

    } catch (error) {
        hideTypingIndicator();
        showError('Sorry, I encountered an error. Please try again.');
    } finally {
        isProcessing = false;
        sendButton.disabled = false;
        userInput.disabled = false;
        userInput.focus();
    }
}

function askQuestion(question) {
    userInput.value = question;
    sendMessage();
}

function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = type === 'user' ? '👤' : '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const formattedText = formatMessageText(text);
    content.innerHTML = formattedText;
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.appendChild(avatar);
    const contentWrapper = document.createElement('div');
    contentWrapper.appendChild(content);
    contentWrapper.appendChild(time);
    messageDiv.appendChild(contentWrapper);
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

function formatMessageText(text) {
    let formatted = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n•/g, '<br>•')
        .replace(/\n/g, '<br>');
    
    if (!formatted.startsWith('<p>')) {
        formatted = '<p>' + formatted + '</p>';
    }
    
    return formatted;
}

function showTypingIndicator() {
    typingIndicator.style.display = 'flex';
    scrollToBottom();
}

function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
}

function showError(errorText) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<strong>⚠️ Error:</strong> ${errorText}`;
    messagesContainer.appendChild(errorDiv);
    scrollToBottom();
}

function scrollToBottom() {
    messagesContainer.parentElement.scrollTop = messagesContainer.parentElement.scrollHeight;
}