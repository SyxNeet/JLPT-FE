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

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import useToggle from "@/hooks/useToggle";

import { getAvatarCharacter } from "@/utils/stringUtils";
import { logout } from "@/redux/auth/authThunk";
import MenuIcon from "@rsuite/icons/Menu";
import Image from "next/image";
import NavLink from "./NavLink";
import LanguageSwitch from "./LanguageSwitch";
import { localeItems } from "@/config/localeConfig";

function NavigationBar() {
  const { t: tCommon } = useTranslation(localeItems.common);
  const { t: tHeader } = useTranslation(localeItems.header);

  const navItems = [
    {
      label: tHeader("home"),
      path: "/",
      icon: <MdOutlineHome />,
    },
    {
      label: tHeader("courses"),
      path: "/courses",
      icon: <SearchIcon />,
      prominent: true,
    },
  ];

  const [pageLoaded, setPageLoaded] = useState(false);
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  const [showMobileMenu, toggleShowMobileMenu] = useToggle(false);

  const screenSize = useScreenSize();

  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = router.pathname;

  const profileElement = useMemo(() => {
    return isLoggedIn && user ? (
      <div className="pe-0">
        <Avatar size="sm" className="me-2" style={{ background: "#111" }}>
          {getAvatarCharacter(user.name)}
        </Avatar>
        <span className="d-none d-md-inline-block">{user.name}</span>
      </div>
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
      <Navbar className="bg-white shadow-sm">
        <div className="container">
          {isMobile && (
            <Nav className="d-inline d-lg-none">
              <Nav.Item onClick={toggleShowMobileMenu}>
                <MenuIcon style={{ top: "2px", position: "relative" }} />
              </Nav.Item>
            </Nav>
          )}
          <Navbar.Brand
            as={NavLink}
            href="/"
            className="fw-bold ps-0 brand-name"
          >
            <Image
              src="/images/logo-96.png"
              alt="X-Mentor logo"
              width={32}
              height={32}
              loading="eager"
            />
            <span className="ps-4 ms-3 fw-500 text-uppercase ">
              {tCommon("x_mentor")}
            </span>
          </Navbar.Brand>
          {!isMobile && renderNavItems()}
          <Nav pullRight>
            {pageLoaded && (
              <>
                {isLoggedIn ? (
                  <Nav.Menu icon={profileElement}>
                    <Nav>
                      <Nav.Item as={NavLink} href="/my-course">
                        {tHeader("my_courses")}
                      </Nav.Item>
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
                    icon={<MdLogin />}
                  >
                    {tHeader("sign_in")}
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
