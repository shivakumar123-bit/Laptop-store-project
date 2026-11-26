
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import MobileBottomNav from "../components/MobileBottomNav/MobileBottomNav";

function MainLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
      <MobileBottomNav />
    </>
  );
}

export default MainLayout;
