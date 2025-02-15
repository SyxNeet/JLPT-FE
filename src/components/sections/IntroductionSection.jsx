import Image from "next/image";
import React from "react";
import { Button, Col, Row, Stack } from "rsuite";
import NavLink from "../Navigation/NavLink";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";

function IntroductionSection() {
  const { t: tButton } = useTranslation(localeItems.button);
  const { t: tHome } = useTranslation(localeItems.home);

  return (
    <section className="intro-section">
      <div className="container d-flex py-5 py-md-4">
        <Row>
          <Col
            xs={24}
            md={12}
            className="d-flex flex-column text-muted h-100 justify-content-center"
          >
            <h1>{tHome("heading")}</h1>
            <p className="my-3 text-18">{tHome("main_description")}</p>
            <div className="mt-3">
              <Button
                as={NavLink}
                href="/courses"
                size="lg"
                appearance="primary"
                className="rounded-pill px-4 w-fit-content px-4 py-3 text-18 border-3"
              >
                {tButton("find_your_courses")}
              </Button>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <Stack className="d-none d-md-flex" justifyContent="flex-end">
              <Image
                width={360}
                height={360}
                src="/images/sections/introduction.svg"
                alt="ITLab"
                className="intro-img"
              />
            </Stack>
          </Col>
        </Row>
      </div>
    </section>
  );
}

export default IntroductionSection;
