import React, { useEffect, useMemo, useState } from "react";
import { Navbar, Nav, Avatar, Drawer, Sidenav, Tag } from "rsuite";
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
import PhoneIcon from '@rsuite/icons/Phone';
import StarIcon from '@rsuite/icons/Star';
import AdminIcon from '@rsuite/icons/Admin';
import BarLineChartIcon from '@rsuite/icons/BarLineChart';
import EditIcon from '@rsuite/icons/Edit';
import HistoryIcon from '@rsuite/icons/History';
import GlobalIcon from '@rsuite/icons/Global';
import { BiSolidDollarCircle } from "react-icons/bi";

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
import { TABS } from "@/pages/profile";

import CustomModal from "@/components/common/CustomModal";

function NavigationBar() {
  const [showModal, toggleShowModal] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });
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
      icon: <GlobalIcon style={{color: "#00B14F", width: "25px", height: "25px"}} />,
      prominent: true,
    },
    {
      label: tHeader("Nâng cấp"),
      path: "/payment",
      icon: <StarIcon style={{color: "#00B14F", width: "25px", height: "25px"}}/>,
      prominent: true,
    },
    {
      label: tHeader("Liên hệ"),
      path: "/about-us",
      icon: <PhoneIcon style={{color: "#00B14F", width: "25px", height: "25px"}}/>,
      prominent: true,
    },
    
  ];
  const navItemsMobile = [
    {
      label: tHeader("home"),
      path: "/",
      icon: <MdOutlineHome style={{color: "#00B14F", width: "25px", height: "25px"}} />,
      prominent: true,
    },
    {
      label: tHeader("Diễn đàn"),
      path: "/posts",
      icon: <GlobalIcon style={{color: "#00B14F", width: "25px", height: "25px"}} />,
      prominent: true,
    },
    {
      label: tHeader("Nâng cấp"),
      path: "/payment",
      icon: <StarIcon style={{color: "#00B14F", width: "25px", height: "25px"}}/>,
      prominent: true,
    },
    
  ];

  const [pageLoaded, setPageLoaded] = useState(false);
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  const [showMobileMenuLeft, toggleShowMobileMenuLeft] = useToggle(false);
  const [showMobileMenuRight, toggleShowMobileMenuRight] = useToggle(false);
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

  const renderNavItemsLeft = (showIcon) => {
    return (
      <>
      {isLoggedIn ? (
        isMobile ? (
          <Nav 
            activeKey={pathname}>
            {navItemsMobile.map((item, index) => (
              <Nav.Item
                key={index}
                as={NavLink}
                href={item.path}
                eventKey={item.path}
                icon={(showIcon || item.prominent) && item.icon}
                onClick={toggleShowMobileMenuLeft}
                className="nav-item-custom"
              >
                <span className="text-sidenav">{item.label}</span>
              </Nav.Item>
            ))}

            <Nav.Menu eventKey="3" title={<span className="text-sidenav">Tài khoản của tôi</span>} icon={<AdminIcon style={{color: "#00B14F", width: "25px", height: "25px"}}/>}>
              <Nav.Item className="d-flex " eventKey="3-1" icon={<EditIcon style={{color: "#00B14F", width: "30px", height: "30px", paddingRight: "10px"}}/>} href={`/profile?tab=${TABS.PROGRESS_REPORT}`}><span className="text-sidenav-item">Thống kê</span></Nav.Item>
              {/* <Nav.Item className="d-flex " eventKey="3-2" icon={<HistoryIcon style={{color: "#00B14F", width: "30px", height: "30px", paddingRight: "10px"}}/>} href={`/profile?tab=${TABS.NOTES}`}><span className="text-sidenav-item">Ghi chú của tôi</span></Nav.Item> */}
              <Nav.Item className="d-flex " eventKey="3-3" icon={<GlobalIcon style={{color: "#00B14F", width: "30px", height: "30px", paddingRight: "10px"}}/>} href={`/profile?tab=${TABS.EXAM_HISTORY}`}><span className="text-sidenav-item">Lịch sử làm bài</span></Nav.Item>
              <Nav.Item className="d-flex " eventKey="3-4" icon={<BiSolidDollarCircle style={{color: "#00B14F", width: "30px", height: "30px", paddingRight: "10px"}}/>} href={`/profile?tab=${TABS.ACTIVE_CODE}`}><span className="text-sidenav-item">Voucher kích hoạt</span></Nav.Item>
            </Nav.Menu>
            <Nav.Item 
              as={NavLink}
              className="nav-item-custom"
              href="/about-us" 
              eventKey="/about-us" 
              icon={<PhoneIcon style={{color: "#00B14F", width: "25px", height: "25px"}}/>}>
                <span className="text-sidenav">Liên hệ</span>
            </Nav.Item>
          </Nav>
        ):(
          <Nav 
            activeKey={pathname}>
            {navItems.map((item, index) => (
              <Nav.Item
                key={index}
                as={NavLink}
                href={item.path}
                eventKey={item.path}
                icon={(showIcon || item.prominent) && item.icon}
                onClick={toggleShowMobileMenuLeft}
                className="nav-item-custom"
              >
                <span className="text-sidenav">{item.label}</span>
              </Nav.Item>
            ))}
          </Nav>
        )): (
          <Nav 
            activeKey={pathname}>
            {navItems.map((item, index) => (
              <Nav.Item
                key={index}
                as={NavLink}
                href={item.path}
                eventKey={item.path}
                icon={(showIcon || item.prominent) && item.icon}
                onClick={toggleShowMobileMenuLeft}
                className="nav-item-custom"
              >
                <span className="text-sidenav">{item.label}</span>
              </Nav.Item>
            ))}
          </Nav>
        )}
      </>
    );
  };
  const renderNavItemsRight = () => {
    return (
      <>
      {isLoggedIn ? (
        <Nav className="nav-right"
          activeKey={pathname}>
          <Nav.Item as={NavLink} onClick={toggleShowMobileMenuRight} className="d-flex flex-column gap-2 align-items-center" style={{padding: "0"}} href="/profile">
              <span 
              style={{fontSize: "24px", fontWeight: "700", color: "#00B14F"}}>{user?.name ?? "Guest"}</span>
              <Tag
                className=""
                style={{
                  background:
                    user?.type === "free" || (user?.expiredAt && new Date(user?.expiredAt) < new Date())
                      ? "#10B981"
                      : "linear-gradient(to bottom right, #f6d365 0%, #fda085 100%)",
                  color: "white",
                  borderRadius: "20px",
                  padding: "0 10px 0 10px",
                }}
              >
                {user?.type === "free" || (user?.expiredAt && new Date(user?.expiredAt) < new Date()) ? "free" : user?.type}
              </Tag>
          </Nav.Item>
          <Nav.Item
            icon={<MdLogout className="rs-icon" />}
            onClick={() => {
              handleLogout();
              toggleShowMobileMenuRight();
            }}
          >
            {tHeader("sign_out")}
          </Nav.Item>
        </Nav>
      ):null}
      </>
    );
  };

  const renderMobileDrawerLeft = () => {
    return (
      <Drawer
        open={showMobileMenuLeft}
        onClose={toggleShowMobileMenuLeft}
        size="xs"
        className="navigation-drawer-container"
        backdropClassName="navigation-drawer-backdrop"
        placement="left"

      >
        <Drawer.Body className="" 
        >
          <div>
            <Sidenav 
              style={{borderRadius: "0 0 20px 0"}}
              defaultOpenKeys={["3", "4"]}>
              <Sidenav.Body
                className="side-nav-left"
                >{renderNavItemsLeft(true)}</Sidenav.Body>
            </Sidenav>
          </div>
        </Drawer.Body>
      </Drawer>
    );
  };
  const renderMobileDrawerRight = () => {
    return (
      <>
      {isLoggedIn ? (
        <Drawer
          open={showMobileMenuRight}
          onClose={toggleShowMobileMenuRight}
          size="xs"
          className="navigation-drawer-container-right"
          backdropClassName="navigation-drawer-backdrop"
          placement="right"

        >
          <Drawer.Body className="" 
          >
            <div>
              <Sidenav 
                style={{borderRadius: "0 0 0 20px"}}
                defaultOpenKeys={["3", "4"]}>
                <Sidenav.Body
                  className="side-nav-right"
                  >{renderNavItemsRight(true)}</Sidenav.Body>
              </Sidenav>
            </div>
          </Drawer.Body>
        </Drawer>
      ):null}
      </>
    );
  };

  const handleLogout = () => {
    setModalData({
      title: "Bạn chắc chắn muốn đăng xuất chứ?",
      content: `Nhấn "chắc chắn" đồng nghĩa với việc tài khoản của bạn sẽ được đăng xuất khỏi hệ thống.`,
      isLogout: true,
    });
    toggleShowModal(true);
  };

  useEffect(() => {
    setPageLoaded(true);
  }, []);

  const isMobile = screenSize.isSmallerThan.md;

  // Xử lý sự kiện cuộn trang
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Thêm sự kiện lắng nghe cuộn trang
    window.addEventListener("scroll", handleScroll);

    // Dọn dẹp sự kiện khi component bị hủy
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      <Navbar className={`navbar ${isScrolled ? "scrolled" : ""} shadow-sm h-8`}>
        <div className="container d-flex justify-between">
          {isMobile && (
            <Nav className="d-inline d-lg-none">
              <Nav.Item onClick={toggleShowMobileMenuLeft}>
                <MenuIcon style={{ top: "2px", position: "relative" }} />
              </Nav.Item>
            </Nav>
          )}
          <div className="container d-flex container-nav" style={{gap: '100px'}}>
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
            {!isMobile && renderNavItemsLeft()}
          </div>


          <Nav pullRight>
            {pageLoaded && (
              <>
                {isLoggedIn ? (
                  isMobile ? (
                    <Nav className="d-inline d-lg-none">
                      <Nav.Item onClick={toggleShowMobileMenuRight}>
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
                      </Nav.Item>
                    </Nav>
                  ) : (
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
                  )
                ) : (
                  <Nav.Item
                    as={NavLink}
                    onClick={toggleShowMobileMenuRight}
                    href={`/authen/sign-in?redirectUrl=${pathname}`}
                    className="nav-item-login"
                  >
                    <div
                      className="bg-white d-flex align-items-center justify-content-center avatar"
                      style={{ width: "50px", height: "50px", borderRadius: "50%" }}
                    >
                      <AdminIcon className="avatar-icon" style={{ width: "50px", height: "30px" }} />
                    </div>
                  </Nav.Item>
                )}
              </>
            )}
          </Nav>

        </div>
      </Navbar>
      {isMobile && renderMobileDrawerLeft()}
      {isMobile && renderMobileDrawerRight()}


      {/* Modal - unchanged */}
      <CustomModal
        isShow={showModal}
        {...modalData}
        backdrop="static"
        handleCancel={toggleShowModal}
      />
    </>
  );
}

export default NavigationBar;
