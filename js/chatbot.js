/* ==========================================================================
   CHATBOT UI WIDGET - SHE CAN FOUNDATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initChatbot();
});

function initChatbot() {
  const chatbotWidget = document.getElementById('chatbot');
  const toggleBtn = document.getElementById('chat-toggle');
  const messagesContainer = document.getElementById('chat-messages');
  const quickRepliesContainer = document.getElementById('chat-replies');

  if (!chatbotWidget || !toggleBtn || !messagesContainer || !quickRepliesContainer) return;

  // Toggle Chat Window
  toggleBtn.addEventListener('click', () => {
    chatbotWidget.classList.toggle('active');
    
    // Scroll to bottom when opening
    if (chatbotWidget.classList.contains('active')) {
      setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }, 300);
    }
  });

  // Chat Data (Q&A Mapping)
  const chatbotBrain = {
    'who_are_you': {
      question: 'Who are you?',
      reply: 'We are the <strong>She Can Foundation</strong>, an impact-driven NGO dedicated to empowering women through education, skill development, community mentorship, and social advocacy. Our goal is to bridge the gender gap and create sustainable opportunities for women worldwide.'
    },
    'how_to_volunteer': {
      question: 'How can I volunteer?',
      reply: 'You can join us by clicking the <strong>Join Us</strong> button in the navigation bar or in our Volunteer section! Choose from mentoring, teaching, event planning, or administrative support. Once you sign up, our coordinator will reach out to you.'
    },
    'donation_info': {
      question: 'Where do donations go?',
      reply: 'Transparency is our core value. 100% of your contributions go straight to our initiatives: <strong>45%</strong> for skill training courses, <strong>35%</strong> for educational scholarships, <strong>12%</strong> for community resource distribution, and <strong>8%</strong> for global administrative setups.'
    },
    'our_programs': {
      question: 'What programs do you run?',
      reply: 'We focus on four pillars:<br>1. <strong>Women Empowerment</strong> (leadership, counseling)<br>2. <strong>Education Support</strong> (scholarships, tuition)<br>3. <strong>Skill Development</strong> (IT, tailoring, trade workshops)<br>4. <strong>Community Outreach</strong> (health checkups, family aid).'
    }
  };

  // Add Message to DOM
  const addMessage = (text, sender) => {
    const msg = document.createElement('div');
    msg.classList.add('chat-msg', sender);
    msg.innerHTML = text;
    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return msg;
  };

  // Show Typing Indicator
  const showTypingIndicator = () => {
    const indicator = document.createElement('div');
    indicator.classList.add('chat-msg', 'bot', 'typing-container');
    indicator.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    messagesContainer.appendChild(indicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return indicator;
  };

  // Handle User Choice
  const handleReplyClick = (key) => {
    const qa = chatbotBrain[key];
    if (!qa) return;

    // 1. Add user's question
    addMessage(qa.question, 'user');

    // 2. Hide quick replies during answer typing
    quickRepliesContainer.style.pointerEvents = 'none';
    quickRepliesContainer.style.opacity = '0.5';

    // 3. Show typing indicator and simulate delay
    const typingIndicator = showTypingIndicator();

    setTimeout(() => {
      // Remove typing indicator
      typingIndicator.remove();
      
      // Add bot reply
      addMessage(qa.reply, 'bot');
      
      // Restore quick replies
      quickRepliesContainer.style.pointerEvents = 'auto';
      quickRepliesContainer.style.opacity = '1';
    }, 1200); // 1.2s delay for realism
  };

  // Generate Quick Reply Buttons
  const renderQuickReplies = () => {
    quickRepliesContainer.innerHTML = '';
    
    Object.keys(chatbotBrain).forEach(key => {
      const btn = document.createElement('button');
      btn.className = 'chat-reply-btn';
      btn.textContent = chatbotBrain[key].question;
      
      btn.addEventListener('click', () => {
        handleReplyClick(key);
      });
      
      quickRepliesContainer.appendChild(btn);
    });
  };

  // Initialize
  renderQuickReplies();
}
