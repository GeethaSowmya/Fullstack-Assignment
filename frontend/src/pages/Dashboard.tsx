 import React, { useEffect, useState } from "react";
 import { Box, Button, Container, Typography } from "@mui/material";
 import { useNavigate } from "react-router-dom";
 import { api } from "../lib/api";
 export default function Dashboard() {
  const [count, setCount] = useState(0);
  const nav = useNavigate();
  useEffect(() => {
    api("/api/folders/root").then((data) => setCount(data.length)).catch(() => setCount(0));
  }, []);
  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      <Typography sx={{ mb: 2 }}>Root folders: {count}</Typography>
      <Button variant="contained" onClick={() => nav("/folders")}>Open Folders</Button>
    </Container>
  );
 }
