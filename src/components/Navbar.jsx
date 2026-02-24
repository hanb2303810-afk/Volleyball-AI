import { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";

import {
  appBarStyle,
  toolbarStyle,
  logoStyle,
  titleStyle,
  chipStyle,
} from "./CSSNav";

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={appBarStyle(scrolled)}
    >
      <Toolbar sx={toolbarStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={logoStyle}>🏐</div>

          <Typography sx={titleStyle}>
            HỆ THỐNG HỖ TRỢ LUYỆN TẬP BÓNG CHUYỀN
          </Typography>
        </div>

        <Chip label="AI + Webcam" sx={chipStyle} />
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;