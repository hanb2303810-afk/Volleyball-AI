import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-6 pt-[120px] pb-16 text-white">
      
      {/* Title */}
      <div className="text-center max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-wide drop-shadow-lg">
          🏋️ Chọn bài tập luyện tập
        </h1>

        <h2 className="mt-6 pt-[30px] text-lg md:text-xl text-slate-200 leading-relaxed">
          Hệ thống hỗ trợ luyện tập bóng chuyền bằng AI và Webcam.
          Hãy chọn bài tập để bắt đầu theo dõi tư thế và nhận phản hồi ngay lập tức.
        </h2>
      </div>

     {/* Cards */}
<div className="mt-16 w-full max-w-6xl grid grid-cols-2 gap-10 place-items-center">

  {/* Exercise 1 */}
  <div className="w-full max-w-[700px] pt-[80px] p-[10px] rounded-[22px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 shadow-xl hover:shadow-blue-500/40 transition duration-300 hover:scale-[1.02]">
    <div className="bg-slate-900/60 pb-[30px] backdrop-blur-md rounded-[22px] p-[10px] border border-white/10 h-full flex flex-col">
      <h2 className="text-[27px] font-bold mb-3">
        🟦 Bài tập 1 – Chuyền bóng thấp tay
      </h2>

      <p className="text-[20px] text-slate-200 mb-6 leading-relaxed flex-grow">
        Phòng thủ vững chãi – Chuyên dùng để đỡ phát bóng và cứu những đường bóng tấn công mạnh từ đối phương.
      </p>

    <button
  onClick={() => navigate("/exercise1")}
  style={{
    background: "linear-gradient(90deg, #152ba8, #0f172a, #0a4a86)",
    color: "#0edd7d",
    border: "2px solid #04a590",
    boxShadow: "0px 0px 18px rgba(0,255,136,0.35)",
  }}
  className="w-full h-[56px] rounded-full 
  font-extrabold text-xl tracking-widest uppercase
  hover:scale-[1.03]
  active:scale-[0.96]
  transition duration-300"
>
  BẮT ĐẦU
</button>
    </div>
  </div>

  {/* Exercise 2 */}
  <div className="w-full max-w-[700px] pt-[80px] p-[2px]  rounded-2xl bg-gradient-to-r from-green-500 via-emerald-400 to-lime-500 shadow-xl hover:shadow-green-500/40 transition duration-300 hover:scale-[1.02]">
    <div className="bg-slate-900/60 pb-[30px]  backdrop-blur-md rounded-[22px] p-[10px] border border-white/10 h-full flex flex-col">
      <h2 className="text-[27px] font-bold mb-3">
        🟩 Bài tập 2 – Chuyền bóng cao tay
      </h2>

      <p className="text-[20px] text-slate-200 mb-6 leading-relaxed flex-grow">
        Kiến tạo chuẩn xác – Điều phối bóng linh hoạt để tạo điều kiện thuận lợi nhất cho đồng đội thực hiện cú đập ghi điểm.
      </p>

      <button
  onClick={() => navigate("/exercise2")}
  style={{
    background: "linear-gradient(90deg, #152ba8, #0f172a, #0a4a86)",
    color: "#0edd7d",
    border: "2px solid #04a590",
    boxShadow: "0px 0px 18px rgba(0,255,136,0.35)",
  }}
  className="w-full h-[56px] rounded-full 
  font-extrabold text-xl tracking-widest uppercase
  hover:scale-[1.03]
  active:scale-[0.96]
  transition duration-300"
>
  BẮT ĐẦU
</button>
    </div>
  </div>

</div>
    </div>
  );
}

export default Home;