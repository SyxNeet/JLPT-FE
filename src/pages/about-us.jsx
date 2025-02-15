import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import PageContainer from "@/components/common/PageContainer";
import Image from "next/image";
import React from "react";
import { Col, Row } from "rsuite";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";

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

function AboutUsPage() {
  const { t: tAboutUs } = useLocale(localeItems.aboutUs);
  return (
    <PageContainer
      metaData={{
        title: tAboutUs("meta_title"),
      }}
    >
      <div className="bg-gradient-1 py-5 d-flex justify-content-center align-items-center flex-wrap gap-4">
        <div className="my-5 d-flex justify-content-center flex-column align-items-center text-uppercase text-light">
          <h1>{tAboutUs("heading")}</h1>
          <h5>{tAboutUs("slogan")}</h5>
        </div>
        <Image
          src="/images/about-us/key-success.svg"
          width={360}
          height={360}
          alt="Mission"
          style={{
            width: "auto",
          }}
        />
        <div></div>
      </div>
      <div className="container my-5 pt-2">
        <Row className="d-flex flex-wrap align-items-center my-4 flex-column-reverse flex-md-row">
          <Col xs={24} md={12}>
            <div className="d-flex justify-content-center">
              <Image
                src="/images/about-us/mission.svg"
                width={320}
                height={320}
                alt="Mission"
                style={{
                  width: "auto",
                }}
              />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div className="d-flex justify-content-center align-items-center flex-column">
              <h2 className="text-uppercase">{tAboutUs("our_mission")}</h2>
              <p>{tAboutUs("misson_description")}</p>
            </div>
          </Col>
        </Row>
        <Row className="d-flex flex-wrap align-items-center py-5 ">
          <Col xs={24} md={12}>
            <div className="d-flex justify-content-center align-items-center flex-column pb-3">
              <h2 className="text-uppercase">{tAboutUs("what_we_offer")}</h2>
              <p>
                <span className="fw-500">{tAboutUs("exam_practice")}</span>{" "}
                {tAboutUs("exam_description")}
              </p>
              <p>
                <span className="fw-500">{tAboutUs("friendly_platform")}</span>{" "}
                {tAboutUs("friendly_platform_description")}
              </p>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div className="d-flex justify-content-center">
              <Image
                src="/images/about-us/tools.svg"
                width={320}
                height={320}
                alt="Mission"
                style={{
                  width: "auto",
                }}
              />
            </div>
          </Col>
        </Row>
        <Row className="pt-3">
          <Col xs={24} mdOffset={3} md={18} lgOffset={4} lg={16}>
            <h2 className="text-center text-uppercase">
              {tAboutUs("get_in_touch")}
            </h2>
            <p>{tAboutUs("contact_description_one")}</p>
            <p>{tAboutUs("contact_description_two")}</p>
          </Col>
        </Row>
      </div>
    </PageContainer>
  );
}

export default AboutUsPage;
