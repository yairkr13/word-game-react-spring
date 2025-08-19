import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { toastBus } from "./components/ToastCenter";

import Home from "./pages/Home";
import Game from "./pages/Game";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import About from "./pages/About";

import ToastCenter from "./components/ToastCenter";

export default function App() {
  // האם כבר הוזן nickname (נשמר מ-Home ב-sessionStorage)
  const hasNick = !!sessionStorage.getItem("nickname");

  return (
      <BrowserRouter>
        {/* מרכז הודעות (Toasts) לכל האפליקציה */}
        <ToastCenter />

        {/* Navbar */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
          <div className="container">
            <NavLink className="navbar-brand" to="/">Word Game</NavLink>
            <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#nav"
                aria-controls="nav"
                aria-expanded="false"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div id="nav" className="collapse navbar-collapse">
              <ul className="navbar-nav ms-auto">
                <li className="nav-item">
                  <NavLink className="nav-link" to="/">Home</NavLink>
                </li>

                <li className="nav-item">
                  <NavLink
                      className={`nav-link ${!hasNick ? "disabled" : ""}`}
                      to="/game"
                      onClick={(e) => {
                        if (!hasNick) {
                          e.preventDefault();
                          toastBus.show(
                              "Start from Home: enter nickname & category first.",
                              "warning"
                          );
                        }
                      }}
                  >
                    Game
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink className="nav-link" to="/leaderboard">Leaderboard</NavLink>
                </li>

                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin">Admin</NavLink>
                </li>

                <li className="nav-item">
                  <NavLink className="nav-link" to="/about">About</NavLink>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* אזור התוכן */}
        <div className="container py-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/game" element={<Game />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>
      </BrowserRouter>
  );
}
