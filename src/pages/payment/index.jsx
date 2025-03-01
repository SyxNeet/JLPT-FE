import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import PageContainer from "@/components/common/PageContainer";
import { useState } from "react";
import useLocale from "@/hooks/useLocale";
import { Button } from "rsuite";
import { localeItems, combineListLocales } from "@/config/localeConfig"; 
import Breadcrumb, { breadcrumbItems } from "@/components/Navigation/Breadcrumb";
import { useRouter } from "next/router";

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
];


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

function PaymentPage() {
  const router = useRouter();

  const handlePayment = () => {
    router.push({
      pathname: "/payment/payment-detail",
      query: {
        package: selectedPackage,
        price: finalPrice.toLocaleString("vi-VN"),
      },
    });
  };
  const [selectedPackage, setSelectedPackage] = useState("Gói Trọn Đời");
  const [paymentMethod, setPaymentMethod] = useState("Chuyển khoản NH Việt Nam");
  const exchangeRate = 170;
  const packagePrices = {
    "Gói T7": 835,
    "Gói T7+12": 1335,
    "Gói Trọn Đời": 1835,
  };

  const finalPrice = packagePrices[selectedPackage] * exchangeRate * 0.95;

  const { t: tContact } = useLocale(localeItems.contact);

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
            <div className="container-banner">
              <div className="d-flex flex-column">
                {/* Image Section */}
                <img
                  className="banner-image"
                  style={{ borderRadius: "20px 20px 0 0" }}
                  loading="lazy"
                  src="./images/banner-payment.png"
                  alt="Payment"
                />

                {/* Content Section */}
                <div className="source-list-grid gap-5 p-5 px-9">
                  {/* Gói T7 */}
                  <div
                    className={`d-flex flex-column card-payment-1 p-4 ${selectedPackage === "Gói T7" ? "selected" : ""}`}
                    onClick={() => setSelectedPackage("Gói T7")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details">
                      <p><strong>Gói T7</strong></p>
                      <h3 style={{ color: "rgba(62, 103, 214, 1)"}}><strong>JP¥835</strong></h3>
                      <p>Sử dụng đến 15/07</p>
                    </div>
                  </div>

                  {/* Gói T7+12 */}
                  <div
                    className={`d-flex flex-column card-payment-2 p-4 ${selectedPackage === "Gói T7+12" ? "selected" : ""}`}
                    onClick={() => setSelectedPackage("Gói T7+12")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details">
                      <p><strong>Gói T7+12</strong></p>
                      <h3 style={{ color: "rgba(0, 177, 79, 1)"}}><strong>JP¥1335</strong></h3>
                      <p>Sử dụng đến 15/07</p>
                    </div>
                  </div>

                  {/* Gói Trọn Đời */}
                  <div
                    className={`d-flex flex-column card-payment-3 p-4 ${selectedPackage === "Gói Trọn Đời" ? "selected" : ""}`}
                    onClick={() => setSelectedPackage("Gói Trọn Đời")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="order-details">
                      <p><strong>Gói Trọn Đời</strong></p>
                      <h3 style={{ color: "rgba(255, 190, 0, 1)"}}><strong>JP¥1835</strong></h3>
                      <p>Sử dụng vĩnh viễn</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h2 style={{color: "#00B14F", textAlign: "center"}}>Thanh toán khóa học</h2>

            <div className="d-flex justify-content-center">
              <div className="container-payment p-4">
                <div className="order-details">
                  <p><strong>Chi tiết đơn hàng</strong></p>
                  <p><strong>Gói đăng ký:</strong> {selectedPackage}</p>

                  {/* Select box để chọn phương thức thanh toán */}
                  <p><strong>Hình thức thanh toán:</strong> 
                    <select 
                      value={paymentMethod} 
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{ marginLeft: "10px", padding: "5px" }}
                    >
                      <option value="Chuyển khoản NH Việt Nam">Chuyển khoản NH Việt Nam</option>
                      <option value="Thanh toán bằng thẻ Visa/MasterCard">Thanh toán bằng thẻ Visa/MasterCard</option>
                      <option value="Thanh toán qua Momo">Thanh toán qua Momo</option>
                      <option value="Thanh toán qua PayPal">Thanh toán qua PayPal</option>
                    </select>
                  </p>

                  <p><strong>Thành tiền:</strong> {packagePrices[selectedPackage]} x {exchangeRate} - 5 = <b>{finalPrice.toLocaleString("vi-VN")} VNĐ</b> </p>
                </div>

              </div>
            </div>
            <div className="d-flex justify-content-center">
              <Button appearance="primary" style={{ marginTop: "20px" }} onClick={handlePayment}>
                Thanh toán ngay
              </Button>

            </div>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}

export default PaymentPage;
