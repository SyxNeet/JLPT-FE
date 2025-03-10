import "rsuite/dist/rsuite.min.css";
import "@/styles/main.scss";
import ReactGA from 'react-ga';
import { CustomProvider } from "rsuite";
import { IconContext } from "react-icons";
import { Provider } from "react-redux";
import { appWithTranslation } from "next-i18next";
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import NavigationBar from "@/components/Navigation/NavigationBar";
import PrivateRoute from "@/components/PrivateRoute";
import { wrapper } from "@/redux";
import { setAuthState } from "@/redux/auth/authSlice";
import { useEffect } from "react";
import { getToken, getUser } from "@/utils/storageUtils";
import { ScreenSizeProvider } from "@/contexts/ScreenSizeContext";
import Footer from "@/components/shared/Footer";
// import FacebookChatPlugin from "@/components/social-media/FacebookChatPlugin';
// import FacebookChatPlugin from "@/components/social-media/FacebookChatPlugin";

import nextI18NextConfig from "../../next-i18next.config";

// FloatingNoteWidget might also be using Coloris indirectly
const FloatingNoteWidget = dynamic(
  () => import('@/components/notes/FloatingNoteWidget'),
  { ssr: false }
);

// Add the new Sketch Canvas Widget with SSR disabled
const SketchCanvasWidget = dynamic(
  () => import('@/components/draw/SketchCanvasWidget'),
  { ssr: false }
);

// Add the new dynamic import
const TranslationWidget = dynamic(
  () => import('@/components/translation/TranslationWidget'),
  { ssr: false }
);

const emptyInitialI18NextConfig = {
  i18n: {
    locales: nextI18NextConfig.i18n.locales,
    defaultLocale: nextI18NextConfig.i18n.defaultLocale,
  },
};

const showNav = (pathName) => {
  return ![
    "/authen/sign-in",
    "/authen/sign-up",
    "/authen/reset-password",
    "/authen/forgot-password",
    "/authen/verify-email",
    "/authen/google-login",
  ].includes(pathName);
};

function App({ Component, ...rest }) {
  const { store, props } = wrapper.useWrappedStore(rest);
  const router = useRouter();
  const isHomePage = router.pathname === '/';
  
  useEffect(() => {
    // add Google Analytics
    ReactGA.initialize('G-4NYJ7TMFSP'); // Replace with your Measurement ID
    ReactGA.pageview(window.location.pathname + window.location.search);
    
    // ----
    const isLoggedIn = store.getState()?.auth?.isLoggedIn;

    if (!isLoggedIn) {
      // load authentication data
      const token = getToken();
      const user = getUser();

      if (token && user?.id) {
        store.dispatch(setAuthState({ user, isLoggedIn: true }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Provider store={store}>
      <ScreenSizeProvider>
        <CustomProvider>
          <IconContext.Provider value={{ className: "rs-icon" }}>
            <div className="app-container">
              <PrivateRoute condition={showNav}>
                <NavigationBar />
              </PrivateRoute>
              <main className="content-container">
                <Component {...props.pageProps} />
              </main>
              <PrivateRoute condition={showNav}>
                <Footer isHomePage={isHomePage} />
                {/* <FacebookChatPlugin /> */}
              </PrivateRoute>
            </div>
          </IconContext.Provider>
        </CustomProvider>
        
        {/* Widget container with improved structure to prevent overlap */}
        <div 
          style={{
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            zIndex: 998
          }}
        >
          {/* Each widget is wrapped in a div to isolate it and prevent overlapping */}
          <div style={{ position: 'relative', height: '50px', width: '50px' }}>
            <TranslationWidget />
          </div>
          
          <div style={{ position: 'relative', height: '50px', width: '50px' }}>
            <SketchCanvasWidget />
          </div>
          
          <div style={{ position: 'relative', height: '50px', width: '50px' }}>
            <FloatingNoteWidget />
          </div>
        </div>
      </ScreenSizeProvider>
      
      <style jsx global>{`
        html, body {
          height: 100%;
          margin: 0;
        }
        
        #__next {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        
        .app-container {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        
        .content-container {
          flex: 1 0 auto;
        }
        
        .footer-container {
          flex-shrink: 0;
        }
      `}</style>
    </Provider>
  );
}

export default appWithTranslation(App, emptyInitialI18NextConfig); // Makes sure the initial i18n instance is not undefined

