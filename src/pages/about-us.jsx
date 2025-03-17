import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import PageContainer from "@/components/common/PageContainer";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { Col, Row, Container } from "rsuite";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { useBodyClass } from "@/hooks/useBodyClass";
import { useScreenSize } from "@/contexts/ScreenSizeContext";

export async function getStaticProps({ locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales(localeItems.aboutUs)
  );

  return {
    props: {
      ...translation,
    },
  };
}

function ContentSectionLeft({ title, content, backgroundClass, id }) {
  return (
    <div 
      id={id} 
      className={`section ${backgroundClass}`}
      style={{ 
        width: "100%", 
        scrollSnapAlign: "start",
        display: "flex",
      }}
    >
      <Row className="d-flex flex-wrap align-items-center flex-column-reverse flex-md-row container">
        <Col xs={24} md={12} className="content-container" style={{width: "450px"}}>
          <p className="text-uppercase py-3 title-section">{title}</p>
          <div className="text-justify text-section">{content}</div>
        </Col>
        <Col xs={24} md={12}>
        </Col>
      </Row>
    </div>
  );
}

function ContentSectionRight({ title, content, backgroundClass, id }) {
  return (
    <div 
      id={id} 
      className={`section ${backgroundClass}`}
      style={{ 
        width: "100%", 
        scrollSnapAlign: "start",
        display: "flex",
      }}
    >
      <Row className="d-flex flex-wrap align-items-center flex-column-reverse flex-md-row container">
        <Col xs={24} md={12}>
        </Col>
        <Col xs={24} md={12} className="content-container d-flex flex-column align-items-center justify-content-center" >
          <p className="text-uppercase py-3 title-section">{title}</p>
          <div className="text-justify text-section">{content}</div>
        </Col>
      </Row>
    </div>
  );
}

