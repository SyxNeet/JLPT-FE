import "rsuite/dist/rsuite.min.css";
import "@/styles/main.scss";
import ReactGA from 'react-ga';
import { CustomProvider, Nav, Container } from "rsuite";
import { IconContext } from "react-icons";
import { Provider } from "react-redux";
import { appWithTranslation } from "next-i18next";
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import NavigationBar from "@/components/Navigation/NavigationBar";
import PrivateRoute from "@/components/PrivateRoute";
import { wrapper } from "@/redux";
import { setAuthState } from "@/redux/auth/authSlice";
import { getToken, getUser } from "@/utils/storageUtils";
import { ScreenSizeProvider, useScreenSize } from "@/contexts/ScreenSizeContext";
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


// Mobile Navigation Bar component with fixed tabs - updated for 2 buttons only
const MobileBottomNav = () => {
  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;
  return (
    <Container 
      className="container-nav-bottom"
    >
      {isMobile ? (
        <Nav justified style={{ width: '100%' }}>
          {/* Just two tabs now - Translation and Sketch */}
          <Nav.Item 
            className="mobile-nav-item"
            style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              padding: '10px 0',
              width: '50%',
              height: '100%' 
            }}
          >
            <div style={{ width: '100%', height: '100%' }}>
              <SketchCanvasWidget isMobile={true}/>
            </div>
          </Nav.Item>
          <Nav.Item 
            className="mobile-nav-item"
            style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              padding: '10px 0',
              width: '50%',
              height: '100%'  
            }}
          >
            <div style={{ width: '100%', height: '100%' }}>
              <FloatingNoteWidget isMobile={true}/>
            </div>
          </Nav.Item>
        </Nav>
      ) : (
        <Nav justified style={{ width: '100%' }}>
          {/* Just two tabs now - Translation and Sketch */}
          {/* <Nav.Item style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            padding: '10px 0',
            width: '50%' 
          }}>
            <TranslationWidget isMobile={true} />
          </Nav.Item> */}
          <Nav.Item style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            padding: '10px 0',
            width: '50%' 
          }}>
            <SketchCanvasWidget isMobile={true} />
          </Nav.Item>
          <Nav.Item style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            padding: '10px 0',
            width: '50%' 
          }}>
            <FloatingNoteWidget isMobile={true} />
          </Nav.Item>
        </Nav>
      )}
    </Container>
  );
};

// Widget container for desktop
const DesktopWidgets = () => {
  const [showWidgets, setShowWidgets] = useState(true);

  return (
    <div 
      style={{
        position: 'fixed',
        bottom: '50px',
        left: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        zIndex: 998
      }}
    >
      {/* Toggle button */}
      <button
        onClick={() => setShowWidgets(!showWidgets)}
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          width: '40px',
          height: '40px',
          marginLeft: "10px",
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: showWidgets ? 'rotate(0deg)' : 'rotate(180deg)',
          transition: 'transform 0.3s ease'
        }}
      >
        <img
          src="/images/down-btn.png"
          alt="Toggle widgets"
          style={{ width: '40px', height: '40px' }}
        />
      </button>
      
      {/* Only render widgets if showWidgets is true */}
      {showWidgets && (
        <>
          {/* Memo widget */}
          <div style={{ position: 'relative', height: '50px', width: '50px' }}>
            <FloatingNoteWidget />
          </div>
          
          {/* Sketch canvas widget */}
          <div style={{ 
            position: 'relative', 
            height: '50px', 
            width: '50px',
            marginTop: '20px'
          }}>
            <SketchCanvasWidget />
          </div>
        </>
      )}
    </div>
  );
};

// Responsive Widget Container - we need to handle FloatingNoteWidget separately now
const ResponsiveWidgetContainer = () => {
  const { isMobile } = useScreenSize();
  
  return (
    <>
      {isMobile ? (
        <>
          <MobileBottomNav />
        </>
      ) : (
        <DesktopWidgets />
      )}
    </>
  );
};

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

const showWidgets = (pathName) => {
  return !["/authen/sign-in", "/authen/sign-up"].includes(pathName);
};

