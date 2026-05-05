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

  if (shoulderWidth < 0.15) {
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

export function getBumpStats() {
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
// ANALYZE BUMP (OPTIMIZED)
// ==============================

export function analyzeBump(poseLandmarks) {

  const leftShoulder = poseLandmarks[11];
  const rightShoulder = poseLandmarks[12];
  const leftElbow = poseLandmarks[13];
  const rightElbow = poseLandmarks[14];
  const leftWrist = poseLandmarks[15];
  const rightWrist = poseLandmarks[16];

  if (!leftWrist || !rightWrist || !leftElbow || !rightElbow || !leftShoulder || !rightShoulder) {
    resetBump();
    return "Không nhận diện tay";
  }

  // ==============================
  // KHOẢNG CÁCH CỔ TAY (CHẶT HƠN)
  // ==============================

  let wristDistance = Math.abs(leftWrist.x - rightWrist.x);
  if (wristDistance < 0.02) wristDistance = 0;

  // ==============================
  // TAY ĐƯA RA TRƯỚC (ỔN ĐỊNH HƠN)
  // ==============================

  const leftArmForward =
    leftShoulder.y < leftElbow.y &&
    leftElbow.y < leftWrist.y;

  const rightArmForward =
    rightShoulder.y < rightElbow.y &&
    rightElbow.y < rightWrist.y;

  const handsInFront = leftArmForward && rightArmForward;

  // ==============================
  // TÍNH GÓC KHUỶU (KHÔNG TẠO HÀM)
  // ==============================

  const calcAngle = (a, b, c) => {
    const abx = a.x - b.x;
    const aby = a.y - b.y;
    const cbx = c.x - b.x;
    const cby = c.y - b.y;

    const dot = abx * cbx + aby * cby;
    const magAB = Math.sqrt(abx * abx + aby * aby);
    const magCB = Math.sqrt(cbx * cbx + cby * cby);

    if (magAB === 0 || magCB === 0) return 0;

    let angle = Math.acos(dot / (magAB * magCB));
    return angle * (180 / Math.PI);
  };

  const leftAngle = calcAngle(leftShoulder, leftElbow, leftWrist);
  const rightAngle = calcAngle(rightShoulder, rightElbow, rightWrist);

  const armStraight =
    leftAngle > 155 && rightAngle > 155; // chuẩn hơn nhiều

  // ==============================
  // VỊ TRÍ TAY
  // ==============================

  const currentWristY = (leftWrist.y + rightWrist.y) / 2;
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;

  // ==============================
  // STAGE 1: PREPARE
  // ==============================

  if (bumpStage === "PREPARE") {

    if (!handsInFront) {
      return "Hạ tay ra trước (vai → khuỷu → cổ tay thấp dần)";
    }

    bumpStage = "WRIST_CLOSE";
    return "Đã vào tư thế chuẩn bị";
  }

  // ==============================
  // STAGE 2: WRIST_CLOSE
  // ==============================

  if (bumpStage === "WRIST_CLOSE") {

    if (!handsInFront) {
      resetBump();
      return "Tay chưa đúng tư thế, làm lại";
    }

    if (wristDistance > 0.1) { // chặt hơn 0.12
      return "Hãy khép hai cổ tay lại gần nhau";
    }

    bumpStage = "STRAIGHT_ARM";
    return "Cổ tay đã khép đúng";
  }

  // ==============================
  // STAGE 3: STRAIGHT_ARM
  // ==============================

  if (bumpStage === "STRAIGHT_ARM") {

    if (!armStraight) {
      return "Giữ tay thẳng và khóa khuỷu tay";
    }

    bumpStage = "HIT";
    prevWristY = currentWristY;

    return "Tay đã thẳng, thực hiện đệm bóng";
  }

  // ==============================
  // STAGE 4: HIT
  // ==============================

  if (bumpStage === "HIT") {

    if (prevWristY === null) {
      prevWristY = currentWristY;
      return null;
    }

    const movementUp = prevWristY - currentWristY;

    // lọc nhiễu nhỏ
    if (movementUp > 0.05) { // giảm từ 0.07 cho nhạy hơn

  totalAttempts++;

  // kiểm tra từng tay có cùng đi lên không
  const leftMove = prevWristY - leftWrist.y;
  const rightMove = prevWristY - rightWrist.y;

  const bothHandsMoveUp = leftMove > 0.03 && rightMove > 0.03;

  if (
    wristDistance <= 0.1 &&
    bothHandsMoveUp
  ) {
    correctAttempts++;
    resetBump();
    return `Rất tốt! Đệm bóng chuẩn, Tiếp tục nào!`;
  } else {
    resetBump();
    return `Chưa đúng kỹ thuật, Làm lại nhé`;
  }
}

    prevWristY = currentWristY;
  }

  return null;
}

export function getBumpStage() {
  return bumpStage;
}