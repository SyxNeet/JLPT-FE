import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import PageContainer from "@/components/common/PageContainer";
import { useState, useEffect } from "react";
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
        paymentMethod: paymentMethod,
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

  const calculateFinalPrice = () => {
    const basePrice = packagePrices[selectedPackage];
    if (paymentMethod === "Chuyển khoản NH Việt Nam" || paymentMethod === "Thanh toán qua Momo") {
      return Math.round(basePrice * exchangeRate * 0.95);
    }
    return basePrice;
  };

  const finalPrice = calculateFinalPrice();
  const currencyUnit = paymentMethod === "Chuyển khoản Yucho" ? "¥" : "VNĐ";

  const { t: tContact } = useLocale(localeItems.contact);
  const [bgImage, setBgImage] = useState("/images/banner-payment.png");

  useEffect(() => {
    const updateImage = () => {
      const newImage = window.innerWidth <= 768 
        ? "/images/banner-payment-2.png" 
        : "/images/banner-payment.png";
      setBgImage(newImage);
    };

    updateImage(); // Chạy ngay khi load trang
    window.addEventListener("resize", updateImage);

    return () => window.removeEventListener("resize", updateImage);
  }, []);

  return (
    <PageContainer
      metaData={{
        title: "Payment",
        isFollow: true,
      }}
    >
      <section className="p-3">
        <div className="container mt-5">
          <Breadcrumb items={breadcrumbs} />
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-center">
              <div className="container-banner" style={{maxWidth: "1080px", maxHeight: "720px"}}>
                <div className="d-flex flex-column">
                  {/* Image Section */}
                  <img 
                    className="banner-image" 
                    src={bgImage} 
                    alt="Payment" 
                    loading="lazy"
                    />


                  {/* Content Section */}
                  <div className="payment-list-grid p-4 ">
                    {/* Gói T7 */}
                    <div
                      className={` card-payment-1 p-2 ${selectedPackage === "Gói T7" ? "selected" : ""}`}
                      onClick={() => setSelectedPackage("Gói T7")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="order-details-card">
                        <p className="text-name">Gói T7</p>
                        <div>
                          <span className="text-price-1">JP¥835</span>
                          <p className="text-date">Sử dụng đến 15/07</p>
                        </div>
                      </div>
                    </div>

                    {/* Gói T7+12 */}
                    <div
                      className={` card-payment-2 p-2 ${selectedPackage === "Gói T7+12" ? "selected" : ""}`}
                      onClick={() => setSelectedPackage("Gói T7+12")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="order-details-card">
                        <p className="text-name">Gói T7+12</p>
                        <div>
                          <span className="text-price-2">JP¥1335</span>
                          <p className="text-date">Sử dụng đến 15/07</p>
                        </div>
                      </div>
                    </div>

                    {/* Gói Trọn Đời */}
                    <div
                      className={` card-payment-3 p-2 ${selectedPackage === "Gói Trọn Đời" ? "selected" : ""}`}
                      onClick={() => setSelectedPackage("Gói Trọn Đời")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="order-details-card">
                        <p className="text-name">Gói Trọn Đời</p>
                        <div>
                          <span className="text-price-3">JP¥1835</span>
                          <p className="text-date">Sử dụng vĩnh viễn</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center text-run marquee" style={{ background: "rgba(0, 177, 79, 1)", borderRadius: "0 0 30px 30px"}}>
                    <span className="text-white" style={{
                      fontWeight: "700",
                      fontSize: "30px",
                      lineHeight: "35.16px",
                      letterSpacing: "0%",
                      textAlign: "center"
                    }}>
                    Giảm thêm 5% khi chuyển khoản qua ngân hàng Việt Nam 
                    </span> 
                  </div>
                </div>
              </div>
            </div>

            <span className="text-pay" >Thanh toán khóa học</span>
            

            <div className="d-flex justify-content-center">
              <div className="container-payment p-4">
                <div className="order-details">
                  <p><strong>Chi tiết đơn hàng</strong></p>
                  <div className="d-flex" style={{justifyContent: "space-around", alignItems: "center"}}>
                    <div>
                      <p><strong>Thành tiền:</strong></p>
                      <p><strong>Gói đăng ký:</strong></p>
                      <strong>Hình thức thanh toán:</strong>
                    </div>

                    <div>
                      <p>
                        <select 
                            value={selectedPackage} 
                            onChange={(e) => setSelectedPackage(e.target.value)}
                            style={{ marginLeft: "10px", padding: "5px" }}
                          >
                            <option value="Gói T7">Gói T7</option>
                            <option value="Gói T7+12">Gói T7+12</option>
                            <option value="Gói Trọn Đời">Gói Trọn Đời</option>
                          </select>
                        </p>
                      {/* Select box để chọn phương thức thanh toán */}
                      <p> 
                        <select 
                          value={paymentMethod} 
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          style={{ marginLeft: "10px", padding: "5px" }}
                        >
                          <option value="Chuyển khoản Yucho">Chuyển khoản Yucho</option>
                          <option value="Chuyển khoản NH Việt Nam">Chuyển khoản NH Việt Nam</option>
                          <option value="Thanh toán qua Momo">Thanh toán qua Momo</option>
                        </select>
                      </p>
                      <p> {packagePrices[selectedPackage]}<b>¥</b> x {exchangeRate} - 5 = <b>{finalPrice} {currencyUnit}</b> </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
            <div className="d-flex justify-content-center">
              <Button appearance="primary" className="button-type-2" onClick={handlePayment}>
                <span >
                  Đặt mua
                </span>
              </Button>

            </div>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}

export default PaymentPage;
