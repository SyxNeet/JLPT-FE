import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import PageContainer from "@/components/common/PageContainer";
import React, { useState, useRef, useEffect } from "react";
import useLocale from "@/hooks/useLocale";
import { Button } from "rsuite";
import { localeItems, combineListLocales } from "@/config/localeConfig"; 
import Breadcrumb, { breadcrumbItems } from "@/components/Navigation/Breadcrumb";
import { useRouter } from "next/router";
import { FaRegCopy } from "react-icons/fa";
import { authService } from "@/services";

const breadcrumbs = [
  {
    name: breadcrumbItems.home,
    url: "/",
    isActive: false,
  },
  {
    name: breadcrumbItems.payment,
    url: "/payment",
    isActive: true,
  },
  {
    name: breadcrumbItems.payment_detail,
    url: "/payment-detail",
    isActive: true,
  },
];

export async function getServerSideProps({ req, locale, query }) {
  
  const user = await authService.getUserInfo({
    headers: req.headers,
  });

  const page = parseInt(query.page) || 1;

  let order_user = []
  const translation = await serverSideTranslations(
    locale,
    combineListLocales("home", localeItems.profile)
  );
  // console.log(user)
  if (!user?._id) {
    return {
      redirect: {
        destination: "/authen/sign-in",
      },
    };
  }

  return {
    props: { ...translation, user, order_user },
  };
}

function PaymentPage({user}) {
  const router = useRouter();
  const { package: selectedPackage, price } = router.query;

  const [paymentMethod, setPaymentMethod] = useState("Chuyển khoản NH Việt Nam");
  const exchangeRate = 170;
  const packagePrices = {
    "Gói T7": 835,
    "Gói T7+12": 1335,
    "Gói Trọn Đời": 1835,
  };

  const finalPrice = packagePrices[selectedPackage] * exchangeRate * 0.95;

  const { t: tContact } = useLocale(localeItems.contact);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert(`Đã sao chép: ${text}`);
  };

  return (
    <PageContainer
      metaData={{
        title: "Contact us",
        isFollow: true,
      }}
    >
      <section className="p-3">
        <div className="container mt-5">
          <Breadcrumb items={breadcrumbs} />
          <div className="d-flex flex-column gap-3">

            <h2 style={{color: "#00B14F", textAlign: "center"}}>Thông tin chuyển khoản</h2>

            <div className="d-flex justify-content-center">
              <div className="container-payment d-flex justify-content-between p-4">
                <div className="order-details">
                  <p><strong>Ngân hàng</strong></p>
                  <p><strong>Chủ ngân hàng</strong></p>
                  <p><strong>Số tài khoản</strong></p>
                  <p><strong>Chi nhánh</strong></p>
                </div>
                <div className="order-details">
                  <p className="d-flex justify-content-between">
                    Vietinbank
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Vietinbank")} />
                  </p>
                  <p className="d-flex justify-content-between">
                    Nguyễn Xuân Minh
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Nguyễn Xuân Minh")} />
                  </p>
                  <p className="d-flex justify-content-between">
                    101002515670
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("101002515670")} />
                  </p>
                  <p className="d-flex justify-content-between">
                    Thủ Đức
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Thủ Đức")} />
                  </p>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-center">
              <div className="container-payment p-4">
                <div className="order-details">
                  <p className="d-flex justify-content-between"><strong>Gói đăng ký</strong> {selectedPackage}</p>
                  <p className="d-flex justify-content-between"><strong>Thành tiền</strong> <b>{finalPrice.toLocaleString("vi-VN")} VNĐ</b> </p>
                  <p className="d-flex justify-content-between"><strong>Nội dung chuyển khoản</strong> {user.name}</p>
                </div>

              </div>
            </div>
            <div className=" d-flex justify-content-center" >
              <div style={{maxWidth: "450px", textAlign: "justify"}}>
                Gửi ảnh chụp màn hình chuyển khoản thành công qua các kênh bên dưới, để chúng tôi hỗ trợ kích hoạt tài khoản ngay cho bạn!
              </div>
            </div>

            <div className="d-flex justify-content-center align-items-center gap-4">
              <img
                className="banner-image"
                style={{ width: "70px" }}
                loading="lazy"
                src="/images/messenger.png"
                alt="Payment"
              />
              <img
                className="banner-image"
                style={{ width: "50px", height: "50px" }}
                loading="lazy"
                src="/images/zalo.png"
                alt="Payment"
              />
              <img
                className="banner-image"
                style={{ width: "70px" }}
                loading="lazy"
                src="/images/mail.png"
                alt="Payment"
              />
            </div>


            <div className="d-flex justify-content-center gap-4">
              <Button appearance="primary" style={{ marginTop: "20px" }} onClick={() => router.back()}>
                Quay lại
              </Button>
              <Button appearance="primary" style={{ marginTop: "20px" }} onClick={() => router.push("/")}>
                Hoàn tất
              </Button>
            </div>

          </div>
        </div>
      </section>
    </PageContainer>
  );
}

export default PaymentPage;
