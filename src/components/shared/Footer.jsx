import React from "react";
import NavLink from "../Navigation/NavLink";
import { Button, Col, Input, Row, Stack } from "rsuite";
import ScrollToTopButton from "../common/ScrollToTopButton";
import { useTranslation } from "next-i18next";
import { localeItems } from "@/config/localeConfig";

function Footer() {
  const { t: tCommon } = useTranslation(localeItems.common);
  const { t: tHeader } = useTranslation(localeItems.header);
  const { t: tFooter } = useTranslation(localeItems.footer);
  const { t: tButton } = useTranslation(localeItems.button);

  return (
    <footer className="bg-light">
      <div className="container py-5">
        <Row>
          <Col lg={8} sm={24}>
            <h5>{tCommon("x_mentor_academy")}</h5>
            <p>Truy cập các bài kiểm tra thực hành với chứng chỉ Nhật Bản. Học tập và thực hành theo tốc độ ưa thích của bạn bằng cách sử dụng nội dung độc quyền của chúng tôi. Hãy nâng cao kỹ năng của bạn ngay hôm nay để mở đường cho một tương lai hứa hẹn hơn.</p>
          </Col>
          <Col lgPush={1} lg={7} sm={10}>
            <h5>{tFooter("navigation")}</h5>

            <ul className="list-unstyled">
              <li>
                <NavLink href="/">{tHeader("home")}</NavLink>
              </li>
              <li>
                <NavLink href="/courses">{tHeader("Blog")}</NavLink>
              </li>
              <li>
                {/* <NavLink href="/sources">{tHeader("share_source")}</NavLink> */}
              </li>
              <li>
                {/* <NavLink href="/about-us">{tHeader("about_us")}</NavLink> */}
              </li>
            </ul>
          </Col>
          <Col lg={8} sm={12} smPush={2} lgPush={0}>
            <h5>{tHeader("contact_us")}</h5>
            <p>{tFooter("contact_sub_title")}</p>
            <Stack spacing={10}>
              <Input
                id="newsletter1"
                type="email"
                placeholder={tFooter("contact_place_holder")}
              />
              <Button appearance="primary">{tButton("send")}</Button>
            </Stack>
          </Col>
        </Row>
      </div>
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