function AboutUsPage() {
  const { t: tAboutUs } = useLocale(localeItems.aboutUs);
  const [currentSection, setCurrentSection] = useState(0);
  const containerRef = useRef(null);
  const sections = ["section1", "section2", "section3", "section4"];
  const isScrollingRef = useRef(false); // Use ref to maintain state across renders
  
  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;
  useBodyClass(isMobile ? "background-result" : "");

  useEffect(() => {
    const container = containerRef.current;
    let touchStartY = 0;

    // Add visible class to all sections immediately on mobile
    const initializeSections = () => {
      sections.forEach((sectionId) => {
        const sectionElement = document.getElementById(sectionId);
        if (sectionElement) {
          const titleSection = sectionElement.querySelector('.title-section');
          const textSection = sectionElement.querySelector('.text-section');
          titleSection?.classList.add('visible');
          textSection?.classList.add('visible');
        }
      });
    };

    // Only initialize section scrolling for desktop
    if (isMobile) {
      initializeSections();
      return; // Exit early for mobile devices
    }

    // Add visible class to the first section's title and text elements on mount
    const firstSectionElement = document.getElementById(sections[0]);
    if (firstSectionElement) {
      const firstTitleSection = firstSectionElement.querySelector('.title-section');
      const firstTextSection = firstSectionElement.querySelector('.text-section');
      firstTitleSection?.classList.add('visible');
      firstTextSection?.classList.add('visible');
    }

    const goToSection = (index) => {
      // Make sure we're staying within bounds
      if (index < 0) index = 0;
      if (index >= sections.length) index = sections.length - 1;
      
      // Only proceed if we're not already scrolling and moving to a different section
      if (!isScrollingRef.current && currentSection !== index) {
        isScrollingRef.current = true;
        setCurrentSection(index);
        
        // Scroll to the section
        const sectionElement = document.getElementById(sections[index]);
        sectionElement?.scrollIntoView({
          behavior: "smooth"
        });
        
        // Add visible class to the title and text sections
        const titleSection = sectionElement.querySelector('.title-section');
        const textSection = sectionElement.querySelector('.text-section');
        titleSection.classList.add('visible');
        textSection.classList.add('visible');
        
        // Remove visible class from other sections
        sections.forEach((sectionId, idx) => {
          if (idx !== index) {
            const otherSectionElement = document.getElementById(sectionId);
            const otherTitleSection = otherSectionElement.querySelector('.title-section');
            const otherTextSection = otherSectionElement.querySelector('.text-section');
            otherTitleSection.classList.remove('visible');
            otherTextSection.classList.remove('visible');
          }
        });

        // Reset scrolling lock after 1 second (long enough for animation)
        setTimeout(() => {
          isScrollingRef.current = false;
        }, 1000);
      }
    };
    
    const handleWheel = (e) => {
      if (isMobile) return; // Skip for mobile
      e.preventDefault();
      
      if (!isScrollingRef.current) {
        const direction = e.deltaY > 0 ? 1 : -1;
        goToSection(currentSection + direction);
      }
    };
    
    const handleTouchStart = (e) => {
      if (isMobile) return; // Skip for mobile
      touchStartY = e.touches[0].clientY;
    };
    
    const handleTouchEnd = (e) => {
      if (isMobile || isScrollingRef.current) return; // Skip for mobile
      
      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY - touchEndY;
      
      if (Math.abs(diff) > 50) { // Minimum swipe distance
        // Only move one section at a time
        const direction = diff > 0 ? 1 : -1;
        goToSection(currentSection + direction);
      }
    };
    
    const handleKeyDown = (e) => {
      if (isMobile || isScrollingRef.current) return; // Skip for mobile
      
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goToSection(currentSection + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goToSection(currentSection - 1);
      }
    };
    
    // Add event listeners only for desktop
    if (container && !isMobile) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      container.addEventListener("touchstart", handleTouchStart);
      container.addEventListener("touchend", handleTouchEnd);
      window.addEventListener("keydown", handleKeyDown);
    }
    
    // Cleanup
    return () => {
      if (container) {
        container.removeEventListener("wheel", handleWheel);
        container.removeEventListener("touchstart", handleTouchStart);
        container.removeEventListener("touchend", handleTouchEnd);
        window.removeEventListener("keydown", handleKeyDown);
      }
    };
  }, [currentSection, isMobile]); // Add isMobile to dependencies

  // Update the container styles based on mobile state
  return (
    <PageContainer
      metaData={{
        title: tAboutUs("meta_title"),
      }}
    >
      <div
        ref={containerRef}
        style={{
          overflow: isMobile ? "auto" : "hidden",
          position: "relative",
        }}
      >
        <ContentSectionLeft
          id="section1"
          title="Chúng tôi là Khodethi JLPT"
          content={
            <>
              <p style={{ textIndent: "50px" }}>
                Xuất phát từ những khó khăn thực tế trong quá trình{" "}
                <b>giải đề thi JLPT</b>, chúng tôi thấu hiểu những thách thức mà
                người học phải đối mặt. Với mong muốn mang đến một giải pháp tối
                ưu, trang web này được xây dựng để cung cấp nguồn đề thi phong
                phú, giúp bạn luyện tập một cách hiệu quả và tiết kiệm thời gian
                nhất.
              </p>
            </>
          }
          backgroundClass="background1"
        />

        <ContentSectionRight
          id="section2"
          title="Vì sao chọn Khodethi JLPT"
          content={
            <>
              <p>
                📜 <b>Kho đề thi phong phú</b> – Cung cấp đề thi chính thức các
                năm từ năm 2010 với tất cả các cấp độ theo chuẩn JEES của Nhật
                Bản.
              </p>
              <p>
                ✏️ <b>Memo ngay trên trang thi</b> – Ghi chú nhanh, không cần mở
                ứng dụng khác.
              </p>
              <p>
                📖 <b>Tra từ điển nhanh chóng</b> – Tra cứu ngay trong đề, tiết
                kiệm thời gian.
              </p>
              <p>
                🖥️ <b>Giao diện dễ sử dụng</b> – Thiết kế thân thiện, giúp bạn
                tập trung ôn luyện.
              </p>
            </>
          }
          backgroundClass="background2"
        />

        <ContentSectionLeft
          id="section3"
          title="Tầm nhìn tương lai"
          content={
            <>
              <p style={{ textIndent: "50px" }}>
                Chúng tôi hướng đến trở thành nền tảng giải đề / ôn, luyện JLPT
                hàng đầu, nơi người học không chỉ có thể tự rèn luyện mà còn
                được kết nối với cộng đồng cùng chí hướng.{" "}
              </p>
              <p style={{ textIndent: "50px" }}>
                Trong thời gian tới, chúng tôi sẽ ra mắt tính năng học nhóm trực
                tuyến, cho phép người dùng tham gia thảo luận, gọi điện, cùng
                nhau giải đáp thắc mắc và chia sẻ kinh nghiệm làm bài. Bên cạnh
                đó, chúng tôi cũng sẽ liên tục cập nhật các tài liệu bổ trợ hữu
                ích, giúp bạn có lộ trình ôn tập khoa học và đạt kết quả tốt
                nhất trong kỳ thi JLPT.
              </p>
            </>
          }
          backgroundClass="background3"
        />

        <ContentSectionRight
          id="section4"
          title="Liên hệ với chúng tôi"
          content={
            <>
              <p style={{ textIndent: "50px" }}>
                📌{" "}
                <a className="text-white" href="/authen/sign-in">
                  Đăng ký tài khoản
                </a>{" "}
                và trải nghiệm ngay hôm nay! giúp bạn chinh phục kỳ thi JLPT dễ
                dàng hơn. 🚀
              </p>
              <p className="d-flex justify-content-center align-items-center gap-4">
                <a href="#" target="_blank" rel="noopener noreferrer">
                  <img
                    style={{ width: "70px", height: "70px" }}
                    loading="lazy"
                    src="/images/facebook.png"
                    alt="Facebook"
                  />
                </a>
                <a href="#" target="_blank" rel="noopener noreferrer">
                  <img
                    style={{ width: "70px", height: "70px" }}
                    loading="lazy"
                    src="/images/tiktok.png"
                    alt="Zalo"
                  />
                </a>
                <a
                  href="https://m.me/553002184569664"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    style={{ width: "70px" }}
                    loading="lazy"
                    src="/images/messenger.png"
                    alt="Messenger"
                  />
                </a>
                <a
                  href="mailto:khodethijlpt@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    style={{ width: "70px" }}
                    loading="lazy"
                    src="/images/mail.png"
                    alt="Mail"
                  />
                </a>
              </p>
            </>
          }
          backgroundClass="background4"
        />

        {/* Only show navigation dots on desktop */}
        {!isMobile && (
          <div
            style={{
              position: "fixed",
              right: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              zIndex: 10,
            }}
          >
            {sections.map((sectionId, index) => (
              <div
                key={index}
                onClick={() => {
                  if (!isScrollingRef.current) {
                    isScrollingRef.current = true;
                    setCurrentSection(index);
                    document.getElementById(sections[index])?.scrollIntoView({
                      behavior: "smooth",
                    });
                    setTimeout(() => {
                      isScrollingRef.current = false;
                    }, 3000);
                  }
                }}
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background:
                    currentSection === index ? "#fff" : "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default AboutUsPage;
