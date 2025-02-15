import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import PageContainer from "@/components/common/PageContainer";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import Image from "next/image";
import { Col, Row } from "rsuite";
import useLocale from "@/hooks/useLocale";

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
      <div className="bg-gradient-1 py-5 d-flex justify-content-center align-items-center flex-wrap gap-4">
        <div className="my-5 d-flex justify-content-center flex-column align-items-center text-uppercase text-light">
          <h1>X-Mentor</h1>
          <h5>Your future&apos;s navigator</h5>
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
      <div className="container pt-2">
        <Row className="d-flex flex-wrap align-items-center my-4 flex-md-row">
          <Col xs={24} md={14}>
            <div className="px-4 my-4">
              <p style={{ color: "red" }}>{tContact("contact_title")}</p>
              <h3 style={{ color: "#2b3990" }}>
              {tContact("have_question")}
              </h3>
              <p>
                {tContact("have_question_info")}
              </p>
              <ContactForm></ContactForm>
            </div>
          </Col>
          <Col xs={24} md={10}>
            <ContactInfo />
          </Col>
        </Row>
      </div>
    </PageContainer>
  );
}

export default ContactUsPage;
