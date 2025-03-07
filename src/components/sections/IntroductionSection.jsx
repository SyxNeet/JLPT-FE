import Image from "next/image";
import React from "react";
import { Button, Col, Row, Stack } from "rsuite";
import NavLink from "../Navigation/NavLink";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";
import ArrowRightLineIcon from '@rsuite/icons/ArrowRightLine';

function IntroductionSection() {
  const { t: tButton } = useTranslation(localeItems.button);
  const { t: tHome } = useTranslation(localeItems.home);

  return (
    <section className="intro-section" style={{ marginTop: "100px" }}>
      <div
        className="container d-flex py-3 py-md-4"
        style={{ maxWidth: "1200px" }}
      >
        <Row>
          <Col className="d-flex flex-column text-muted h-100 justify-content-center">
            <h2
              className="text-white"
              style={{
                fontWeight: "400",
                fontSize: "40px",
                lineHeight: "31.64px",
                letterSpacing: "0%",
              }}
            >
              Nền tảng
            </h2>
            <span className="intro-text-large">Giải đề và Ôn tập thi JLPT</span>
            <span className="intro-text-medium">
              <span style={{ fontWeight: "700" }}>100+</span> đề thi chuẩn{" "}
              <span style={{ fontWeight: "700" }}>JESS</span> các năm từ{" "}
              <b>N5-N1</b>
            </span>
            <span className="intro-text-small">
              Hãy khám phá và nâng cao kỹ năng tiếng Nhật của bạn ngay hôm nay!
            </span>

            {/* Image Section */}
            <div className="container-slider">
              <img
                className="banner-image-home"
                src="/images/background_home2.jpeg"
                alt="Payment"
                loading="lazy"
              />
              <div className="mt-3">
                <Button
                  as={NavLink}
                  href="/courses"
                  size="lg"
                  appearance="primary"
                  className="rounded-pill w-fit-content px-2 py-2 border-3 d-flex justify-content-between gap-3 font-normal custom-button"
                >
                  <span className="button-text-large">Tìm đề thi ngay!</span>
                  <div className="button-icon">
                    <ArrowRightLineIcon
                      style={{ width: "50px", height: "30px" }}
                    />
                  </div>
                </Button>
              </div>
            </div>
          </Col>
          {/* <Col xs={24} md={12}>
            <Stack className="d-none d-md-flex" justifyContent="flex-end">
              <Image
                width={360}
                height={360}
                src="/images/sections/introduction.svg"
                alt="ITLab"
                className="intro-img"
              />
            </Stack>
          </Col> */}
        </Row>
      </div>
    </section>
  );
}

export default IntroductionSection;
