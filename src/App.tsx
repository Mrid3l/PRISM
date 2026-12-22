import { useEffect, useState } from "react";
import LandingPage from "./LandingPage";
import Workspace from "./Workspace";
import CustomCursor from "./CustomCursor";

function App() {
  const [currentPath, setCurrentPath] = useState(
    window.location.pathname,
  );

  useEffect(() => {
    const handleNavigation = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleNavigation);

    return () => {
      window.removeEventListener("popstate", handleNavigation);
    };
  }, []);

  const isWorkspace =
    currentPath === "/workspace" ||
    currentPath.startsWith("/workspace/");

  return (
    <>
      <CustomCursor />

      {isWorkspace ? <Workspace /> : <LandingPage />}
    </>
  );
}

export default App;