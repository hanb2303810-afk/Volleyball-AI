// ==============================
// CAO TAY STATE
// ==============================

let highStage = "PREPARE"; // Trang thái hiện tại
let prevWristYHigh = null;// vị trí tay trước đó để so sánh chuyển động lên xuống
let totalHigh = 0;
let correctHigh = 0;

function resetHigh() {
  highStage = "PREPARE";
  prevWristYHigh = null;
}

export function resetHighDiem() {
  totalHigh = 0;
  correctHigh = 0;
}

export function getHighStats() {
  return {
    total: totalHigh,
    correct: correctHigh,
    accuracy:
      totalHigh === 0
        ? 0
        : Math.round((correctHigh / totalHigh) * 100)
  };
}

export function getHighStage() {
  return highStage;
}
export function analyzeHigh(poseLandmarks) {

  const leftShoulder = poseLandmarks[11];
  const rightShoulder = poseLandmarks[12];
  const leftElbow = poseLandmarks[13];
  const rightElbow = poseLandmarks[14];
  const leftWrist = poseLandmarks[15];
  const rightWrist = poseLandmarks[16];

  if (!leftWrist || !rightWrist || !leftElbow || !rightElbow) {
    resetHigh();
    return "Không nhận diện tay";
  }

  const wristY = (leftWrist.y + rightWrist.y) / 2;
  const elbowY = (leftElbow.y + rightElbow.y) / 2;
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;

  const wristX = (leftWrist.x + rightWrist.x) / 2; // dùng để check hướng
  const wristDistance = Math.abs(leftWrist.x - rightWrist.x);



  // ==============================
  // ĐIỀU KIỆN CHUNG
  // ==============================

  const handsAboveFace = wristY < shoulderY - 0.08; // nới nhẹ cho thực tế
  const elbowsBent = elbowY > wristY;
  const elbowsOpen = Math.abs(leftElbow.x - rightElbow.x) > 0.5;

  const armsStraightUp =
    leftWrist.y < leftElbow.y &&
    rightWrist.y < rightElbow.y;

  // ==============================
  // CHECK NGƯỢC
  // ==============================

  if (!handsAboveFace) {
    resetHigh();
    return "Đưa tay lên trước trán theo hướng dẫn";
  }

  if (wristDistance > 0.45) {
  return "Hai bàn tay cần đưa lại gần nhau";
   resetHigh();
}

  if (!elbowsBent) {
    resetHigh();
    return "Hạ khuỷu tay xuống, tạo hình tam giác";
  }

  if (!elbowsOpen) {
    return "Mở khuỷu tay sang hai bên";
  }

  // ==============================
  // STAGE 1 - PREPARE
  // ==============================

  if (highStage === "PREPARE") {

    highStage = "SET_HAND";
    return "Tư thế tay chuẩn, giữ ổn định";
  }

  // ==============================
  // STAGE 2 - SET_HAND
  // ==============================

  if (highStage === "SET_HAND") {

    if (!handsAboveFace || !elbowsBent) {
      resetHigh();
      return "Tư thế chưa đúng, làm lại từ đầu";
    }

    prevWristYHigh = wristY;
    highStage = "PUSH";

    return "Thực hiện đẩy bóng lên";
  }

  // ==============================
  // STAGE 3 - PUSH
  // ==============================
// ==============================
// STAGE 3 - PUSH
// ==============================

if (highStage === "PUSH") {

  if (prevWristYHigh === null) {
    prevWristYHigh = wristY;
    return null;
  }

  const moveUp = prevWristYHigh - wristY; // chuyển động lên

  // 🔥 THÊM: kiểm tra lệch ngang theo trục Y (vai-khuỷu-cổ tay)
  const leftStraightLine =
    Math.abs(leftShoulder.x - leftElbow.x) < 0.2 &&
    Math.abs(leftElbow.x - leftWrist.x) < 0.2;

  const rightStraightLine =
    Math.abs(rightShoulder.x - rightElbow.x) < 0.2 &&
    Math.abs(rightElbow.x - rightWrist.x) < 0.2;

  const isVerticalArm = leftStraightLine && rightStraightLine;

  // 👉 CHỈ tính khi đẩy đủ mạnh (tránh nhúc nhích)
  if (moveUp > 0.1) {

    totalHigh++; // luôn tính 1 lần thực hiện

    // ==========================
    // ❌ SAI HƯỚNG (lệch ngang)
    // ==========================
    if (!isVerticalArm) {
      resetHigh();
      return "Động tác sai, Đẩy bóng bằng 2 tay thẳng lên trên";
    }
      

    // ==========================
    // ❌ CHƯA DUỖI TAY
    // ==========================
    if (!armsStraightUp) {
      resetHigh();
      return " Động tác sai, Chưa duỗi thẳng tay khi đẩy bóng";
    }

    // ==========================
    // ✅ ĐÚNG KỸ THUẬT
    // ==========================
    correctHigh++;
    resetHigh();
    return "Rất tốt! Chuyền bóng chuẩn, thực hiện thêm 1 lần nữa nhé!";
  }

  // cập nhật lại vị trí để so frame tiếp theo
  prevWristYHigh = wristY;
}

  return null;
}