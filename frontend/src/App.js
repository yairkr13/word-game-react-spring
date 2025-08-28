import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Game from "./pages/Game";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

// Layout
import ToastCenter from "./components/layout/ToastCenter";
import AppNavbar from "./components/layout/AppNavbar";

/**
 * App
 * Root component that sets up:
 * - Global ToastCenter (notifications)
 * - AppNavbar (top navigation)
 * - React Router with main pages (Home, Game, Leaderboard, Admin, About, NotFound)
 *
 * @returns {JSX.Element}
 */
export default function App() {
    return (
        <BrowserRouter>
            <ToastCenter />
            <AppNavbar />

            <div className="container py-4">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/game" element={<Game />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/about" element={<About />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}
