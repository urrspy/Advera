import { Navigate, Route, Routes } from 'react-router-dom';
import { ScrollToHash } from './components/ScrollToHash';
import { AppShell } from './components/AppShell';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Discover from './pages/Discover';
import Profile from './pages/Profile';
import SubmitReview from './pages/SubmitReview';
import Collaborations from './pages/Collaborations';
import Apply from './pages/Apply';
import ComplianceCheck from './pages/ComplianceCheck';

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/dashboard" element={<AppShell><Dashboard /></AppShell>} />
        <Route path="/discover" element={<AppShell><Discover /></AppShell>} />
        <Route path="/influencers/:id" element={<AppShell><Profile /></AppShell>} />
        <Route path="/collaborations" element={<AppShell><Collaborations /></AppShell>} />
        <Route path="/review" element={<AppShell><SubmitReview /></AppShell>} />
        <Route path="/compliance-check" element={<AppShell><ComplianceCheck /></AppShell>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
