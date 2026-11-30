import { Outlet } from "react-router";
import NavBar from "./NavBar";

export default function Layout() {
  return (
    <div className="app">
      <NavBar />
      <main>
        <Outlet />
      </main>
      <footer>© 2026 Assignment 7 Shop</footer>
    </div>
  );
}