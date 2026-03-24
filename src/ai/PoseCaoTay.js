// ==============================
// CAO TAY STATE
// ==============================

let highStage = "PREPARE";
let prevWristYHigh = null;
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

  const wristDistance = Math.abs(leftWrist.x - rightWrist.x);

  // ==============================
  // ĐIỀU KIỆN CHUNG (CHECK NGƯỢC)
  // ==============================

  const handsAboveFace = wristY < shoulderY - 0.1;
  const elbowsBent = elbowY > wristY;
  const elbowsOpen = Math.abs(leftElbow.x - rightElbow.x) > 0.15;
  const armsStraightUp =
    leftWrist.y < leftElbow.y &&
    rightWrist.y < rightElbow.y;

  // ❗ CHECK NGƯỢC (quan trọng)
  if (!handsAboveFace) {
    resetHigh();
    return "Đưa tay lên trước trán";
  }

  if (!elbowsBent) {
    resetHigh();
    return "Hạ khuỷu tay xuống, tạo hình tam giác";
  }

  if (!elbowsOpen) {
    return "Mở khuỷu tay sang hai bên";
  }

  // ==============================
  // STAGE 1 - CHUẨN BỊ
  // ==============================

  if (highStage === "PREPARE") {

    highStage = "SET_HAND";

    return "Tư thế tay chuẩn, giữ ổn định";
  }

  // ==============================
  // STAGE 2 - GIỮ TƯ THẾ
  // ==============================

  if (highStage === "SET_HAND") {

    if (!handsAboveFace || !elbowsBent) {
      resetHigh();
      return "Tư thế chưa đúng, làm lại từ đầu";
    }

    highStage = "PUSH";
    prevWristYHigh = wristY;

    return "Chuẩn bị đẩy bóng lên";
  }

  // ==============================
  // STAGE 3 - ĐẨY BÓNG
  // ==============================

  if (highStage === "PUSH") {

    if (prevWristYHigh === null) {
      prevWristYHigh = wristY;
      return null;
    }

    const moveUp = prevWristYHigh - wristY;

    // 👉 Tay đi lên
    if (moveUp > 0.04) {

      totalHigh++;

      if (armsStraightUp && elbowsOpen) {
        correctHigh++;
        resetHigh();

        return "Rất tốt! Chuyền bóng chuẩn!";
      } else {
        resetHigh();
        return "Chưa đúng kỹ thuật, hãy duỗi thẳng tay khi đẩy bóng";
      }
    }

    prevWristYHigh = wristY;
  }

  return null;
}