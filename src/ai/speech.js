let selectedVoice = null;
let queue = [];
let isSpeaking = false;
let lastMessage = "";
let lastTime = 0;

// ===== LOAD VOICE =====
export function stopSpeech() {
  window.speechSynthesis.cancel();

  // RESET TOÀN BỘ TRẠNG THÁI
  queue = [];
  isSpeaking = false;
  lastMessage = "";
  lastTime = 0;
}
function loadVoices() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;

  selectedVoice =
    voices.find(
      (v) =>
        v.lang === "vi-VN" &&
        (v.name.toLowerCase().includes("female") ||
          v.name.toLowerCase().includes("hoaimy") ||
          v.name.toLowerCase().includes("google"))
    ) ||
    voices.find((v) => v.lang === "vi-VN") ||
    voices[0];
}

window.speechSynthesis.onvoiceschanged = loadVoices;

// ===== HÀM NÓI CHÍNH =====
function processQueue() {
  if (isSpeaking || queue.length === 0) return;

  const text = queue.shift();

  const utterance = new SpeechSynthesisUtterance(text);

  if (!selectedVoice) loadVoices();
  if (selectedVoice) utterance.voice = selectedVoice;

  utterance.lang = "vi-VN";
  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  utterance.volume = 1;

  utterance.onstart = () => {
    isSpeaking = true;
  };

  utterance.onend = () => {
    isSpeaking = false;
    setTimeout(processQueue, 300); // nghỉ 1 chút rồi nói tiếp
  };
  utterance.onerror = () => {
  isSpeaking = false;
  setTimeout(processQueue, 300);
};

  window.speechSynthesis.speak(utterance);
}

// ===== EXPORT FUNCTION =====
export function speak(text, priority = false) {
  if (!text) return;

  const now = Date.now();

  // Không lặp lại câu giống nhau trong 4 giây
  if (text === lastMessage && now - lastTime < 4000) return;

  lastMessage = text;
  lastTime = now;

  if (priority) {
    // Ưu tiên cao → xóa queue và nói ngay
    queue = [text];
    window.speechSynthesis.cancel();
    isSpeaking = false;
  } else {
    // Nếu queue quá dài → bỏ câu cũ
    if (queue.length > 3) {
      queue.shift();
    }
    queue.push(text);
  }

  processQueue();
}