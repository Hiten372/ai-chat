document.addEventListener("DOMContentLoaded", () => {
  // ── Auth check ──
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/login";
    return;
  }

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ── DOM Elements ──
  const chatForm = document.getElementById("chatForm");
  const userInput = document.getElementById("userInput");
  const chatMessages = document.getElementById("chatMessages");
  const sendButton = document.getElementById("sendButton");
  const clearChatButton = document.getElementById("clearChat");
  const newChatBtn = document.getElementById("newChatBtn");
  const chatList = document.getElementById("chatList");
  const chatTitle = document.getElementById("chatTitle");
  const logoutBtn = document.getElementById("logoutBtn");
  const userName = document.getElementById("userName");
  const userAvatar = document.getElementById("userAvatar");
  const toggleSidebar = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");

  // ── State ──
  let isLoading = false;
  let currentChatId = null;
  let messages = [];
  let chats = [];

  // ── Config ──
  const CONFIG = {
    requestTimeout: 30000,
  };

  // ── Auth headers ──
  function authHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    };
  }

  // ── Handle 401 ──
  function handleAuthError(res) {
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return true;
    }
    return false;
  }

  // ── Init user display ──
  if (user.username) {
    userName.textContent = user.username;
    userAvatar.textContent = user.username.charAt(0).toUpperCase();
  }

  // ── Sidebar toggle ──
  toggleSidebar.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  // ── Logout ──
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  });

  // ── Welcome message ──
  const welcomeMessage = {
    role: "assistant",
    content: "Hello! I'm your AI assistant. How can I help you today?",
    timestamp: Date.now(),
  };

  // ═════════════════════════════════════
  //  CHAT LIST (SIDEBAR)
  // ═════════════════════════════════════

  async function loadChatList() {
    try {
      const res = await fetch("/api/chats", { headers: authHeaders() });
      if (handleAuthError(res)) return;
      chats = await res.json();
      renderChatList();
    } catch (err) {
      console.error("Failed to load chats:", err);
    }
  }

  function renderChatList() {
    chatList.innerHTML = "";
    if (chats.length === 0) {
      chatList.innerHTML =
        '<p class="no-chats">No chats yet. Start a new one!</p>';
      return;
    }
    chats.forEach((chat) => {
      const item = document.createElement("div");
      item.className = "chat-item";
      if (chat._id === currentChatId) item.classList.add("active");
      item.textContent = chat.title || "New Chat";
      item.addEventListener("click", () => openChat(chat._id));
      chatList.appendChild(item);
    });
  }

  // ═════════════════════════════════════
  //  OPEN / CREATE CHAT
  // ═════════════════════════════════════

  async function openChat(chatId) {
    try {
      const res = await fetch(`/api/chats/${chatId}`, {
        headers: authHeaders(),
      });
      if (handleAuthError(res)) return;
      const chat = await res.json();

      currentChatId = chat._id;
      messages = chat.messages || [];
      chatTitle.textContent = chat.title || "AI Chat";

      renderChats();
      renderChatList();

      // Close sidebar on mobile
      sidebar.classList.remove("open");
    } catch (err) {
      console.error("Failed to open chat:", err);
    }
  }

  async function createNewChat() {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ title: "New Chat" }),
      });
      if (handleAuthError(res)) return;
      const chat = await res.json();

      currentChatId = chat._id;
      messages = [];
      chatTitle.textContent = "New Chat";

      renderChats();
      await loadChatList();

      sidebar.classList.remove("open");
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  }

  newChatBtn.addEventListener("click", createNewChat);

  // ═════════════════════════════════════
  //  RENDER MESSAGES
  // ═════════════════════════════════════

  function renderChats() {
    chatMessages.replaceChildren();

    if (messages.length === 0) {
      renderMessage(welcomeMessage);
    } else {
      messages.forEach((msg) => renderMessage(msg));
    }

    scrollToBottom();
  }

  function renderMessage(msg) {
    const message = document.createElement("div");
    message.className = "message";

    if (msg.role === "user") {
      message.classList.add("user-message");
    }

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    if (msg.role === "user") {
      avatar.classList.add("user-avatar");
      avatar.textContent = user.username
        ? user.username.charAt(0).toUpperCase()
        : "U";
    } else {
      avatar.textContent = "AI";
    }

    const content = document.createElement("div");
    content.className = "message-content";

    if (msg.role === "error") {
      content.style.color = "red";
      content.textContent = "Error: " + msg.content;
    } else {
      const html = marked.parse(msg.content);
      content.innerHTML = DOMPurify.sanitize(html);
    }

    message.append(avatar, content);
    chatMessages.appendChild(message);
    return message;
  }

  // ═════════════════════════════════════
  //  ADD MESSAGE
  // ═════════════════════════════════════

  function addMessage(content, role) {
    const message = { role, content, timestamp: Date.now() };
    messages.push(message);
    renderMessage(message);
    scrollToBottom();
  }

  // ═════════════════════════════════════
  //  TYPING INDICATOR
  // ═════════════════════════════════════

  function showTypingIndicator() {
    const indicator = document.createElement("div");
    indicator.className = "message typing-message";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "AI";

    const typing = document.createElement("div");
    typing.className = "typing-indicator";

    for (let i = 0; i < 3; i++) {
      const dot = document.createElement("div");
      dot.className = "dot";
      typing.appendChild(dot);
    }

    indicator.append(avatar, typing);
    chatMessages.appendChild(indicator);
    scrollToBottom();
    return indicator;
  }

  function addErrorMessage(error) {
    addMessage(error, "error");
  }

  // ═════════════════════════════════════
  //  API REQUEST
  // ═════════════════════════════════════

  async function generateResponse(userMessage) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      CONFIG.requestTimeout
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          message: userMessage,
          chatId: currentChatId,
        }),
        signal: controller.signal,
      });

      if (handleAuthError(res)) return;

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid response from server.");
      }

      if (!res.ok) {
        throw new Error(data?.error || `Server error (${res.status})`);
      }

      const answer = data?.choices?.[0]?.message?.content;

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("The AI returned an empty response.");
      }

      return answer;
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("Request timed out. Please try again.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  // ═════════════════════════════════════
  //  FORM SUBMISSION
  // ═════════════════════════════════════

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const message = userInput.value.trim();
    if (!message) return;

    // Create a new chat if none is selected
    if (!currentChatId) {
      try {
        const res = await fetch("/api/chats", {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ title: "New Chat" }),
        });
        if (handleAuthError(res)) return;
        const chat = await res.json();
        currentChatId = chat._id;
      } catch (err) {
        addErrorMessage("Failed to create chat. Please try again.");
        return;
      }
    }

    isLoading = true;
    sendButton.disabled = true;

    addMessage(message, "user");
    userInput.value = "";
    userInput.style.height = "auto";

    const typingIndicator = showTypingIndicator();

    try {
      const response = await generateResponse(message);
      addMessage(response, "assistant");

      // Reload sidebar to update title
      await loadChatList();
    } catch (error) {
      console.error("Chat error:", error);
      addErrorMessage(error.message || "Something went wrong.");
    } finally {
      typingIndicator.remove();
      isLoading = false;
      sendButton.disabled = false;
      userInput.focus();
    }
  });

  // ═════════════════════════════════════
  //  DELETE CHAT
  // ═════════════════════════════════════

  clearChatButton.addEventListener("click", async () => {
    if (isLoading || !currentChatId) return;

    if (!confirm("Delete this chat?")) return;

    try {
      const res = await fetch(`/api/chats/${currentChatId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (handleAuthError(res)) return;

      currentChatId = null;
      messages = [];
      chatTitle.textContent = "AI Chat";
      renderChats();
      await loadChatList();
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  });

  // ═════════════════════════════════════
  //  TEXTAREA HELPERS
  // ═════════════════════════════════════

  userInput.addEventListener("input", () => {
    userInput.style.height = "auto";
    userInput.style.height = Math.min(userInput.scrollHeight, 180) + "px";
  });

  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // ═════════════════════════════════════
  //  INIT
  // ═════════════════════════════════════

  loadChatList();
});
