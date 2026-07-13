import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import Home from "./pages/Home";
import CoachesBrowse from "./pages/CoachesBrowse";
import CoachProfile from "./pages/CoachProfile";
import SessionsBrowse from "./pages/SessionsBrowse";
import SessionDetail from "./pages/SessionDetail";
import Messages from "./pages/Messages";
import Dashboard from "./pages/Dashboard";
import EditCoachProfile from "./pages/EditCoachProfile";
import NewSession from "./pages/NewSession";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coaches" element={<CoachesBrowse />} />
        <Route path="/coaches/:id" element={<CoachProfile />} />
        <Route path="/sessions" element={<SessionsBrowse />} />
        <Route path="/sessions/new" element={<NewSession />} />
        <Route path="/sessions/:id" element={<SessionDetail />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile/edit" element={<EditCoachProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Layout>
  );
}
