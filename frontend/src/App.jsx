import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import NovoLaudo from "./pages/NovoLaudo";
import LaudosSalvos from "./pages/LaudosSalvos";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/novo-laudo" replace />} />
          <Route path="/novo-laudo" element={<NovoLaudo />} />
          <Route path="/laudos-salvos" element={<LaudosSalvos />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App; 