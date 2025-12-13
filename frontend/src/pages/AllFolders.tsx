import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

type Folder = { _id: string; name: string; createdAt: string };

export default function AllFolders() {
  const nav = useNavigate();
  const [folders, setFolders] = useState<Folder[]>([]);

  // New folder dialog
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState("");

  // Rename dialog
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameName, setRenameName] = useState("");
  const [renameFolder, setRenameFolder] = useState<Folder | null>(null);

  // Delete confirmation dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteFolder, setDeleteFolder] = useState<Folder | null>(null);

  async function load() {
    const data = await api("/api/folders/root");
    setFolders(data);
  }

  useEffect(() => {
    load();
  }, []);

  // CREATE
  async function createFolder() {
    await api("/api/folders", {
      method: "POST",
      body: JSON.stringify({ name: newName }),
    });
    setNewOpen(false);
    setNewName("");
    await load();
  }

  // RENAME
  function openRenameDialog(folder: Folder) {
    setRenameFolder(folder);
    setRenameName(folder.name);
    setRenameOpen(true);
  }

  async function renameFolderSave() {
    if (!renameFolder) return;
    await api(`/api/folders/${renameFolder._id}`, {
      method: "PATCH",
      body: JSON.stringify({ name: renameName }),
    });
    setRenameOpen(false);
    setRenameFolder(null);
    setRenameName("");
    await load();
  }

  // DELETE
  function openDeleteDialog(folder: Folder) {
    setDeleteFolder(folder);
    setDeleteOpen(true);
  }

  async function deleteFolderConfirm() {
    if (!deleteFolder) return;
    await api(`/api/folders/${deleteFolder._id}`, {
      method: "DELETE",
    });
    setDeleteOpen(false);
    setDeleteFolder(null);
    await load();
  }

  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h4">All Folders (Root)</Typography>
        <Button variant="contained" onClick={() => setNewOpen(true)}>
          New Folder
        </Button>
      </Box>

      {folders.map((f) => (
        <Box
          key={f._id}
          sx={{
            py: 1,
            borderBottom: "1px solid #eee",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Open folder */}
          <Button onClick={() => nav(`/folders/${f._id}`)}>{f.name}</Button>

          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Typography variant="caption">
              {new Date(f.createdAt).toLocaleString()}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              onClick={() => openRenameDialog(f)}
            >
              Rename
            </Button>
            <Button
              size="small"
              color="error"
              variant="outlined"
              onClick={() => openDeleteDialog(f)}
            >
              Delete
            </Button>
          </Box>
        </Box>
      ))}

      {/* New Folder Dialog */}
      <Dialog open={newOpen} onClose={() => setNewOpen(false)}>
        <DialogTitle>Create Folder</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Folder name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewOpen(false)}>Cancel</Button>
          <Button onClick={createFolder} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rename Folder Dialog */}
      <Dialog open={renameOpen} onClose={() => setRenameOpen(false)}>
        <DialogTitle>Rename Folder</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="New name"
            value={renameName}
            onChange={(e) => setRenameName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameOpen(false)}>Cancel</Button>
          <Button onClick={renameFolderSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete Folder</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{deleteFolder?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button
            onClick={deleteFolderConfirm}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
