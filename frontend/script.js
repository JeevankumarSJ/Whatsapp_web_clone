// const API_BASE = "http://localhost:5000";
// let currentChatId = null;

// // Load conversations
// async function loadConversations() {
//     const res = await fetch(`${API_BASE}/conversations`);
//     const chats = await res.json();
//     const chatList = document.getElementById("chatList");
//     chatList.innerHTML = "";
//     chats.forEach(chat => {
//         const div = document.createElement("div");
//         div.className = "chat-item";
//         div.innerHTML = `<b>${chat._id}</b><br>${chat.last_message}`;
//         div.onclick = () => loadMessages(chat._id);
//         chatList.appendChild(div);
//     });
// }

// // Load messages
// async function loadMessages(wa_id) {
//     currentChatId = wa_id;
//     const res = await fetch(`${API_BASE}/messages/${wa_id}`);
//     const msgs = await res.json();
//     const chatMessages = document.getElementById("chatMessages");
//     chatMessages.innerHTML = "";
//     msgs.forEach(appendMessage);
// }

// // Append message bubble
// function appendMessage(msg) {
//     const div = document.createElement("div");
//     div.className = `message ${msg.from === "me" ? "me" : "other"}`;
//     div.textContent = msg.text;
//     document.getElementById("chatMessages").appendChild(div);
// }

// // Send message
// document.getElementById("sendBtn").onclick = async () => {
//     const text = document.getElementById("messageInput").value;
//     if (!text || !currentChatId) return;
//     await fetch(`${API_BASE}/send_message`, {
//         method: "POST",
//         headers: {"Content-Type": "application/json"},
//         body: JSON.stringify({wa_id: currentChatId, text})
//     });
//     document.getElementById("messageInput").value = "";
//     loadMessages(currentChatId);
// };

// // Auto-refresh messages every 5 seconds
// setInterval(() => {
//     if (currentChatId) loadMessages(currentChatId);
// }, 5000);

// // Load chats on start
// loadConversations();


let selectedWaId = null;

async function loadConversations() {
    const res = await fetch("http://127.0.0.1:5000/conversations");
    const chats = await res.json();

    const chatList = document.getElementById("chatList");
    chatList.innerHTML = "";

    chats.forEach(chat => {
        const div = document.createElement("div");
        div.className = "chat-item";
        div.textContent = chat._id + ": " + chat.last_message;
        div.onclick = () => {
            selectedWaId = chat._id;
            loadMessages(selectedWaId);
        };
        chatList.appendChild(div);
    });
}

async function loadMessages(wa_id) {
    const res = await fetch(`http://127.0.0.1:5000/messages/${wa_id}`);
    const messages = await res.json();

    const chatMessages = document.getElementById("chatMessages");
    chatMessages.innerHTML = "";

    messages.forEach(msg => {
        const div = document.createElement("div");
        div.className = msg.from === "me" ? "message me" : "message";
        div.textContent = msg.text;
        chatMessages.appendChild(div);
    });
}

async function sendMessage() {
    const input = document.getElementById("messageInput");
    const text = input.value.trim();
    if (!text || !selectedWaId) return;

    // 1. Save to DB
    await fetch("http://127.0.0.1:5000/send_message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wa_id: selectedWaId, text })
    });

    // 2. Update UI instantly
    const chatMessages = document.getElementById("chatMessages");
    const div = document.createElement("div");
    div.className = "message me";
    div.textContent = text;
    chatMessages.appendChild(div);

    input.value = "";
}

document.getElementById("sendBtn").addEventListener("click", sendMessage);

// Initial load
loadConversations();
