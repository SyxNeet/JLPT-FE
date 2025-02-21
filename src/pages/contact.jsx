import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import PageContainer from "@/components/common/PageContainer";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import Image from "next/image";
import { Col, Row } from "rsuite";
import useLocale from "@/hooks/useLocale";
import {Button} from "rsuite"
export async function getStaticProps({ locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales(localeItems.contact)
  );

  return {
    props: {
      ...translation,
    },
  };
}

function ContactUsPage() {

  const { t: tContact } = useLocale(localeItems.contact);
  return (
    <PageContainer
      metaData={{
        title: "Contact us",
        isFollow: true,
      }}
    >
       <section className="py-3 py-md-5">
      <div className="container">
        <div className="row gy-3 gy-md-4 gy-lg-0 align-items-lg-center">
          {/* Image Section */}
          <div className="col-12 col-lg-6">
            <img
              className="img-fluid rounded"
              loading="lazy"
              src="/images/about-us/key-success.svg"
              alt="About Us"
            />
          </div>

          {/* Content Section */}
          <div className="col-12 col-lg-6">
            <div className="row justify-content-xl-center">
              <div className="col-12 col-xl-10">
                <h2 className="mb-3">Vì sao chọn chúng tôi?</h2>
                <p className="lead fs-4 mb-3 mb-xl-5">
                Với nhiều năm kinh nghiệm và hiểu biết sâu sắc về ngành, chúng tôi có thành tích thành công đã được chứng minh
                và không ngừng nỗ lực để luôn đi đầu.
                </p>

                {/* List of Benefits */}
                {[
                  "Hệ thống giao diện thân thiện, dễ sử dụng",
                  "Giúp các bạn đạt được chứng chỉ JLPT một cách dễ dàng",
                  "Cung cấp hàng ngàn đề thi miễn phí"
                ].map((text, index) => (
                  <div className="d-flex align-items-center mb-3" key={index}>
                    <div className="me-3 text-primary">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="28"
                        height="28"
                        fill="currentColor"
                        className="bi bi-check-circle-fill"
                        viewBox="0 0 16 16"
                      >
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z" />
                      </svg>
                    </div>
                    <div>
                      <p className="fs-5 m-0">{text}</p>
                    </div>
                  </div>
                ))}        
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </PageContainer>
  );
}

export default ContactUsPage;


