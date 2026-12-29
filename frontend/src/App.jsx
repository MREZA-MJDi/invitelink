import NavaHome from "./components/NavaHome.jsx";
import "./index.css";

export default function App() {
  const path = window.location.pathname;
  return <NavaHome page={path === "/gallery" || path === "/gallery/" ? "gallery" : "home"} />;
}
