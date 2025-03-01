import React, { useEffect, useMemo, useState } from "react";
import { Navbar, Nav, Avatar, Drawer, Sidenav } from "rsuite";
import {
  MdDriveFileMoveOutline,
  MdLogin,
  MdLogout,
  MdOutlineHome,
  MdOutlineMail,
  MdOutlineWorkOutline,
} from "react-icons/md";
import SearchIcon from "@rsuite/icons/Search";
import NoticeIcon from '@rsuite/icons/Notice';

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import useToggle from "@/hooks/useToggle";

import { getAvatarCharacter } from "@/utils/stringUtils";
import { logout } from "@/redux/auth/authThunk";
import MenuIcon from "@rsuite/icons/Menu";
import AdminIcon from '@rsuite/icons/Admin';
import Image from "next/image";
import NavLink from "./NavLink";
import LanguageSwitch from "./LanguageSwitch";
import { localeItems } from "@/config/localeConfig";

function NavigationBar() {
  const { t: tCommon } = useTranslation(localeItems.common);
  const { t: tHeader } = useTranslation(localeItems.header);

  const navItems = [
    // {
    //   label: tHeader("home"),
    //   path: "/",
    //   icon: <MdOutlineHome />,
    // },
    {
      label: tHeader("Diễn đàn"),
      path: "/posts",
      // icon: <SearchIcon />,
      prominent: true,
    },
    {
      label: tHeader("Liên hệ"),
      path: "/contact",
      // icon: <SearchIcon />,
      prominent: true,
    },
    {
      label: tHeader("Mua đề thi"),
      path: "/payment",
      prominent: true,
    },
  ];

  const [pageLoaded, setPageLoaded] = useState(false);
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  const [showMobileMenu, toggleShowMobileMenu] = useToggle(false);
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
        if (window.scrollY > 50) {
            setIsScrolled(true);
        } else {
            setIsScrolled(false);
        }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
        window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const screenSize = useScreenSize();

  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = router.pathname;

  const profileElement = useMemo(() => {
    return isLoggedIn && user ? (
      <Avatar
        circle
        style={{ background: "#111", width: "3em", height: "3em" , border: "2px solid #fff", borderRadius: "50%"}}
      >
        {user.profile_pic ? (
          <img
            src={user.profile_pic}
            alt="avatar"
            style={{ width: "100%", height: "100%", borderRadius: "50%" }}
          />
        ) : (
          getAvatarCharacter(user.profile_pic)
        )}
      </Avatar>
    ) : null;
  }, [isLoggedIn, user]);

  const renderNavItems = (showIcon) => {
    return (
      <>
        <Nav activeKey={pathname}>
          {navItems.map((item, index) => (
            <Nav.Item
              key={index}
              as={NavLink}
              href={item.path}
              eventKey={item.path}
              icon={(showIcon || item.prominent) && item.icon}
              onClick={toggleShowMobileMenu}
              className="text-white nav-item-custom"
              style={{fontSize: 'x-large', fontWeight: 'bolder' }}
            >
              {item.label}
            </Nav.Item>
          ))}
        </Nav>
      </>
    );
  };

  const renderMobileDrawer = () => {
    return (
      <Drawer
        open={showMobileMenu}
        onClose={toggleShowMobileMenu}
        size="xs"
        className="navigation-drawer-container"
        backdropClassName="navigation-drawer-backdrop"
        placement="left"
      >
        <Drawer.Body className="bg-light">
          <div>
            <Sidenav defaultOpenKeys={["3", "4"]}>
              <Sidenav.Body>{renderNavItems(true)}</Sidenav.Body>
            </Sidenav>
          </div>
        </Drawer.Body>
      </Drawer>
    );
  };

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = "/";
  };

  useEffect(() => {
    setPageLoaded(true);
  }, []);

  const isMobile = screenSize.isSmallerThan.md;

  return (
    <>
      <Navbar className="navbar shadow-sm h-8">
        <div className="container d-flex justify-between">
          {isMobile && (
            <Nav className="d-inline d-lg-none">
              <Nav.Item onClick={toggleShowMobileMenu}>
                <MenuIcon style={{ top: "2px", position: "relative" }} />
              </Nav.Item>
            </Nav>
          )}
          <div className="container d-flex" style={{gap: '100px'}}>
            <Navbar.Brand
              as={NavLink}
              href="/"
              className="fw-bold brand-name"
            >
              <Image
                src="/images/logo-jlpt.png"
                alt="JLPT logo"
                width={128}
                height={128}
                loading="eager"
              />

            </Navbar.Brand>
            {!isMobile && renderNavItems()}
          </div>


          <Nav pullRight>
            {/* <NoticeIcon style={{ color: 'white', fontSize: '30px' }} /> */}

            {pageLoaded && (
              <>
                {isLoggedIn ? (
                  <Nav.Menu icon={profileElement} className="nav-item-login">
                    <Nav>
                      <Nav.Item as={NavLink} href="/profile">
                        {tHeader("my_profile")}
                      </Nav.Item>
                      <Nav.Item
                        icon={<MdLogout className="rs-icon" />}
                        onClick={handleLogout}
                      >
                        {tHeader("sign_out")}
                      </Nav.Item>
                    </Nav>
                  </Nav.Menu>
                ) : (
                  <Nav.Item
                    as={NavLink}
                    href={`/authen/sign-in?redirectUrl=${pathname}`}
                    // icon={<MdLogin />}
                    className="nav-item-login"
                  >
                    <div className="bg-white d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px', borderRadius: '50%'}}>
                      <AdminIcon style={{ color: 'black', width:'50px', height: '30px' }} />
                    </div>
                    {/* {tHeader("sign_in")} */}
                  </Nav.Item>
                )}
              </>
            )}
          </Nav>
        </div>
      </Navbar>
      {isMobile && renderMobileDrawer()}
    </>
  );
}

export default NavigationBar;
