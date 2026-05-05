import { useEffect } from "react";
import { Hands, HAND_CONNECTIONS } from "@mediapipe/hands";
import { Pose, POSE_CONNECTIONS } from "@mediapipe/pose";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { analyzePose, resetAnalyzer } from "../ai/poseAnalyzer";
import { analyzeBump } from "../ai/poseAnalyzer"; // ✅ thêm
import { getBumpStats, resetDiem, getBumpStage } from "../ai/poseAnalyzer"; // ✅ thêm
import { speak, stopSpeech } from "../ai/speech";
// Cao Tay
import { resetHighDiem, getHighStats, getHighStage, analyzeHigh } from "../ai/PoseCaoTay";

export const useMediapipe = (
  isWebcamOn,
  webcamRef,
  canvasRef, 
  exercise,
  resetTrigger
) => {

  const logicMap = {
  LOW: {
    analyze: analyzeBump,
    getStats: getBumpStats,
    getStage: getBumpStage,
    reset: resetDiem
  },
  HIGH: {
    analyze: analyzeHigh,
    getStats: getHighStats,
    getStage: getHighStage,
    reset: resetHighDiem
  }
};

  useEffect(() => {
    if (logicMap[exercise]) {
       logicMap[exercise].reset();
  }
}, [exercise, resetTrigger]);

  useEffect(() => {
    if (!isWebcamOn) return;
    
    let animationFrameId;
    let startTime = null;
    let hasSpoken = false;
    let isReady = false;
    let lastMessage = ""; // ✅ chống spam speak
    let prevStats = {
  total: 0,
  correct: 0
};
    

    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    const hands = new Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    let latestPose = null;
    let latestHands = null;

    pose.onResults((results) => {
      latestPose = results;
    });

    hands.onResults((results) => {
      latestHands = results;
    });

    const drawResults = (poseResults, handResults) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const video = webcamRef.current?.video;
      if (!video) return;

      const width = video.videoWidth;
      const height = video.videoHeight;

      canvas.width = width;
      canvas.height = height;

      ctx.save();
      ctx.clearRect(0, 0, width, height);

      ctx.scale(-1, 1);
      ctx.translate(-width, 0);

      if (poseResults?.poseLandmarks) {
        drawConnectors(ctx, poseResults.poseLandmarks, POSE_CONNECTIONS);
        drawLandmarks(ctx, poseResults.poseLandmarks);
      }

      if (handResults?.multiHandLandmarks) {
        handResults.multiHandLandmarks.forEach((landmarks) => {
          drawConnectors(ctx, landmarks, HAND_CONNECTIONS);
          drawLandmarks(ctx, landmarks);
        });
      }

      ctx.restore();
    };

    const detect = async () => {
      const webcam = webcamRef.current;

      if (
        webcam &&
        webcam.video &&
        webcam.video.readyState === 4
      ) {
        const video = webcam.video;

        await pose.send({ image: video });
        await hands.send({ image: video });

        if (latestPose?.poseLandmarks) {

          // =========================
          // CHÀO BAN ĐẦU
          // =========================
          if (!hasSpoken) {
            speak("Xin chào! Hãy chuẩn bị tư thế.");
            hasSpoken = true;
            startTime = Date.now();
          }

          // =========================
          // DELAY 3s
          // =========================
          if (!isReady && startTime) {
            if (Date.now() - startTime > 3000) {
              isReady = true;
            }
          }

          // =========================
          // BẮT ĐẦU PHÂN TÍCH
          // =========================
          if (isReady) {

            const poseFeedback = analyzePose(latestPose.poseLandmarks);

            // 👉 chỉ nói khi khác message trước & không phải OK_POSE
            if (
              poseFeedback &&
              poseFeedback !== "OK_POSE" &&
              poseFeedback !== lastMessage
            ) {
              speak(poseFeedback);
              lastMessage = poseFeedback;
            }

            // 👉 CHỈ khi pose OK mới phân tích tay
            if (poseFeedback === "OK_POSE") {
              const config = logicMap[exercise];
 // 👉 THÊM 3 DÒNG Ở ĐÂY
  console.log("exercise:", exercise);
  console.log("config:", config);
  console.log("stage:", config?.getStage?.());
              if (!exercise) {
  drawResults(latestPose, latestHands);
  return;
}




let actionResult = null;

if (config) {

  actionResult = config.analyze(latestPose.poseLandmarks);

  // 🔥 STAGE
  const stage = config.getStage();
  if (window.updateStage) {
    window.updateStage(stage);
  }

  // 🔥 STATS
  const stats = config.getStats();
  if (
    stats.total !== prevStats.total ||
    stats.correct !== prevStats.correct
  ) {
    if (window.updateStats) {
      window.updateStats(stats);
    }

    prevStats = stats;
  }

}

              if (actionResult && actionResult !== lastMessage) {
                speak(actionResult);
                lastMessage = actionResult;
              }

            }
          }
        }

        drawResults(latestPose, latestHands);
      }

      animationFrameId = requestAnimationFrame(detect);
    };

    detect();

    return () => {
      cancelAnimationFrame(animationFrameId);
      pose.close();
      hands.close();
      stopSpeech();
      resetAnalyzer();
   
    };
  }, [isWebcamOn, exercise]);
};