import { Outlet } from "react-router-dom";
import Header from "../Header/Header";
import SideBar from "../MainComponents/SideBar";

export default function AdminDashBoard() {
  return (
    <div className="flex h-screen bg-gray-100">

      {/* Sidebar — desktop only, mobile handled inside SideBar via drawer */}
      <SideBar />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header />

        {/* ml-56 only on md+ — on mobile sidebar is a drawer so no margin needed */}
        <main className="md:ml-64 overflow-y-auto h-[calc(100vh-3.5rem)]">
          <Outlet />
        </main>
      </div>

    </div>
  );
}