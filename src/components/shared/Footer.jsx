import React from "react";
import ScrollToTopButton from "../common/ScrollToTopButton";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";

function Footer() {
  const { t: tFooter } = useTranslation(localeItems.footer);

  return (
    <footer className="footer-container">
      <div className="bg-white text-center py-2 text-14">
        <div className="container">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} {tFooter("copyright")}
          </p>
        </div>
      </div>
      <ScrollToTopButton />
    </footer>
  );
}

export default Footer;
