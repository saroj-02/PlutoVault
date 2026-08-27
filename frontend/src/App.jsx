import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Library from './pages/Library';
import DocumentUpload from './pages/DocumentUpload';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/*" element={
            <ProtectedRoute>
              <div className="flex flex-col min-h-screen min-w-0">
                <Navbar />
                <main className="flex-1 p-6 lg:p-10 max-md:p-4 max-w-7xl mx-auto w-full min-w-0">
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/movies" element={<Library category="Movie" />} />
                    <Route path="/series" element={<Library category="Series" />} />
                    <Route path="/anime" element={<Library category="Anime" />} />
                    <Route path="/upload" element={<DocumentUpload />} />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
