const messagesEl = document.getElementById("messages");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");

const history = [];

function addBubble(text, role) {
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  messagesEl.appendChild(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}

function setLoading(loading) {
  messageInput.disabled = loading;
  sendBtn.disabled = loading;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const message = messageInput.value.trim();
  if (!message) return;

  addBubble(message, "user");
  messageInput.value = "";
  setLoading(true);

  const typingBubble = addBubble("typing...", "promi typing");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });

    const data = await res.json();
    typingBubble.remove();

    if (!res.ok) {
      addBubble(data.error || "Something went wrong.", "promi");
      return;
    }

    addBubble(data.reply, "promi");
    history.push({ role: "user", text: message });
    history.push({ role: "promi", text: data.reply });
  } catch {
    typingBubble.remove();
    addBubble("Network error. Is the server running?", "promi");
  } finally {
    setLoading(false);
    messageInput.focus();
  }
});

messageInput.focus();
