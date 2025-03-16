import React from "react";
import { Container, Row, Col } from "rsuite";
import ScrollToTopButton from "../common/ScrollToTopButton";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";

function Footer({ isHomePage, isAboutUsPage }) {
  const { t: tFooter } = useTranslation(localeItems.footer);

  return (
    <footer
      className={`footer-container ${isHomePage ? "footer-homepage" : "footer-default"}`}
      style={
        !isAboutUsPage
          ? { marginTop: "-10px" }
          : { background: "rgba(0, 177, 79, 1)", color: "#fff" }
      }
    >
      <div className="text-center py-2 text-14">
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
