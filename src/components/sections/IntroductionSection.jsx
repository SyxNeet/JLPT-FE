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
    <section className=" intro-section" style={{marginTop: '100px'}}>
      <div className="container d-flex py-5  py-md-4">
        <Row>
          <Col
            className="d-flex flex-column text-muted h-100 justify-content-center"
          >
            <h2 className="text-white">Nền tảng</h2>
            <h1 className="text-white" style={{fontWeight: 700}}>Giải đề và Ôn tập thi JLPT</h1>
            <h2 className=" text-white"><b>100+</b> đề thi chuẩn <b>JESS</b> các năm từ <b>N5-N1</b></h2>
            <div className="mt-3">
              <Button
                as={NavLink}
                href="/courses"
                size="lg"
                appearance="primary"
                className="rounded-pill w-fit-content px-2 py-2 border-3 d-flex justify-between gap-3 font-normal"
                style={{border: '1px solid white', fontSize: '30px'}}
              >
                {tButton("Tìm đề thi ngay!")}
                <div className="bg-white d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px', borderRadius: '50%'}}>
                  <ArrowRightLineIcon style={{ color: 'black', width:'50px', height: '30px' }} />
                </div>
              </Button>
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
