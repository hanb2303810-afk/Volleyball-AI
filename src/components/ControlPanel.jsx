import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

function ControlPanel() {
  return (
    <Paper elevation={3} sx={{ padding: 2 }}>
      <Typography variant="h6" gutterBottom>
        Control Panel
      </Typography>

      <Stack spacing={2}>
        <Button variant="contained" color="success">
          Start Camera
        </Button>

        <Button variant="contained" color="error">
          Stop Camera
        </Button>

        <Typography variant="body2">
          Status: Ready
        </Typography>
      </Stack>
    </Paper>
  );
}

export default ControlPanel;