let lastMessage = "";
let lastTime = 0;
let selectedVoice = null;

// Đợi load danh sách voice
function loadVoices() {
  const voices = window.speechSynthesis.getVoices();

  if (!voices.length) return;

  // Ưu tiên giọng nữ tiếng Việt (thường là HoaiMy hoặc Google Vietnamese)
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

// Chrome load voice chậm → cần event này
window.speechSynthesis.onvoiceschanged = loadVoices;

export function speak(text) {
  if (!text) return;

  const now = Date.now();

  // tránh nói spam
  if (text === lastMessage && now - lastTime < 3000) return;

  lastMessage = text;
  lastTime = now;

  const utterance = new SpeechSynthesisUtterance(text);

  if (!selectedVoice) loadVoices();
  if (selectedVoice) utterance.voice = selectedVoice;

  utterance.lang = "vi-VN";

  // 🎛 Điều chỉnh giọng
  utterance.rate = 0.95;   // tốc độ vừa phải (1 là mặc định)
  utterance.pitch = 1.2;   // hơi cao → nữ tính hơn
  utterance.volume = 1;    // âm lượng tối đa

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}