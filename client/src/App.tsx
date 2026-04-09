import React, { PropsWithChildren, useEffect, useRef, useState } from "react";
import { Auth0Provider } from "@auth0/auth0-react";
import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { NavigationBar } from "./components/NavigationBar";
import SideBarNav from "./components/SideBarNav";
import { getConfig } from "./config";
import History from "./pages/History";
import Home from "./pages/page";

function Auth0ProviderWithNavigate({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const config = getConfig();

  const onRedirectCallback = (appState?: { returnTo?: string }) => {
    navigate(appState?.returnTo ?? window.location.pathname);
  };

  return (
    <Auth0Provider
      domain={config.domain}
      clientId={config.clientId}
      onRedirectCallback={onRedirectCallback}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: config.audience,
      }}
      cacheLocation="localstorage"
      useRefreshTokens={true}
    >
      {children}
    </Auth0Provider>
  );
}

export default function App() {
  const [sidebar, setSidebar] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  const showSidebar = () => setSidebar((current) => !current);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sidebar &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setSidebar(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [sidebar]);

  return (
    <Theme>
      <Router>
        <Auth0ProviderWithNavigate>
          <div>
            <NavigationBar sidebar={sidebar} setSidebar={setSidebar} />
            <SideBarNav
              sidebar={sidebar}
              showSidebar={showSidebar}
              sidebarRef={sidebarRef}
            />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/analysis" element={<Home />} />
              <Route path="/analysis/:id" element={<Home />} />
              <Route path="/analyses" element={<History />} />
            </Routes>
          </div>
        </Auth0ProviderWithNavigate>
      </Router>
    </Theme>
  );
}
