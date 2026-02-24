function getDistance(A, B) {
  const dx = A.x - B.x;
  const dy = A.y - B.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function analyzePose(poseLandmarks) {
  if (!poseLandmarks) return null;

  // ===== LẤY CÁC ĐIỂM =====
  const leftElbow = poseLandmarks[13];
  const rightElbow = poseLandmarks[14];

  const leftWrist = poseLandmarks[15];
  const rightWrist = poseLandmarks[16];

  if (!leftElbow || !rightElbow || !leftWrist || !rightWrist) return null;

  // ===== TÍNH KHOẢNG CÁCH =====
  const elbowDistance = getDistance(leftElbow, rightElbow);
  const wristDistance = getDistance(leftWrist, rightWrist);

  // ===== NGƯỠNG (có thể chỉnh) =====
  const ELBOW_THRESHOLD = 0.3;
  const WRIST_THRESHOLD = 0.12;

  // ===== LOGIC AI =====
  if (elbowDistance > ELBOW_THRESHOLD) {
    return "Khép hai khuỷu tay lại gần nhau hơn";
  }

  if (wristDistance > WRIST_THRESHOLD) {
    return "Giữ hai bàn tay sát nhau hơn";
  }

  return "Tốt, hai tay giữ đúng vị trí";
}