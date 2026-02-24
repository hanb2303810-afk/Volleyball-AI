export const appBarStyle = (scrolled) => ({
  height: 110,
  display: "flex",
  justifyContent: "center",

  background: scrolled
    ? "rgba(15, 23, 42, 0.85)"
    : "linear-gradient(90deg, #0f172a, #1e3a8a, #0ea5e9)",

  backdropFilter: scrolled ? "blur(10px)" : "none",
  transition: "all 0.3s ease",

  boxShadow: scrolled
    ? "0px 6px 18px rgba(0,0,0,0.45)"
    : "none",

  borderBottom: scrolled
    ? "1px solid rgba(255,255,255,0.15)"
    : "none",
});

// Toolbar style
export const toolbarStyle = {
  height: 110,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  px: 4,
};

// Logo circle style
export const logoStyle = {
  width: 45,
  height: 45,
  borderRadius: "50%",
  background: "rgba(255,255,255,0.2)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 22,
  boxShadow: "0px 4px 12px rgba(0,0,0,0.3)",
};

// Title style
export const titleStyle = {
  fontSize: 22,
  fontWeight: "bold",
  color: "#fff",
  letterSpacing: 1,
  textTransform: "uppercase",
  textShadow: "0px 2px 6px rgba(0,0,0,0.4)",
};

// Chip style
export const chipStyle = {
  fontSize: 14,
  fontWeight: "bold",
  px: 2,
  py: 2.2,
  borderRadius: "20px",
  background: "rgba(255,255,255,0.18)",
  color: "white",
  border: "1px solid rgba(255,255,255,0.25)",
  boxShadow: "0px 4px 12px rgba(0,0,0,0.25)",
};