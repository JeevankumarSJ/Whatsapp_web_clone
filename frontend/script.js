// let selectedWaId = null;

// async function loadConversations() {
//     const res = await fetch("http://127.0.0.1:5000/conversations");
//     const chats = await res.json();

//     const chatList = document.getElementById("chatList");
//     chatList.innerHTML = "";

//     chats.forEach(chat => {
//         const div = document.createElement("div");
//         div.className = "chat-item";
//         div.textContent = chat._id + ": " + chat.last_message;
//         div.onclick = () => {
//             selectedWaId = chat._id;
//             loadMessages(selectedWaId);
//         };
//         chatList.appendChild(div);
//     });
// }

// async function loadMessages(wa_id) {
//     const res = await fetch(`http://127.0.0.1:5000/messages/${wa_id}`);
//     const messages = await res.json();

//     const chatMessages = document.getElementById("chatMessages");
//     chatMessages.innerHTML = "";

//     messages.forEach(msg => {
//         const div = document.createElement("div");
//         div.className = msg.from === "me" ? "message me" : "message";
//         div.textContent = msg.text;
//         chatMessages.appendChild(div);
//     });
// }

// async function sendMessage() {
//     const input = document.getElementById("messageInput");
//     const text = input.value.trim();
//     if (!text || !selectedWaId) return;

//     // 1. Save to DB
//     // await fetch("http://127.0.0.1:5000/send_message", 
//        await fetch("http://127.0.0.1:5000/send_message",  {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ wa_id: selectedWaId, text })
//     });

//     // 2. Update UI instantly
//     const chatMessages = document.getElementById("chatMessages");
//     const div = document.createElement("div");
//     div.className = "message me";
//     div.textContent = text;
//     chatMessages.appendChild(div);

//     input.value = "";
// }

// document.getElementById('emojiBtn').addEventListener('click', () => {
//   const input = document.getElementById('messageInput');
//   input.value += '😊';  // You can replace with any emoji or open a picker here
//   input.focus();
// });

// document.getElementById("sendBtn").addEventListener("click", sendMessage);

// // Initial load
// loadConversations();
let selectedWaId = null;
const API_BASE = "https://whatsapp-web-clone-3ahc.onrender.com";

async function loadConversations() {
    const res = await fetch(`${API_BASE}/conversations`);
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
    const res = await fetch(`${API_BASE}/messages/${wa_id}`);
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

    await fetch(`${API_BASE}/send_message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wa_id: selectedWaId, text })
    });

    const chatMessages = document.getElementById("chatMessages");
    const div = document.createElement("div");
    div.className = "message me";
    div.textContent = text;
    chatMessages.appendChild(div);

    input.value = "";
}

document.getElementById('emojiBtn').addEventListener('click', () => {
  const input = document.getElementById('messageInput');
  input.value += '😊';
  input.focus();
});

document.getElementById("sendBtn").addEventListener("click", sendMessage);

loadConversations();
