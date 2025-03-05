import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import PageContainer from "@/components/common/PageContainer";
import Image from "next/image";
import React from "react";
import { Col, Row } from "rsuite";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { useBodyClass } from "@/hooks/useBodyClass";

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
      <div 
        className="position-relative" 
        style={{
          height: "600px", 
          overflow: "hidden"
        }}
      >
        {/* Background image */}
        <Image
          src="/images/about-us/background.png"
          fill
          alt="Background"
          style={{
            objectFit: "cover",
            objectPosition: "center"
          }}
        />
        
        {/* Gradient overlay - updated with reduced density */}
        <div 
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background: "linear-gradient(90.2deg, rgba(0, 177, 79, 0.7) 20.1%, rgba(0, 177, 79, 0.3) 74.91%, rgba(0, 177, 79, 0) 99.82%)",
            zIndex: 1
          }}
        ></div>
        
        {/* Optional: Content to display on top of the gradient */}
        <div 
          className="position-absolute top-50 start-50 translate-middle text-white text-center"
          style={{
            zIndex: 2,
            width: "80%"
          }}
        >
        </div>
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
              <h2 className="text-uppercase py-4">Trang web luyện thi JLPT
              </h2>
              <p>Xuất phát từ những khó khăn thực tế trong quá trình ôn thi JLPT, chúng tôi thấu hiểu những thách thức mà người học phải đối mặt. Với mong muốn mang đến một giải pháp tối ưu, trang web này được xây dựng để cung cấp nguồn đề thi phong phú, giúp bạn luyện tập một cách hiệu quả và tiết kiệm thời gian nhất.
              </p>
            </div>
          </Col>
        </Row>
        <Row className="d-flex flex-wrap align-items-center py-5 ">
          <Col xs={24} md={12}>
            <div className="d-flex justify-start align-items-start flex-column pb-3">
              <h2 className="text-uppercase py-4">Vì sao chọn chúng tôi? </h2>
              <p>
                <span className="fw-500">📜 Kho đề thi phong phú – Cung cấp đề thi chính thức các năm từ năm 2010 với tất cả các cấp độ theo chuẩn JEES của Nhật Bản.</span>
              </p>
              <p>
                <span className="fw-500">✏️ Memo ngay trên trang thi – Ghi chú nhanh, không cần mở ứng dụng khác.
                </span>
              </p>
              <p>
                <span className="fw-500">📖 Tra từ điển nhanh chóng – Tra cứu ngay trong đề, tiết kiệm thời gian.

                </span>
              </p>
              <p>
                <span className="fw-500">🖥️ Giao diện dễ sử dụng – Thiết kế thân thiện, giúp bạn tập trung ôn luyện.
                </span>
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
              <h2 className="text-uppercase py-4">Tầm nhìn tương lai
              </h2>
              <p>Chúng tôi hướng đến trở thành nền tảng ôn luyện JLPT hàng đầu, nơi người học không chỉ có thể tự rèn luyện mà còn được kết nối với cộng đồng cùng chí hướng. Trong thời gian tới, chúng tôi sẽ ra mắt tính năng học nhóm trực tuyến, cho phép người dùng tham gia thảo luận, gọi điện, cùng nhau giải đáp thắc mắc và chia sẻ kinh nghiệm làm bài. Bên cạnh đó, chúng tôi cũng sẽ liên tục cập nhật các tài liệu bổ trợ hữu ích, giúp bạn có lộ trình ôn tập khoa học và đạt kết quả tốt nhất trong kỳ thi JLPT.
              </p>
            </div>
          </Col>
        </Row>

        <Row className="d-flex flex-wrap align-items-center py-5 ">
          <Col xs={24} md={12}>
            <div className="d-flex justify-start align-items-start flex-column pb-3">
              <h2 className="text-uppercase py-4">Hãy tham gia ngay!</h2>
              <p>
                <span className="fw-500">📌 <a href="/authen/sign-up">Đăng ký tài khoản</a> và trải nghiệm ngay hôm nay! giúp bạn chinh phục kỳ thi JLPT dễ dàng hơn. 🚀</span>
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
            <h2 className="text-center text-uppercase mb-4">
            Liên hệ với chúng tôi!
            </h2>
            <p>SĐT: 0973 189 239</p>
            <a href="mailto:khodethijlpt@gmail.com" target="_blank" rel="noopener noreferrer" className="">
              <p>Email: khodethijlpt@gmail.com</p>
            </a>
           </Col>
        </Row>
      </div>
    </PageContainer>
  );
}

export default AboutUsPage;
