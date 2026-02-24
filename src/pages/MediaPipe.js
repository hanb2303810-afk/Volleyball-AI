import { useEffect } from "react";
import { Hands, HAND_CONNECTIONS } from "@mediapipe/hands";
import { Pose, POSE_CONNECTIONS } from "@mediapipe/pose";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { analyzePose } from "../ai/poseAnalyzer";
import { speak } from "../ai/speech";

export const useMediapipe = (
  isWebcamOn,
  webcamRef,
  canvasRef
) => {
  useEffect(() => {
    if (!isWebcamOn) return;

    let animationFrameId;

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
  const feedback = analyzePose(latestPose.poseLandmarks);
  speak(feedback);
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
    };
  }, [isWebcamOn]);
};