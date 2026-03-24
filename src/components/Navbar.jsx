import { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

function Navbar({ setExercise, isWebcamOn }) {
  const [scrolled, setScrolled] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState("Chọn Bài Tập");

  const exerciseMap = {
    LOW: "🏐 Chuyền bóng thấp tay",
    HIGH: "🎯 Chuyền bóng cao tay"
};

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (type) => {

  if (isWebcamOn) {                                   /////////////////////////////////////////////////////////////////////////////////
    alert("Hãy tắt webcam trước khi đổi bài tập");
    return;
  }

  setExercise(type);
  setSelectedLabel(exerciseMap[type]);
  handleMenuClose();
};

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        height: "110px",
        backgroundColor: "#0f0f0f",
        borderBottom: "2px solid #00ffcc",
        boxShadow: scrolled
          ? "0 4px 20px rgba(0,255,204,0.3)"
          : "none",
        transition: "all 0.3s ease",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "80px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Logo + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              fontSize: "28px",
              color: "#00ffcc",
              textShadow: "0 0 12px rgba(0,255,204,0.8)",
            }}
          >
            🏐
          </div>

          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              color: "#ffffff",
            }}
          >
            Volleyball Training System
          </Typography>
        </div>

        {/* Dropdown Button */}
        <Button
          onClick={handleMenuOpen}
          sx={{
            color: "#00ffcc",
            backgroundColor: "#111",
            padding: "8px 20px",
            borderRadius: "8px",
            textTransform: "none",
            fontSize: "14px",
            fontWeight: "600",
            border: "1px solid #00ffcc",
            boxShadow: "0 0 12px rgba(0,255,204,0.3)",
            "&:hover": {
              backgroundColor: "#00ffcc",
              color: "#000",
              boxShadow: "0 0 20px rgba(0,255,204,0.7)",
            },
          }}
        >
          {selectedLabel} ▼
        </Button>

        {/* Dropdown Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          PaperProps={{
            sx: {
              backgroundColor: "#1a1a1a",
              color: "#ffffff",
              border: "1px solid #00ffcc",
              boxShadow: "0 0 15px rgba(0,255,204,0.4)",
            },
          }}
        >
          <MenuItem onClick={() => handleMenuItemClick("LOW")}>
  🏐 Chuyền bóng thấp tay
</MenuItem>

<MenuItem onClick={() => handleMenuItemClick("HIGH")}>
  🎯 Chuyền bóng cao tay
</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;