import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Exercise1 from "./pages/Exercise1";
import Exercise2 from "./pages/Exercise2";

function App() {
  return (
    <>
      <Navbar />

      <div style={{ ...mainStyle, paddingTop: "10px" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/exercise1" element={<Exercise1 />} />
          <Route path="/exercise2" element={<Exercise2 />} />
        </Routes>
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