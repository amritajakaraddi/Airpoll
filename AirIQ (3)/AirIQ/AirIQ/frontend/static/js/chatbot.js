/**
 * AI Environmental Chatbot for AirIQ Smart City Dashboard
 * Provides intelligent responses about air quality, pollution, and environmental conditions
 */

class AirIQChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.isTyping = false;
        this.apiEndpoint = 'http://127.0.0.1:5000/api/chatbot';
        
        this.init();
    }
    
    init() {
        this.createChatbotWidget();
        this.setupEventListeners();
        this.loadChatHistory();
        console.log('AirIQ Environmental Chatbot initialized');
    }
    
    createChatbotWidget() {
        const widget = document.createElement('div');
        widget.className = 'chatbot-widget';
        widget.innerHTML = `
            <!-- Chatbot Toggle Button -->
            <button class="chatbot-toggle" id="chatbot-toggle" aria-label="Open AI Environmental Assistant">
                <i class="fas fa-leaf"></i>
            </button>
            
            <!-- Chatbot Window -->
            <div class="chatbot-window" id="chatbot-window">
                <!-- Header -->
                <div class="chatbot-header">
                    <div class="chatbot-header-info">
                        <div class="chatbot-avatar">
                            <i class="fas fa-seedling"></i>
                        </div>
                        <div>
                            <h3 class="chatbot-title">AI Environmental Assistant</h3>
                            <div class="chatbot-status">
                                <div class="status-dot"></div>
                                <span>Online</span>
                            </div>
                        </div>
                    </div>
                    <button class="chatbot-close" id="chatbot-close" aria-label="Close chat">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Messages Container -->
                <div class="chatbot-messages" id="chatbot-messages">
                    <div class="welcome-message">
                        <div style="margin-bottom: 12px;">
                            <i class="fas fa-wind" style="font-size: 24px; color: #8b5cf6; margin-bottom: 8px;"></i>
                        </div>
                        <p><strong>Welcome to your AI Environmental Assistant!</strong></p>
                        <p>I can help you understand air quality conditions, pollution levels, health advice, and environmental insights for Devanahalli.</p>
                        
                        <div class="quick-questions">
                            <div class="quick-question" data-question="What is the current air quality?">
                                💨 What is the current air quality?
                            </div>
                            <div class="quick-question" data-question="Is it safe to go outside?">
                                🚶 Is it safe to go outside?
                            </div>
                            <div class="quick-question" data-question="Why is pollution high today?">
                                🏭 Why is pollution high today?
                            </div>
                            <div class="quick-question" data-question="How can we reduce pollution?">
                                🌱 How can we reduce pollution?
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Input Area -->
                <div class="chatbot-input">
                    <div class="input-container">
                        <textarea 
                            class="message-input" 
                            id="message-input" 
                            placeholder="Ask me about air quality, pollution, or environmental conditions..."
                            rows="1"
                        ></textarea>
                        <button class="send-button" id="send-button" aria-label="Send message">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(widget);
    }
    
    setupEventListeners() {
        // Toggle button
        document.getElementById('chatbot-toggle').addEventListener('click', () => {
            this.toggleChat();
        });
        
        // Close button
        document.getElementById('chatbot-close').addEventListener('click', () => {
            this.closeChat();
        });
        
        // Send button
        document.getElementById('send-button').addEventListener('click', () => {
            this.sendMessage();
        });
        
        // Input field
        const input = document.getElementById('message-input');
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        input.addEventListener('input', () => {
            this.autoResizeTextarea(input);
        });
        
        // Quick questions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quick-question')) {
                const question = e.target.getAttribute('data-question');
                this.sendQuickQuestion(question);
            }
        });
        
        // Close on outside click
        document.addEventListener('click', (e) => {
            const widget = document.querySelector('.chatbot-widget');
            if (this.isOpen && !widget.contains(e.target)) {
                this.closeChat();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeChat();
            }
        });
    }
    
    toggleChat() {
        if (this.isOpen) {
            this.closeChat();
        } else {
            this.openChat();
        }
    }
    
    openChat() {
        const window = document.getElementById('chatbot-window');
        const toggle = document.getElementById('chatbot-toggle');
        
        window.classList.add('active');
        toggle.classList.add('active');
        this.isOpen = true;
        
        // Focus on input
        setTimeout(() => {
            document.getElementById('message-input').focus();
        }, 300);
        
        // Track analytics
        this.trackEvent('chatbot_opened');
    }
    
    closeChat() {
        const window = document.getElementById('chatbot-window');
        const toggle = document.getElementById('chatbot-toggle');
        
        window.classList.remove('active');
        toggle.classList.remove('active');
        this.isOpen = false;
        
        // Track analytics
        this.trackEvent('chatbot_closed');
    }
    
    async sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();
        
        if (!message || this.isTyping) return;
        
        // Clear input
        input.value = '';
        this.autoResizeTextarea(input);
        
        // Add user message
        this.addMessage('user', message);
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Send to backend
            const response = await this.callChatbotAPI(message);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            // Add AI response
            this.addMessage('ai', response.reply, response.data_used);
            
            // Track successful interaction
            this.trackEvent('message_sent', { message_length: message.length });
            
        } catch (error) {
            console.error('Chatbot API error:', error);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            // Show error message
            this.addMessage('ai', 'I apologize, but I\'m having trouble connecting to the environmental data systems. Please try again in a moment, or check the dashboard for current air quality information.');
            
            // Track error
            this.trackEvent('chatbot_error', { error: error.message });
        }
    }
    
    sendQuickQuestion(question) {
        const input = document.getElementById('message-input');
        input.value = question;
        this.sendMessage();
    }
    
    async callChatbotAPI(message) {
        const response = await fetch(this.apiEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
    }
    
    addMessage(sender, content, data = null) {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageElement = document.createElement('div');
        messageElement.className = `message ${sender} message-enter`;
        
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const avatar = sender === 'ai' ? '<i class="fas fa-seedling"></i>' : '<i class="fas fa-user"></i>';
        
        messageElement.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                ${this.formatMessage(content)}
                <div class="message-time">${time}</div>
                ${data ? this.formatDataUsed(data) : ''}
            </div>
        `;
        
        messagesContainer.appendChild(messageElement);
        
        // Remove welcome message if it exists
        const welcomeMessage = messagesContainer.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }
        
        // Scroll to bottom
        this.scrollToBottom();
        
        // Store message
        this.messages.push({
            sender,
            content,
            timestamp: new Date().toISOString(),
            data
        });
        
        // Save to localStorage
        this.saveChatHistory();
    }
    
    formatMessage(content) {
        // Convert URLs to links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        content = content.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener">$1</a>');
        
        // Convert line breaks to <br>
        content = content.replace(/\n/g, '<br>');
        
        // Highlight important values (AQI, PM2.5, etc.)
        content = content.replace(/AQI:?\s*(\d+)/gi, '<strong style="color: #8b5cf6;">AQI: $1</strong>');
        content = content.replace(/PM2\.5:?\s*([\d.]+)/gi, '<strong style="color: #06b6d4;">PM2.5: $1</strong>');
        content = content.replace(/PM10:?\s*([\d.]+)/gi, '<strong style="color: #10b981;">PM10: $1</strong>');
        content = content.replace(/(\d+)°C/g, '<strong style="color: #f59e0b;">$1°C</strong>');
        content = content.replace(/(\d+)%\s*humidity/gi, '<strong style="color: #3b82f6;">$1% humidity</strong>');
        content = content.replace(/(\d+(?:\.\d+)?)\s*km\/h/gi, '<strong style="color: #8b5cf6;">$1 km/h</strong>');
        
        return content;
    }
    
    formatDataUsed(data) {
        if (!data) return '';
        
        return `
            <div style="margin-top: 8px; padding: 8px; background: rgba(139, 92, 246, 0.1); border-radius: 6px; font-size: 11px; color: #9ca3af;">
                <div style="margin-bottom: 4px;"><strong>Data used:</strong></div>
                <div>AQI: ${data.aqi} | PM2.5: ${data.pm25} µg/m³ | Temp: ${data.temperature}°C | Wind: ${data.wind_speed} km/h</div>
            </div>
        `;
    }
    
    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const messagesContainer = document.getElementById('chatbot-messages');
        const typingElement = document.createElement('div');
        typingElement.className = 'message ai typing-indicator';
        typingElement.id = 'typing-indicator';
        
        typingElement.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-seedling"></i>
            </div>
            <div class="message-content">
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingElement);
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        this.isTyping = false;
        const typingElement = document.getElementById('typing-indicator');
        if (typingElement) {
            typingElement.remove();
        }
    }
    
    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatbot-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    saveChatHistory() {
        try {
            // Keep only last 50 messages to avoid localStorage bloat
            const recentMessages = this.messages.slice(-50);
            localStorage.setItem('airiq_chat_history', JSON.stringify(recentMessages));
        } catch (error) {
            console.warn('Failed to save chat history:', error);
        }
    }
    
    loadChatHistory() {
        try {
            const saved = localStorage.getItem('airiq_chat_history');
            if (saved) {
                this.messages = JSON.parse(saved);
                
                // Restore messages (limit to last 10 for UI performance)
                const recentMessages = this.messages.slice(-10);
                const messagesContainer = document.getElementById('chatbot-messages');
                
                if (recentMessages.length > 0) {
                    // Remove welcome message
                    const welcomeMessage = messagesContainer.querySelector('.welcome-message');
                    if (welcomeMessage) {
                        welcomeMessage.remove();
                    }
                    
                    // Add saved messages
                    recentMessages.forEach(msg => {
                        this.addMessageToDOM(msg.sender, msg.content, msg.data, msg.timestamp);
                    });
                }
            }
        } catch (error) {
            console.warn('Failed to load chat history:', error);
        }
    }
    
    addMessageToDOM(sender, content, data, timestamp) {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageElement = document.createElement('div');
        messageElement.className = `message ${sender}`;
        
        const time = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const avatar = sender === 'ai' ? '<i class="fas fa-seedling"></i>' : '<i class="fas fa-user"></i>';
        
        messageElement.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                ${this.formatMessage(content)}
                <div class="message-time">${time}</div>
                ${data ? this.formatDataUsed(data) : ''}
            </div>
        `;
        
        messagesContainer.appendChild(messageElement);
    }
    
    clearHistory() {
        this.messages = [];
        localStorage.removeItem('airiq_chat_history');
        
        const messagesContainer = document.getElementById('chatbot-messages');
        messagesContainer.innerHTML = `
            <div class="welcome-message">
                <div style="margin-bottom: 12px;">
                    <i class="fas fa-wind" style="font-size: 24px; color: #8b5cf6; margin-bottom: 8px;"></i>
                </div>
                <p><strong>Chat history cleared!</strong></p>
                <p>Ask me anything about air quality and environmental conditions.</p>
            </div>
        `;
    }
    
    trackEvent(eventName, data = {}) {
        // Analytics tracking (can be integrated with Google Analytics, etc.)
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, {
                event_category: 'chatbot',
                ...data
            });
        }
        
        console.log('Chatbot Event:', eventName, data);
    }
    
    // Public methods for external integration
    sendProgrammaticMessage(message) {
        const input = document.getElementById('message-input');
        input.value = message;
        this.sendMessage();
    }
    
    openWithMessage(message) {
        this.openChat();
        setTimeout(() => {
            this.sendProgrammaticMessage(message);
        }, 500);
    }
    
    // Integration with dashboard data
    updateWithCurrentData(aqiData) {
        // This can be called from the dashboard to provide context
        this.currentAQIData = aqiData;
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit to ensure other scripts are loaded
    setTimeout(() => {
        window.airiqChatbot = new AirIQChatbot();
        
        // Global functions for external integration
        window.openChatbot = () => window.airiqChatbot.openChat();
        window.openChatbotWithMessage = (message) => window.airiqChatbot.openWithMessage(message);
        window.clearChatHistory = () => window.airiqChatbot.clearHistory();
        
        console.log('AirIQ Chatbot ready for environmental assistance!');
    }, 1000);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AirIQChatbot;
}