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
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";

type Folder = { _id: string; name: string; parentId?: string };
type FileItem = { _id: string; name: string; url: string };

export default function FolderView() {
  const { folderId } = useParams<{ folderId: string }>();
  const nav = useNavigate();

  const [folder, setFolder] = useState<Folder | null>(null);
  const [childFolders, setChildFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);

  // Create sub-folder
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Create file
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  // Rename current folder
  const [renameFolderOpen, setRenameFolderOpen] = useState(false);
  const [renameFolderName, setRenameFolderName] = useState("");

  // Delete current folder
  const [deleteFolderOpen, setDeleteFolderOpen] = useState(false);

  // Rename file
  const [renameFileOpen, setRenameFileOpen] = useState(false);
  const [renameFile, setRenameFile] = useState<FileItem | null>(null);
  const [renameFileName, setRenameFileName] = useState("");

  // Delete file
  const [deleteFileOpen, setDeleteFileOpen] = useState(false);
  const [deleteFile, setDeleteFile] = useState<FileItem | null>(null);

  // Share + revoke
  const [shareInfo, setShareInfo] = useState<{ url: string; id: string } | null>(
    null
  );

  async function load() {
    if (!folderId) return;
    const { folder, children } = await api(`/api/folders/${folderId}`);
    setFolder(folder);
    setChildFolders(children);
    setFiles(await api(`/api/files/by-folder/${folderId}`));
  }

  useEffect(() => {
    load();
  }, [folderId]);

  // CREATE SUB-FOLDER
  async function createFolder() {
    if (!folderId) return;
    await api("/api/folders", {
      method: "POST",
      body: JSON.stringify({ name: newFolderName, parentId: folderId }),
    });
    setNewFolderOpen(false);
    setNewFolderName("");
    await load();
  }

  // CREATE FILE (METADATA)
  async function createFile() {
    if (!folderId) return;
    await api("/api/files", {
      method: "POST",
      body: JSON.stringify({ name: newFileName, folderId }),
    });
    setNewFileOpen(false);
    setNewFileName("");
    await load();
  }

  // RENAME CURRENT FOLDER
  function openRenameFolderDialog() {
    if (!folder) return;
    setRenameFolderName(folder.name);
    setRenameFolderOpen(true);
  }

  async function saveRenameFolder() {
    if (!folderId) return;
    await api(`/api/folders/${folderId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: renameFolderName }),
    });
    setRenameFolderOpen(false);
    await load();
  }

  // DELETE CURRENT FOLDER
  async function confirmDeleteFolder() {
    if (!folderId) return;
    await api(`/api/folders/${folderId}`, { method: "DELETE" });
    setDeleteFolderOpen(false);
    // After deleting, go back to root folders view
    nav("/folders");
  }

  // RENAME FILE
  function openRenameFileDialog(file: FileItem) {
    setRenameFile(file);
    setRenameFileName(file.name);
    setRenameFileOpen(true);
  }

  async function saveRenameFile() {
    if (!renameFile) return;
    await api(`/api/files/${renameFile._id}`, {
      method: "PATCH",
      body: JSON.stringify({ name: renameFileName }),
    });
    setRenameFileOpen(false);
    setRenameFile(null);
    setRenameFileName("");
    await load();
  }

  // DELETE FILE
  function openDeleteFileDialog(file: FileItem) {
    setDeleteFile(file);
    setDeleteFileOpen(true);
  }

  async function confirmDeleteFile() {
    if (!deleteFile) return;
    await api(`/api/files/${deleteFile._id}`, { method: "DELETE" });
    setDeleteFileOpen(false);
    setDeleteFile(null);
    await load();
  }

  // SHARE + REVOKE
  async function generateShare(targetType: "folder" | "file", targetId: string) {
    const { shareId } = await api("/api/shares", {
      method: "POST",
      body: JSON.stringify({ targetType, targetId }),
    });
    const url = `${window.location.origin}/public/${shareId}`;
    setShareInfo({ url, id: shareId });
  }

  async function revokeShare() {
    if (!shareInfo) return;
    await api(`/api/shares/${shareInfo.id}`, { method: "DELETE" });
    setShareInfo(null);
  }

  // Navigate into a child folder
  function openChildFolder(id: string) {
    nav(`/folders/${id}`);
  }

  // Simple "go back" (up one level in history)
  function goBack() {
    nav(-1);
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
        <Typography variant="h4">
          Folder: {folder?.name || "..."}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={goBack}>
            Back
          </Button>
          <Button variant="outlined" onClick={openRenameFolderDialog}>
            Rename
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setDeleteFolderOpen(true)}
          >
            Delete
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        <Button variant="contained" onClick={() => setNewFolderOpen(true)}>
          New Sub-Folder
        </Button>
        <Button variant="contained" onClick={() => setNewFileOpen(true)}>
          Add File (metadata)
        </Button>
        {folder && (
          <Button
            variant="outlined"
            onClick={() => generateShare("folder", folder._id)}
          >
            Share this folder
          </Button>
        )}
      </Box>

      {shareInfo && (
        <Box
          sx={{
            p: 2,
            mb: 2,
            border: "1px solid #ddd",
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle2">
            Public share link (read-only):
          </Typography>
          <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
            {shareInfo.url}
          </Typography>
          <Box sx={{ mt: 1 }}>
            <Button
              size="small"
              color="error"
              variant="outlined"
              onClick={revokeShare}
            >
              Revoke share link
            </Button>
          </Box>
        </Box>
      )}

      <Typography variant="h6" sx={{ mt: 2 }}>
        Sub-folders
      </Typography>
      {childFolders.map((f) => (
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
          <Button onClick={() => openChildFolder(f._id)}>{f.name}</Button>
        </Box>
      ))}

      <Typography variant="h6" sx={{ mt: 3 }}>
        Files
      </Typography>
      {files.map((f) => (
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
          <Typography>{f.name}</Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => generateShare("file", f._id)}
            >
              Share
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => openRenameFileDialog(f)}
            >
              Rename
            </Button>
            <Button
              size="small"
              color="error"
              variant="outlined"
              onClick={() => openDeleteFileDialog(f)}
            >
              Delete
            </Button>
          </Box>
        </Box>
      ))}

      {/* Create sub-folder */}
      <Dialog open={newFolderOpen} onClose={() => setNewFolderOpen(false)}>
        <DialogTitle>Create Sub-Folder</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createFolder}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create file */}
      <Dialog open={newFileOpen} onClose={() => setNewFileOpen(false)}>
        <DialogTitle>Add File (metadata)</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="File name"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFileOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createFile}>
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rename folder */}
      <Dialog
        open={renameFolderOpen}
        onClose={() => setRenameFolderOpen(false)}
      >
        <DialogTitle>Rename Folder</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="New name"
            value={renameFolderName}
            onChange={(e) => setRenameFolderName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameFolderOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveRenameFolder}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete folder confirm */}
      <Dialog
        open={deleteFolderOpen}
        onClose={() => setDeleteFolderOpen(false)}
      >
        <DialogTitle>Delete Folder</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{folder?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteFolderOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDeleteFolder}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rename file */}
      <Dialog open={renameFileOpen} onClose={() => setRenameFileOpen(false)}>
        <DialogTitle>Rename File</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="New file name"
            value={renameFileName}
            onChange={(e) => setRenameFileName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameFileOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveRenameFile}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete file confirm */}
      <Dialog open={deleteFileOpen} onClose={() => setDeleteFileOpen(false)}>
        <DialogTitle>Delete File</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{deleteFile?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteFileOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDeleteFile}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
