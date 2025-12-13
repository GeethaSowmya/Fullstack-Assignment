import React, { useEffect, useState } from "react";
import { Container, Typography, Box } from "@mui/material";
import { useParams } from "react-router-dom";
import { api } from "../lib/api";

type SharedFile = { _id: string; name: string; url: string };
type SharedFolder = { _id: string; name: string };

type PublicFileResponse = {
  type: "file";
  file: SharedFile;
};

type PublicFolderResponse = {
  type: "folder";
  folder: SharedFolder;
  childFolders: SharedFolder[];
  files: SharedFile[];
};

type PublicResponse = PublicFileResponse | PublicFolderResponse;

export default function PublicView() {
  const { shareId } = useParams<{ shareId: string }>();
  const [data, setData] = useState<PublicResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!shareId) return;
    setLoading(true);
    setErr(null);
    api(`/api/public/${shareId}`)
      .then((res) => setData(res))
      .catch((e) => setErr(e?.message || "Failed to load share"))
      .finally(() => setLoading(false));
  }, [shareId]);

  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Typography variant="h4" gutterBottom>
        Public View (Read-only)
      </Typography>

      {err && <Typography color="error">{err}</Typography>}
      {loading && !err && <Typography>Loading...</Typography>}

      {!loading && !err && !data && (
        <Typography>No shared content found.</Typography>
      )}

      {data?.type === "file" && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Shared File</Typography>
          <Typography>Name: {data.file.name}</Typography>
          <Typography>URL: {data.file.url}</Typography>
        </Box>
      )}

      {data?.type === "folder" && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Shared Folder</Typography>
          <Typography>Name: {data.folder.name}</Typography>

          <Typography sx={{ mt: 2 }} variant="subtitle1">
            Sub-folders
          </Typography>
          {data.childFolders?.length === 0 && (
            <Typography variant="body2">No sub-folders.</Typography>
          )}
          {data.childFolders?.map((f) => (
            <Typography key={f._id}>• {f.name}</Typography>
          ))}

          <Typography sx={{ mt: 2 }} variant="subtitle1">
            Files
          </Typography>
          {data.files?.length === 0 && (
            <Typography variant="body2">No files.</Typography>
          )}
          {data.files?.map((f) => (
            <Typography key={f._id}>• {f.name}</Typography>
          ))}
        </Box>
      )}
    </Container>
  );
}
