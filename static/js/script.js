/* =========================================================
   DecodeBot — Frontend Logic
   Handles chat requests, UI state, sidebar, and background
   particles. No page reloads — everything runs over fetch().
   ========================================================= */

(() => {
    "use strict";

    // -----------------------------------------------------
    // Element references
    // -----------------------------------------------------
    const chatForm = document.getElementById("chatForm");
    const messageInput = document.getElementById("messageInput");
    const sendBtn = document.getElementById("sendBtn");
    const chatMessages = document.getElementById("chatMessages");
    const chatWindow = document.getElementById("chatWindow");
    const clearChatBtn = document.getElementById("clearChatBtn");
    const messageCounter = document.getElementById("messageCounter");

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const mobileSidebarBtn = document.getElementById("mobileSidebarBtn");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    const particlesContainer = document.getElementById("particles");

    // Running message count (for the sidebar counter)
    let messageCount = 0;

    // -----------------------------------------------------
    // Utility: escape HTML to prevent injection
    // -----------------------------------------------------
    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    // -----------------------------------------------------
    // Auto-resize the textarea as the user types
    // -----------------------------------------------------
    function autoResizeInput() {
        messageInput.style.height = "auto";
        messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + "px";
    }

    messageInput.addEventListener("input", autoResizeInput);

    // Enter = send, Shift+Enter = newline
    messageInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            chatForm.requestSubmit();
        }
    });

    // -----------------------------------------------------
    // Scroll chat to the newest message
    // -----------------------------------------------------
    function scrollToBottom() {
        chatWindow.scrollTo({
            top: chatWindow.scrollHeight,
            behavior: "smooth"
        });
    }

    // -----------------------------------------------------
    // Render a chat bubble
    // -----------------------------------------------------
    function appendMessage(role, text) {
        const wrapper = document.createElement("div");
        wrapper.className = `message ${role === "user" ? "user-message" : "bot-message"}`;

        const avatar = document.createElement("div");
        avatar.className = `avatar ${role === "user" ? "user-avatar" : "bot-avatar"}`;
        avatar.textContent = role === "user" ? "🧑" : "🤖";

        const bubble = document.createElement("div");
        bubble.className = `message-bubble ${role === "user" ? "user-bubble" : "bot-bubble"}`;
        bubble.innerHTML = `<p>${escapeHtml(text)}</p>`;

        wrapper.appendChild(avatar);
        wrapper.appendChild(bubble);
        chatMessages.appendChild(wrapper);

        scrollToBottom();
        return wrapper;
    }

    // -----------------------------------------------------
    // Render the "DecodeBot is thinking..." indicator
    // -----------------------------------------------------
    function showTypingIndicator() {
        const wrapper = document.createElement("div");
        wrapper.className = "message bot-message";
        wrapper.id = "typingIndicator";

        wrapper.innerHTML = `
            <div class="avatar bot-avatar">🤖</div>
            <div class="message-bubble bot-bubble typing-bubble">
                <span class="typing-text">DecodeBot is thinking</span>
                <span class="typing-dots"><span></span><span></span><span></span></span>
            </div>
        `;

        chatMessages.appendChild(wrapper);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const el = document.getElementById("typingIndicator");
        if (el) el.remove();
    }

    // -----------------------------------------------------
    // Update sidebar message counter
    // -----------------------------------------------------
    function updateCounter() {
        messageCounter.textContent = messageCount;
    }

    // -----------------------------------------------------
    // Toggle send button + input disabled state
    // -----------------------------------------------------
    function setSending(isSending) {
        sendBtn.disabled = isSending;
        messageInput.disabled = isSending;
    }

    // -----------------------------------------------------
    // Submit handler — sends the message to Flask
    // -----------------------------------------------------
    chatForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const text = messageInput.value.trim();
        if (!text) return;

        // Render user's message immediately
        appendMessage("user", text);
        messageCount++;
        updateCounter();

        messageInput.value = "";
        autoResizeInput();
        setSending(true);
        showTypingIndicator();

        try {
            const response = await fetch("/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();

            removeTypingIndicator();

            if (!response.ok) {
                appendMessage("bot", data.error || "Something went wrong. Please try again.");
            } else {
                appendMessage("bot", data.response);
                messageCount++;
                if (typeof data.count === "number") {
                    messageCount = data.count;
                }
                updateCounter();
            }
        } catch (err) {
            removeTypingIndicator();
            appendMessage("bot", "⚠️ Couldn't reach the server. Please check your connection and try again.");
        } finally {
            setSending(false);
            messageInput.focus();
        }
    });

    // -----------------------------------------------------
    // Clear chat — resets frontend + notifies backend
    // -----------------------------------------------------
    clearChatBtn.addEventListener("click", async () => {
        clearChatBtn.disabled = true;

        try {
            const response = await fetch("/clear", { method: "POST" });
            const data = await response.json();

            if (response.ok && data.success) {
                chatMessages.innerHTML = "";
                appendMessage("bot", "Conversation cleared. Let's start fresh — what's on your mind?");
                messageCount = 0;
                updateCounter();
            }
        } catch (err) {
            appendMessage("bot", "⚠️ Couldn't clear the conversation right now. Please try again.");
        } finally {
            clearChatBtn.disabled = false;
        }
    });

    // -----------------------------------------------------
    // Sidebar toggle (desktop collapse + mobile drawer)
    // -----------------------------------------------------
    const appShell = document.querySelector(".app-shell");

    sidebarToggle.addEventListener("click", () => {
        if (window.innerWidth <= 820) {
            sidebar.classList.remove("open");
            sidebarOverlay.classList.remove("active");
        } else {
            appShell.classList.toggle("sidebar-collapsed");
        }
    });

    mobileSidebarBtn.addEventListener("click", () => {
        sidebar.classList.add("open");
        sidebarOverlay.classList.add("active");
    });

    sidebarOverlay.addEventListener("click", () => {
        sidebar.classList.remove("open");
        sidebarOverlay.classList.remove("active");
    });

    // -----------------------------------------------------
    // Animated background particles
    // -----------------------------------------------------
    function createParticles(count = 28) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement("span");
            particle.className = "particle";

            const left = Math.random() * 100;
            const duration = 12 + Math.random() * 14;
            const delay = Math.random() * 20;
            const drift = (Math.random() * 80 - 40).toFixed(0) + "px";
            const size = (2 + Math.random() * 3).toFixed(1) + "px";

            particle.style.left = `${left}%`;
            particle.style.width = size;
            particle.style.height = size;
            particle.style.setProperty("--drift", drift);
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `${delay}s`;

            particlesContainer.appendChild(particle);
        }
    }

    // -----------------------------------------------------
    // Init (script tag is at the end of <body>, so the DOM
    // is already parsed by the time this runs)
    // -----------------------------------------------------
    createParticles();
    messageInput.focus();
})();
