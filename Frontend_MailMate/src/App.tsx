import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard/App';
import Analytics from './pages/Analytics/App';
import Login from './pages/Login/App';
import Register from './pages/Register/App';

import Audience from './pages/Audience/App';
import Campaign from './pages/Campaign/App';
import Templates from './pages/Templates/App';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
    return (
        <Router>
            <div className="min-h-screen flex flex-col">
                <div className="flex-1">
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                        <Route path="/campaigns" element={<ProtectedRoute><Campaign /></ProtectedRoute>} />
                        <Route path="/audience" element={<ProtectedRoute><Audience /></ProtectedRoute>} />
                        <Route path="/templates" element={<ProtectedRoute><Templates /></ProtectedRoute>} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
