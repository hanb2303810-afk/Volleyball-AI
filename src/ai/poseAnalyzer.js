let currentStage = "STAGE_1";
let stableFrameCount = 0;
let firstTime = false;
const REQUIRED_STABLE_FRAMES = 15;

export function resetAnalyzer() {
  currentStage = "STAGE_1";
  stableFrameCount = 0;
  firstTime = false; // ✅ fix reset luôn
}

// ==============================
// POSE
// ==============================

export function analyzePose(poseLandmarks) {

  if (!poseLandmarks) {
    resetAnalyzer();
    return "Không nhận diện được cơ thể";
  }

  const leftShoulder = poseLandmarks[11];
  const rightShoulder = poseLandmarks[12];
  const leftElbow = poseLandmarks[13];
  const rightElbow = poseLandmarks[14];
  const leftWrist = poseLandmarks[15];
  const rightWrist = poseLandmarks[16];

  if (
    !leftShoulder ||
    !rightShoulder ||
    leftShoulder.visibility < 0.5 ||
    rightShoulder.visibility < 0.5
  ) {
    resetAnalyzer();
    return "Không nhận diện rõ hai vai";
  }

  if (
    !leftElbow ||
    !rightElbow ||
    !leftWrist ||
    !rightWrist ||
    leftElbow.visibility < 0.5 ||
    rightElbow.visibility < 0.5 ||
    leftWrist.visibility < 0.5 ||
    rightWrist.visibility < 0.5
  ) {
    resetAnalyzer();
    return "Hãy vào đầy đủ khung hình";
  }

  const shoulderLevelDiff = Math.abs(leftShoulder.y - rightShoulder.y);

  if (shoulderLevelDiff > 0.15) {
    stableFrameCount = 0;
    return "Hãy giữ cho hai vai ngang nhau";
  }

  // ==============================
  // STAGE 1
  // ==============================

  if (currentStage === "STAGE_1") {

    stableFrameCount++;

    if (stableFrameCount < REQUIRED_STABLE_FRAMES) {
      return "Giữ nguyên tư thế...";
    }

    currentStage = "STAGE_2";
    stableFrameCount = 0;

    return "Rất tốt, khung người đã ổn định";
  }

  // ==============================
  // STAGE 2
  // ==============================

  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);

  if (shoulderWidth > 0.55) {
    return "Hãy đứng xa camera hơn một chút";
  }

  if (shoulderWidth < 0.25) {
    return "Hãy đứng gần camera hơn một chút";
  }

  if (!firstTime) {
    firstTime = true;
    return "Khoảng cách rất tốt";
  }

  // 🔥 KEY: cho phép sang bước tay
  return "OK_POSE";
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// ==============================
// BUMP STATE
// ==============================

let bumpStage = "PREPARE";
let prevWristY = null;
let totalAttempts = 0;
let correctAttempts = 0;

function resetBump() {
  bumpStage = "PREPARE";
  prevWristY = null;
}
export function resetDiem() {
  totalAttempts = 0;
  correctAttempts = 0;
}
export function getBumpStats() { ///////////////////////////// blabla
  return {
    total: totalAttempts,
    correct: correctAttempts,
    accuracy:
      totalAttempts === 0
        ? 0
        : Math.round((correctAttempts / totalAttempts) * 100)
  };
}

// ==============================
// ANALYZE BUMP
// ==============================

export function analyzeBump(poseLandmarks) {

  const leftShoulder = poseLandmarks[11];
  const rightShoulder = poseLandmarks[12];
  const leftElbow = poseLandmarks[13];
  const rightElbow = poseLandmarks[14];
  const leftWrist = poseLandmarks[15];
  const rightWrist = poseLandmarks[16];

  if (!leftWrist || !rightWrist || !leftElbow || !rightElbow) {
    resetBump();
    return "Không nhận diện tay";
  }

  // ==============================
  // FIX CHỒNG CỔ TAY
  // ==============================

  let wristDistance = Math.abs(leftWrist.x - rightWrist.x);
  if (wristDistance < 0.02) wristDistance = 0;

  // ==============================
  // TAY ĐƯA RA TRƯỚC (CẢI TIẾN NHẸ)
  // ==============================

  const leftArmForward =
    leftShoulder.y < leftElbow.y &&
    leftElbow.y < leftWrist.y;

  const rightArmForward =
    rightShoulder.y < rightElbow.y &&
    rightElbow.y < rightWrist.y;

  const handsInFront = leftArmForward && rightArmForward;

  // ==============================
  // DUỖI THẲNG TAY (FIX CHUẨN HƠN)
  // ==============================

  const armStraight =
    Math.abs(leftElbow.x - leftWrist.x) < 0.1 &&
    Math.abs(rightElbow.x - rightWrist.x) < 0.1;

  const currentWristY = (leftWrist.y + rightWrist.y) / 2;
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;

  // ==============================
  // STAGE 1
  // ==============================

  if (bumpStage === "PREPARE") {

    if (!handsInFront) {
      return "Hạ tay ra trước (vai → khuỷu → cổ tay thấp dần)";
    }

    bumpStage = "WRIST_CLOSE";
    return "Đã vào tư thế chuẩn bị";
  }

  // ==============================
  // STAGE 2
  // ==============================

  if (bumpStage === "WRIST_CLOSE") {

    if (!handsInFront) {
      resetBump();
      return "Tay chưa đúng tư thế, làm lại";
    }

    if (wristDistance > 0.12) {
      return "Hãy khép hai cổ tay lại gần nhau";
    }

    bumpStage = "STRAIGHT_ARM";
    return "Cổ tay đã khép đúng";
  }

  // ==============================
  // STAGE 3
  // ==============================

  if (bumpStage === "STRAIGHT_ARM") {

    if (!armStraight) {
      return "Giữ tay thẳng và cố định";
    }

    bumpStage = "HIT";
    prevWristY = currentWristY;

    return "Tay đã thẳng, chuẩn bị đệm bóng";
  }

  // ==============================
  // STAGE 4
  // ==============================

  if (bumpStage === "HIT") {

    if (prevWristY === null) {
      prevWristY = currentWristY;
      return null;
    }

    const movementUp = prevWristY - currentWristY;

    if (movementUp > 0.05 && currentWristY < shoulderY) {

      totalAttempts++;

      if (armStraight && wristDistance <= 0.12 && handsInFront) {
        correctAttempts++;
        resetBump();

        return `Rất tốt! Đệm bóng chuẩn, Tiếp tục nào!`;
      } else {
        resetBump();
        return `Chưa đúng kỹ thuật , Làm lại nhé`;
      }
    }

    prevWristY = currentWristY;
  }

  return null;
  
}
export function getBumpStage() { ////////////////////////////////////////////////
  return bumpStage;
}