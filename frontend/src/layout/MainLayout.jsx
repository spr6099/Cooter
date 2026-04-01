import Navbar from "../components/Navbar";
import MenuBar from "../components/MenuBar";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <>
      <div className="sticky top-0 z-50 bg-white shadow">
        <Navbar />
        <MenuBar />
      </div>
      <div className="p-4">
        <Outlet />
      </div>
    </>
  );
};

export default MainLayout;
