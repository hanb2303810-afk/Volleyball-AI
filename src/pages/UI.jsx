import Navbar from "../components/Navbar";
import { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { useMediapipe } from "./MediaPipe";

// ảnh tổng quan
import thaptayOverview from "../assets/Picture/thaptay.jpg";
import caotayOverview from "../assets/Picture/caotay.jpg";

// ảnh theo stage
import prepare from "../assets/Picture/prepare.jpg";
import prepareImg from "../assets/Picture/caotay1.jpg";
import wristImg from "../assets/Picture/caotay2.jpg";
import straightImg from "../assets/Picture/thaptay1.jpg";
import hitImg from "../assets/Picture/thaptay2.jpg";

function UI({ exercise }) {
  const [isWebcamOn, setIsWebcamOn] = useState(false);
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
 
const [stage, setStage] = useState("STAGE_1"); // STAGE_1, PREPARE, HIT
const getCurrentImage = () => {

  // 🟢 chưa bật webcam → ảnh tổng quan
  if (!isWebcamOn) {
    return exercise === "LOW"
      ? thaptayOverview
      : caotayOverview;
  }

  // 🔴 LOW (đệm bóng)
  if (exercise === "LOW") {
    switch (stage) {
      case "STAGE_1":
        return prepare;

      case "PREPARE":
        return straightImg;

      case "HIT":
        return hitImg;

      default:
        return prepare;
    }
  }

  // 🔴 HIGH (cao tay)
  if (exercise === "HIGH") {
    switch (stage) {
      case "STAGE_1":
        return prepareImg;     // tay trước trán

      case "STAGE_2":
        return prepareImg;       // tạo hình tay

      case "PUSH":
        return wristImg;     // tay đã tạo hình, chuẩn bị đẩy bóng

      default:
        return prepare;
    }
  }

  return null;
};

const getStageStyle = () => {
  switch (stage) {
    case "STAGE_1":
    case "PREPARE":
      return {
        border: "3px solid #00ffcc",
        boxShadow: "0 0 15px #00ffcc"
      };

    case "SET_HAND":
      return {
        border: "3px solid #ffd700",
        boxShadow: "0 0 15px #ffd700"
      };

    case "HIT":
    case "PUSH":
      return {
        border: "3px solid #ff4d4d",
        boxShadow: "0 0 15px #ff4d4d"
      };

    default:
      return {
        border: "3px solid #444"
      };
  }
};

useEffect(() => {
  window.updateStage = (newStage) => {
    setStage(newStage);
  };
}, []);
  useEffect(() => {
  window.updateStats = (newStats) => {
    setStats(newStats);
  };
}, []);
useEffect(() => {
  let interval = null;

  if (isWebcamOn) {
    interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);
  }

  return () => {
    clearInterval(interval);
  };
}, [isWebcamOn]);

  useMediapipe(isWebcamOn, webcamRef, canvasRef, exercise);
  const [stats, setStats] = useState({
  total: 0,
  correct: 0,
  accuracy: 0
});
const [time, setTime] = useState(0); // tính bằng giây
const formatTime = (t) => {
  const minutes = Math.floor(t / 60);
  const seconds = t % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

  return (
    <div style={{ display: "flex", height: "100vh", backgroundColor: "#1a1a1a", overflow: "hidden" }}>
      
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
       

        <div style={styles.contentContainer}>

          {/* Webcam Section */}
          <div style={styles.webcamSection}>
            <div style={styles.sectionTitle}>📹 WEBCAM NHẬN DIỆN</div>

            <div style={styles.webcamContent}>

              <div style={{ position: "relative", width: "100%", height: "100%" }}>

                {isWebcamOn ? (
                  <>
                    <Webcam
                      ref={webcamRef}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      mirrored={true}
                    />

                    <canvas
                      ref={canvasRef}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none"
                      }}
                    />

                    {/* NÚT TẮT */}
                    <button
                      onClick={() =>{ setIsWebcamOn(false);
                         setTime(0); // 🔥 reset thời gian
                      }}
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        padding: "6px 16px",
                        fontSize: "13px",
                        borderRadius: "20px",
                        border: "2px solid #ff4d4d",
                        color: "#fff",
                        background: "#0f172a",
                        boxShadow: "0 0 8px #ff4d4d",
                        cursor: "pointer",
                        zIndex: 10
                      }}
                    >
                      TẮT
                    </button>
                  </>
                ) : (
                  <>
                    <div style={{ opacity: 0.2, fontSize: "80px", fontWeight: "bold" }} />

                    {/* NÚT BẬT */}
                    <button
                      onClick={() => setIsWebcamOn(true)}
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        padding: "18px 40px",
                        fontSize: "22px",
                        fontWeight: "bold",
                        letterSpacing: "2px",
                        borderRadius: "40px",
                        border: "2px solid #00ffe1",
                        color: "#eafffb",
                        background: "linear-gradient(90deg,#000000,#0f172a,#000000)",
                        boxShadow: "0 0 8px #00ffe1, 0 0 18px #00ffe1, 0 0 35px rgba(0,255,225,0.6)",
                        cursor: "pointer",
                        transition: "all 0.3s ease"
                      }}
                    >
                      BẬT WEBCAM
                    </button>
                  </>
                )}

              </div>

            </div>
          </div>

          {/* Right Panel */}
          <div style={styles.rightPanel}>

            {/* Phân tích */}
            <div style={styles.topSection}>
              <div style={styles.sectionTitle}>📊 PHÂN TÍCH</div>

              <div style={styles.sectionContent}>
                <div style={styles.analysisContainer}>

                  <div style={styles.analysisText}>
                    Trạng thái hiện tại: <strong>Đang theo dõi...</strong>
                  </div>

                  <div style={styles.statsGrid}>
                    <div style={styles.statBox}>
                      <div style={styles.statLabel}>Số lần Thực hiện</div>
                      <div style={styles.statValue}>{stats.total}</div>
                    </div>

                    <div style={styles.statBox}>
                      <div style={styles.statLabel}>Số lần chính xác</div>
                      <div style={styles.statValue}>{stats.correct}</div>
                    </div>

                    <div style={styles.statBox}>
                      <div style={styles.statLabel}>Độ chính xác</div>
                      <div style={styles.statValue}>{stats.accuracy}%</div>
                    </div>

                    <div style={styles.statBox}>
                      <div style={styles.statLabel}>Thời gian</div>
                      <div style={styles.statValue}>{formatTime(time)}</div>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Hướng dẫn */}
            <div style={styles.bottomSection}>
              <div style={styles.sectionTitle}>⚙️ HƯỚNG DẪN</div>
             <div style={styles.sectionContent}>
  <div style={styles.imageContainer}>
    <img
  src={getCurrentImage()}
  style={{
    width: "100%",
    height: "100%",
    objectFit: "contain",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    ...getStageStyle()   // 🔥 thêm dòng này
  }}
  
