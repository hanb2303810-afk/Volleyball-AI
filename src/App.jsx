import Navbar from "./components/Navbar";
import UI from "./pages/UI";
import { useState } from "react";

function App() {
  // 🔥 THÊM DÒNG NÀY
  const [exercise, setExercise] = useState("LOW");

  return (
    <>
      {/* 🔥 TRUYỀN setExercise */}
      <Navbar setExercise={setExercise} isWebcamOn={false} />

      <div style={mainStyle}>
        {/* 🔥 TRUYỀN exercise xuống UI */}
        <UI exercise={exercise} />
      </div>
    </>
  );
}

const mainStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0942c7, #afc2f8, #0d80b6)",
  backgroundSize: "cover",
  backgroundPosition: "center",
};

export default App;