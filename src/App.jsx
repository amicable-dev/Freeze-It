import React from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import IcePlayground from "./components/IcePlayground.jsx";
import Connect from "./components/Connect.jsx";
import Footer from "./components/Footer.jsx";
 import "./App.css";

const App = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
     <Navbar />
     <Hero />
      <IcePlayground />
      <Connect />
      <Footer />
     </div>
  );
};

export default App;