const AppContent = ({ Component, ...props }) => {
  const router = useRouter();
  const { isMobile } = useScreenSize();

  const isHomePage = router.pathname === '/';
  const isAboutUsPage = router.pathname === '/about-us';
  const isPaymentPage = router.pathname === '/payment' ||
                        router.pathname.startsWith('/payment/payment-detail');
  const isCoursePageMobile = router.pathname.startsWith('/courses/') && 
                      (router.pathname.endsWith('/exam-mobile') || router.pathname.endsWith('/result')) ||
                      (router.pathname.startsWith('/quiz/') && 
                      (router.pathname.endsWith('/exam-mobile') || router.pathname.endsWith('/result')));
  const isCoursePageNotFooter = router.pathname.startsWith('/courses/') && 
                      (router.pathname.endsWith('/exam') || router.pathname.endsWith('/exam-mobile')) ||
                      (router.pathname.startsWith('/quiz/') && 
                      (router.pathname.endsWith('/exam') || router.pathname.endsWith('/exam-mobile')));
  const isProfilePage = router.pathname === '/profile' || 
                        router.pathname === '/courses' || 
                        (router.pathname.startsWith('/courses/') && 
                        (router.pathname.endsWith('/exam'))) ||
                        (router.pathname.startsWith('/quiz/') && 
                        (router.pathname.endsWith('/exam')));

  return (
    <div className="app-container">
      {(isCoursePageMobile && isMobile) || (isPaymentPage && isMobile) ? null : (
        <PrivateRoute condition={showNav}>
          <NavigationBar />
        </PrivateRoute>
      )}
      <main
        className={`content-container ${isProfilePage ? "profile-page" : ""}`}
      >
        <Component {...props.pageProps} />
      </main>
      {isCoursePageNotFooter ? null : (
        <Footer isHomePage={isHomePage} isAboutUsPage={isAboutUsPage} />
      )}
      {/* <PrivateRoute condition={showNav}> */}
      {/* <FacebookChatPlugin /> */}
      {/* </PrivateRoute> */}
    </div>
  );
}

function App({ Component, ...rest }) {
  const router = useRouter();
  
  const { store, props } = wrapper.useWrappedStore(rest);
  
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
            <AppContent Component={Component} {...props} />
            
          </IconContext.Provider>
        </CustomProvider>

        {/* Responsive widgets that adapt to screen size */}
        {showWidgets(router.pathname) && <ResponsiveWidgetContainer />}
      </ScreenSizeProvider>

      <style jsx global>{`
        html,
        body {
          height: 100%;
          margin: 0;
        }

        #__next {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          /* Add bottom padding on mobile to account for the nav bar */
          padding-bottom: var(--bottom-nav-height, 0);
        }

        @media (max-width: 768px) {
          :root {
            --bottom-nav-height: 60px;
          }

          .content-container {
            padding-bottom: var(--bottom-nav-height);
          }

          /* Style adjustments for the tab navigation */
          .rs-nav-tabs {
            width: 100%;
            display: flex;
          }

          .rs-nav-item {
            flex: 1;
            text-align: center;
          }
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

        .profile-page {
          margin-top: 55px;
        }

        .mobile-nav-item {
          cursor: pointer;
        }

        .container-nav-bottom .rs-nav-item {
          height: 100%;
          padding: 0;
        }
        
        .container-nav-bottom .rs-nav-item > div {
          height: 100%;
          width: 100%;
        }
      
        .container-nav-bottom .floating-widget {
          width: 100%;
          height: 100%;
        }

        /* Make sure bottom-fixed panels don't overlap with bottom navigation */
        .container-nav-bottom {
          z-index: 1010; /* Higher than note panels */
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background-color: #rgb(0, 177, 79) !important;;
          height: 60px; /* Explicitly set height */
        }
        
        /* Animation for the note panel sliding up from bottom */
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        /* Apply animation to mobile note panels */
        @media (max-width: 768px) {
          .rs-panel.note-panel-mobile {
            animation: slideUp 0.3s ease-out;
          }
        }

        /* Prevent notes panel from covering the bottom nav on mobile */
        @media (max-width: 768px) {
          .rs-panel {
            animation: slideUp 0.3s ease-out;
            max-height: calc(100vh - 60px); /* Ensure it never covers the nav */
          }
          
          /* Space for notes panel above bottom nav */
          .container-nav-bottom {
            box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
          }
        }
        
        /* Add white text to bottom navigation */
        .container-nav-bottom .rs-nav-item {
          color: white;
        }
        
        .container-nav-bottom .item-nav-bottom {
          color: white;
        }
      `}</style>
    </Provider>
  );
}

export default appWithTranslation(App, emptyInitialI18NextConfig); // Makes sure the initial i18n instance is not undefined

