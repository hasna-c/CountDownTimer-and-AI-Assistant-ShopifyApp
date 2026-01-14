import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./app.css";
import Dashboard from "./pages/Dashboard";
import TimerCreate from "./pages/TimerCreate";
import TimerEdit from "./pages/TimerEdit";
import ProductDemo from "./pages/ProductDemo";
import { Toaster } from "./components/ui/sonner";
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/timers/new" element={<TimerCreate />} />
            <Route path="/timers/:id/edit" element={<TimerEdit />} />
            <Route path="/demo" element={<ProductDemo />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </div>
    </ErrorBoundary>
  );
}

export default App;
