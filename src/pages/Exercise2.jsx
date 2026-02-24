import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Hands, HAND_CONNECTIONS } from "@mediapipe/hands";
import { Pose, POSE_CONNECTIONS } from "@mediapipe/pose";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { useNavigate } from "react-router-dom";


function Exercise1() {
  const navigate = useNavigate();

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  const [isWebcamOn, setIsWebcamOn] = useState(false);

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

  const drawResults = (poseResults, handResults) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const video = webcamRef.current.video;
    const width = video.videoWidth;
    const height = video.videoHeight;

    canvas.width = width;
    canvas.height = height;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    // mirror
    ctx.scale(-1, 1);
    ctx.translate(-width, 0);

    // ===== VẼ POSE =====
    if (poseResults?.poseLandmarks) {
      drawConnectors(ctx, poseResults.poseLandmarks, POSE_CONNECTIONS, {
        color: "#00FF00",
        lineWidth: 4,
      });

      drawLandmarks(ctx, poseResults.poseLandmarks, {
        color: "#FF0000",
        lineWidth: 2,
      });
    }

    // ===== VẼ HANDS (chi tiết hơn) =====
    if (handResults?.multiHandLandmarks) {
      handResults.multiHandLandmarks.forEach((landmarks) => {
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
          color: "#00FFFF",
          lineWidth: 4,
        });

        drawLandmarks(ctx, landmarks, {
          color: "#FF00FF",
          lineWidth: 2,
        });
      });
    }

    ctx.restore();
  };

  let latestPose = null;
  let latestHands = null;

  pose.onResults((results) => {
    latestPose = results;
  });

  hands.onResults((results) => {
    latestHands = results;
  });

  const detect = async () => {
    if (
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4
    ) {
      const video = webcamRef.current.video;

      await pose.send({ image: video });
      await hands.send({ image: video });

      drawResults(latestPose, latestHands);
    }

    animationFrameId = requestAnimationFrame(detect);
  };

  detect();

  return () => cancelAnimationFrame(animationFrameId);
}, [isWebcamOn]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-6 pt-[120px] pb-16 text-white">
      
      {/* Title */}
      <div className="text-center max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-wide drop-shadow-lg">
          🟦 Bài tập 1 – Chuyền bóng thấp tay
        </h1>

        <h2 className="mt-6 text-lg md:text-xl text-slate-200 leading-relaxed">
          Hãy đọc hướng dẫn và bật webcam để bắt đầu AI nhận diện.
        </h2>
      </div>

      {/* Nếu chưa bật webcam thì hiện 2 khung trái phải */}
      {!isWebcamOn && (
        <div className="mt-16 w-full max-w-6xl grid grid-cols-2 gap-10 place-items-stretch">

          {/* LEFT CARD - Thông tin */}
          <div className="w-full p-[10px] rounded-[22px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 shadow-xl hover:shadow-blue-500/40 transition duration-300 hover:scale-[1.02]">
            <div className="bg-slate-900/60 backdrop-blur-md rounded-[22px] p-7 border border-white/10 h-full flex flex-col">
              <h2 className="text-[26px] font-bold mb-4">
                📌 Hướng dẫn & Thông tin
              </h2>

              <p className="text-[18px] text-slate-200 leading-relaxed">
                👉 Đây là nơi bạn sẽ thêm nội dung sau này.
                <br />
                Ví dụ:
                <br />- Tư thế đúng
                <br />- Lỗi thường gặp
                <br />- Điểm số AI
                <br />- Thời gian giữ động tác
              </p>

              <div className="mt-6 text-slate-300 text-sm">
                💡 Mẹo: Đứng cách webcam khoảng 1.5m để AI nhận diện rõ hơn.
              </div>
            </div>
          </div>

          {/* RIGHT CARD - Nút mở webcam */}
          <div className="w-full p-[10px] rounded-[22px] bg-gradient-to-r from-green-500 via-emerald-400 to-lime-500 shadow-xl hover:shadow-green-500/40 transition duration-300 hover:scale-[1.02]">
            <div className="bg-slate-900/60 backdrop-blur-md rounded-[22px] p-7 border border-white/10 h-full flex flex-col justify-between">

              <h2 className="text-[26px] font-bold mb-6">
                🎥 Luyện tập với AI
              </h2>

              <button
                onClick={() => setIsWebcamOn(true)}
                style={{
                  background: "linear-gradient(90deg, #000000, #0f172a, #000000)",
                  color: "#00ff88",
                  border: "2px solid #00ff88",
                  boxShadow: "0px 0px 18px rgba(0,255,136,0.35)",
                }}
                className="w-full h-[60px] rounded-full 
                font-extrabold text-xl tracking-widest uppercase
                hover:scale-[1.03]
                active:scale-[0.96]
                transition duration-300"
              >
                MỞ WEBCAM
              </button>

              <button
                onClick={() => navigate("/")}
                className="mt-5 w-full h-[55px] rounded-full 
                bg-white/10 text-white font-bold text-lg tracking-wide uppercase
                border border-white/20 hover:bg-white/20 transition"
              >
                QUAY LẠI
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Nếu bật webcam thì hiện camera */}
      {isWebcamOn && (
        <div className="mt-16 relative w-[640px] h-[480px] border-4 border-[#00ffcc] rounded-2xl overflow-hidden shadow-[0_0_25px_rgba(0,255,204,0.45)]">
          
          <Webcam
            ref={webcamRef}
            audio={false}
            mirrored={true}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />

          <canvas
            ref={canvasRef}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              zIndex: 10,
            }}
          />

          <button
            onClick={() => setIsWebcamOn(false)}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 
            px-8 py-3 rounded-full bg-red-600 font-bold 
            hover:bg-red-700 transition"
          >
            TẮT WEBCAM
          </button>
        </div>
      )}
    </div>
  );
}

export default Exercise1;