import React from "react";
import { Container, Row, Col } from "rsuite";
import ScrollToTopButton from "../common/ScrollToTopButton";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";

function Footer({ isHomePage }) {
  const { t: tFooter } = useTranslation(localeItems.footer);
  
  const footerStyle = isHomePage ? {
    background: 'linear-gradient(90.06deg, #00B14F 0.05%, rgba(0, 177, 79, 0.5) 99.95%) !important',
    color: '#fff'
  } : {
    background: '#fff'
  };

  return (
    <footer className="footer-container">
      <div className="text-center py-2 text-14" style={footerStyle}>
        <Container>
          <Row>
            <Col xs={24}>
              <p className="mb-0">
                &copy; {new Date().getFullYear()} {tFooter("copyright")}
              </p>
            </Col>
          </Row>
        </Container>
      </div>
      <ScrollToTopButton />
    </footer>
  );
}

export default Footer;
