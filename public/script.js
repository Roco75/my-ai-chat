const ws = new WebSocket(`ws://${window.location.host}`);
const chat = document.getElementById("chat");
const input = document.getElementById("message");
const sendBtn = document.getElementById("send");

let aiResponse = "";

ws.onmessage = (event) => {
  if (event.data === "[END]") {
    aiResponse += "\n\n";
    return;
  }
  if (event.data === "[ERROR]") {
    aiResponse += "\n❌ Error from AI.";
    return;
  }

  aiResponse += event.data;
  chat.innerHTML = `<pre>${aiResponse}</pre>`;
};

sendBtn.onclick = () => {
  const msg = input.value;
  if (msg.trim()) {
    chat.innerHTML += `<div><b>You:</b> ${msg}</div>`;
    aiResponse = "\nAI: ";
    ws.send(msg);
    input.value = "";
  }
};

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendBtn.click();
});
