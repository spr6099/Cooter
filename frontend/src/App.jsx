import React from "react";
import Main from "./pages/Home/Main";
import { Route, Routes } from "react-router-dom";

import Event_Images from "./pages/Event_Images";
import CreateEvent from "./pages/CreateEvent";
import AllEvents from "./pages/AllEvents";
import EventDetails from "./pages/EventDetails";
import Login from "./pages/Login";
import PasswordChange from "./pages/PasswordChange";
import PublicRoute from "./routes/PublicRoute";
import AuthLayout from "./layout/AuthLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Report from "./pages/Report";
import Invoice from "./pages/Invoice";

const App = () => {
  return (
    <Routes>
      {/* 🔓 Public Routes */}
      <Route
        element={
          <PublicRoute>
            <AuthLayout />
          </PublicRoute>
        }
      >
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* 🔐 Protected Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/password_change" element={<PasswordChange />} />
        <Route path="/events" element={<AllEvents />} />
        <Route path="/event_images" element={<Event_Images />} />
        <Route path="/create" element={<CreateEvent />} />
        <Route path="/report" element={<Report />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/events/:id" element={<EventDetails />} />
      </Route>
    </Routes>
  );
};

export default App;

// const App = () => {
//   return (
//     <>
//       <Navbar />
//       <MenuBar />
//       <Routes>
//         <Route path="/" element={<Main />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/password_change" element={<PasswordChange />} />
//         <Route path="/event_images" element={<Event_Images />} />
//         <Route path="/create" element={<CreateEvent />} />
//         <Route path="/events" element={<AllEvents />} />
//         <Route path="/events/:id" element={<EventDetails />} />
//       </Routes>
//     </>
//   );
// };

// export default App;