/>
  </div>
</div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

const styles = {

  imageContainer: {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "cover" // 🔥 chặn tràn
},

image: {
  maxWidth: "100%",
  maxHeight: "100%",
  objectFit: "contain"
},

contentContainer:{
display:"flex",
gap:"8px",
flex:1,
width:"100%",
padding:"120px 0px 0px 0px",
backgroundColor:"#1a1a1a",
overflow:"hidden",
borderTop:"3px solid #00ffcc"
},

webcamSection:{
flex:"0 0 60%",
display:"flex",
flexDirection:"column",
border:"3px solid #00ffcc",
borderRadius:"12px",
boxShadow:"0 0 25px rgba(0,255,204,0.6)",
background:"linear-gradient(145deg,#1a1a1a,#111)",
overflow:"hidden"
},

rightPanel:{
flex:"0 0 40%",
display:"flex",
flexDirection:"column",
gap:"8px",
height: "100%"
},

topSection:{
flex:"0 0 30%",
display:"flex",
flexDirection:"column",
backgroundColor:"#1a1a1a",
border:"2px solid #2c2c2c",
borderRadius:"12px",
boxShadow:"0 0 15px rgba(0,255,204,0.15)"
},

bottomSection: {
  flex: 2,
  display: "flex",
  flexDirection: "column",
  height: 0 // 🔥 QUAN TRỌNG
},

sectionTitle:{
textAlign:"center",
padding:"10px",
fontWeight:"700",
color:"#fff",
backgroundColor:"#111",
borderBottom:"2px solid #00ffcc"
},

sectionContent: {
  flex: 1,
  padding: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",   // 🔥 chống tràn
  minHeight: 0          // 🔥 QUAN TRỌNG
},

webcamContent:{
flex:1,
padding:"12px",
display:"flex",
alignItems:"center",
justifyContent:"center"
},

analysisContainer:{
width:"100%",
display:"flex",
flexDirection:"column",
gap:"16px"
},

analysisText:{
fontSize:"14px",
color:"#00ffcc",
textAlign:"center"
},

statsGrid:{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:"12px"
},

statBox:{
backgroundColor:"#111",
border:"2px solid #00ffcc",
borderRadius:"10px",
padding:"12px",
textAlign:"center",
boxShadow:"0 0 10px rgba(0,255,204,0.3)"
},

statLabel:{
fontSize:"12px",
color:"#aaa",
marginBottom:"6px"
},

statValue:{
fontSize:"22px",
fontWeight:"bold",
color:"#00ffcc"
}

};

export default UI;