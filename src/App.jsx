import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import StudentDashboard from "./pages/student/StudentDashboard";
import ExamDetails from "./pages/student/ExamDetails";
import ExamTaking from "./pages/student/ExamTaking";
import ExamResults from "./pages/student/ExamResults";
import Results from "./pages/student/Results";
import Quiz from "./pages/Quiz";
import Layout from "./components/Layout";

function ProtectedRoute({ children }) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Student Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <StudentDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/results"
          element={
            <ProtectedRoute>
              <Layout>
                <Results />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam/:examId"
          element={
            <ProtectedRoute>
              <Layout>
                <ExamDetails />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam/:examId/take"
          element={
            <ProtectedRoute>
              <ExamTaking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam/:examId/results"
          element={
            <ProtectedRoute>
              <Layout>
                <ExamResults />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <Quiz />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
