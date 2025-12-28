document.addEventListener('DOMContentLoaded', () => {
    const chatContainer = document.getElementById('chat-container');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const emptyState = document.querySelector('.empty-state');

    // State
    let isTyping = false;

    // Scale textarea
    userInput.addEventListener('input', function () {
        this.style.height = 'auto'; // Reset
        this.style.height = (this.scrollHeight) + 'px';

        // Toggle send button
        if (this.value.trim().length > 0) {
            sendBtn.removeAttribute('disabled');
        } else {
            sendBtn.setAttribute('disabled', 'true');
        }
    });

    // Keys
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);

    function sendMessage() {
        const text = userInput.value.trim();
        if (!text || isTyping) return;

        // Hide empty state if first message
        if (emptyState) {
            emptyState.style.display = 'none';
        }

        // 1. Add User Message
        appendMessage('user', text);

        // Clear input
        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.setAttribute('disabled', 'true');

        // 2. Show Thinking Indicator
        isTyping = true;
        const thinkingId = appendThinkingIndicator();

        // 3. Simulate Network Delay & Stream
        setTimeout(() => {
            // Remove Thinking
            removeMessage(thinkingId);

            // Simple mock response logic for casual persona
            const response = generateCasualResponse(text);
            streamResponse(response);
        }, 600 + Math.random() * 800); // Random delay
    }

    function generateCasualResponse(input) {
        const lower = input.toLowerCase();

        if (lower.match(/^(hey|hi|hello|yo)/)) return "Yo. Wassup?";
        if (lower.includes("wassup") || lower.includes("what's up")) return "Bas badhiya. Wbu?";
        if (lower.includes("who are you")) return "Just a local model. Chilling on your PC.";
        if (lower.includes("how are you")) return "All good. Mast.";
        if (lower.includes("bye")) return "See ya.";
        if (lower.includes("look")) return "Looks clean to me.";

        // Random casual responses
        const casuals = [
            "Got it.",
            "Hmm, interesting.",
            "Samjha.",
            "Cool cool.",
            "Sure, why not.",
            "Okay, fair point.",
            "Achha, phir?",
            "Makes sense."
        ];
        return casuals[Math.floor(Math.random() * casuals.length)];
    }

    function appendMessage(role, text) {
        const wrapper = document.createElement('div');
        wrapper.className = `message-row ${role}`;

        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'message-content-wrapper';

        // Avatar
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = role === 'user' ? 'U' : 'AI';

        // Text
        const msgText = document.createElement('div');
        msgText.className = 'message-text';
        msgText.innerText = text; // Secure text content

        if (role === 'assistant') {
            const copyBtn = document.createElement('button');
            copyBtn.className = 'msg-copy-btn';
            copyBtn.innerHTML = `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
            `;
            copyBtn.title = "Copy to clipboard";
            copyBtn.onclick = () => copyToClipboard(text, copyBtn);
            msgText.appendChild(copyBtn);
        }

        contentWrapper.appendChild(avatar);
        contentWrapper.appendChild(msgText);
        wrapper.appendChild(contentWrapper);

        chatContainer.appendChild(wrapper);
        scrollToBottom();
    }

    function appendThinkingIndicator() {
        const id = 'thinking-' + Date.now();
        const wrapper = document.createElement('div');
        wrapper.id = id;
        wrapper.className = 'message-row assistant';

        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'message-content-wrapper';

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = 'AI';

        const msgText = document.createElement('div');
        msgText.className = 'message-text';

        const loader = document.createElement('div');
        loader.className = 'typing-gem';
        loader.innerHTML = `
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        `;

        msgText.appendChild(loader);
        contentWrapper.appendChild(avatar);
        contentWrapper.appendChild(msgText);
        wrapper.appendChild(contentWrapper);

        chatContainer.appendChild(wrapper);
        scrollToBottom();
        return id;
    }

    function removeMessage(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function streamResponse(fullText) {
        // Create container first
        const wrapper = document.createElement('div');
        wrapper.className = 'message-row assistant';

        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'message-content-wrapper';

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = 'AI';

        const msgText = document.createElement('div');
        msgText.className = 'message-text';
        // Placeholder for streaming
        msgText.innerHTML = '';

        // Add copy button immediately? Or after? Let's add it attached to the container
        const copyBtn = document.createElement('button');
        copyBtn.className = 'msg-copy-btn';
        copyBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
        `;
        copyBtn.onclick = () => copyToClipboard(fullText, copyBtn); // We know full text, or we grab innerText later
        msgText.appendChild(copyBtn);

        contentWrapper.appendChild(avatar);
        contentWrapper.appendChild(msgText);
        wrapper.appendChild(contentWrapper);
        chatContainer.appendChild(wrapper);

        // Stream logic
        let i = 0;
        isTyping = true;

        function type() {
            if (i < fullText.length) {
                const char = fullText.charAt(i);
                // Handle newlines lightly
                if (char === '\n') {
                    msgText.insertBefore(document.createElement('br'), copyBtn);
                } else {
                    const span = document.createElement('span');
                    span.textContent = char;
                    msgText.insertBefore(span, copyBtn); // Insert before copy btn
                }
                i++;
                scrollToBottom();
                setTimeout(type, 15); // Fast typing
            } else {
                isTyping = false;
            }
        }
        type();
    }

    function scrollToBottom() {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function copyToClipboard(text, btn) {
        navigator.clipboard.writeText(text).then(() => {
            const original = btn.innerHTML;
            btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10a37f" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
            setTimeout(() => {
                btn.innerHTML = original;
            }, 2000);
        });
    }
});
