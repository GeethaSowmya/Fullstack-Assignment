 import React from "react";
 import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
 import { AuthProvider, useAuth } from "./context/AuthContext";
 import Login from "./pages/Login";
 import Dashboard from "./pages/Dashboard";
 import AllFolders from "./pages/AllFolders";
 import FolderView from "./pages/FolderView";
 import PublicView from "./pages/PublicView";
 function Private({ children }: { children: JSX.Element }) {
  const { isAuthed } = useAuth();
  return isAuthed ? children : <Navigate to="/login" replace />;
 }
 export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/public/:shareId" element={<PublicView />} />
          <Route
            path="/*"
            element={
              <Private>
                <Routes>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="folders" element={<AllFolders />} />
                  <Route path="folders/:folderId" element={<FolderView />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Private>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}