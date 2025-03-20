import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import PageContainer from "@/components/common/PageContainer";
import { useState, useEffect } from "react";
import useLocale from "@/hooks/useLocale";
import { Button } from "rsuite";
import { localeItems, combineListLocales } from "@/config/localeConfig"; 
import Breadcrumb, { breadcrumbItems } from "@/components/Navigation/Breadcrumb";
import { useRouter } from "next/router";
import { useBodyClass } from "@/hooks/useBodyClass";
import { BiHome } from "react-icons/bi";
import { useScreenSize } from "@/contexts/ScreenSizeContext";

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
  const { package: initialPackage, paymentMethod: initialPaymentMethod } = router.query;

  const [selectedPackage, setSelectedPackage] = useState(initialPackage || "Gói T7/T12");
  const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod || "Chuyển khoản NH Việt Nam");
  const [saleMethod, setSaleMethod] = useState("- 5%");
  const [exchangeRate, setExchangeRate] = useState(170); // Default exchange rate
  const [finalPrice, setFinalPrice] = useState(0);

  const handlePayment = () => {
    router.push({
      pathname: "/payment/payment-detail",
      query: {
        package: selectedPackage,
        paymentMethod: paymentMethod,
      },
    });
  };
  
  const packagePrices = {
    "Gói T7/T12": 835,
    "Gói T7+12": 1335,
    "Gói Trọn Đời": 1835,
  };

  useEffect(() => {
    // Fetch the exchange rate from an API
    const fetchExchangeRate = async () => {
      try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/JPY'); 
        const data = await response.json();
        const rate = data.rates.VND;
        const adjustedRate = Math.round(rate - 1);
        setExchangeRate(adjustedRate);
      } catch (error) {
        console.error("Failed to fetch exchange rate:", error);
      }
    };

    fetchExchangeRate();
  }, []);

  useEffect(() => {
    const calculateFinalPrice = () => {
      const basePrice = packagePrices[selectedPackage];
      let finalPrice;

      if (paymentMethod === "Chuyển khoản NH Việt Nam" || paymentMethod === "Thanh toán qua Momo") {
        finalPrice = basePrice * exchangeRate * 0.95;
      } else {
        finalPrice = basePrice;
      }
      console.log(Math.ceil(finalPrice / 1000) * 1000)
      return Math.ceil(finalPrice / 1000) * 1000; // Làm tròn lên bội số của 1000
    };
    

    setFinalPrice(calculateFinalPrice());
  }, [selectedPackage, paymentMethod, exchangeRate]);

  const currencyUnit = paymentMethod === "Chuyển khoản Yucho" ? "¥" : "VNĐ";
  const salePersent = saleMethod === "Chuyển khoản Yucho" ? "" : "- 5%";
  const exchangeRateText = exchangeRate === "Chuyển khoản Yucho" ? "" : `x ${exchangeRate}`;

  const { t: tContact } = useLocale(localeItems.contact);
  const [bgImage, setBgImage] = useState("/images/banner-payment_new.png");

  useEffect(() => {
    const updateImage = () => {
      const newImage = window.innerWidth <= 768 
        ? "/images/banner-payment-2.png" 
        : "/images/banner-payment_new.png";
      setBgImage(newImage);
    };

    updateImage(); // Chạy ngay khi load trang
    window.addEventListener("resize", updateImage);

    return () => window.removeEventListener("resize", updateImage);
  }, []);

  const handleReturnHome = () => {
    router.push('/');
  }
  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;
  useBodyClass("background-payment");
  return (
    <PageContainer
      metaData={{
        title: "Payment",
        isFollow: true,
      }}
    >
      <section className="p-5">
        {isMobile && (
          <div className="button-return-payment" onClick={handleReturnHome}>
            <BiHome
              style={{
                width: "40px",
                height: "40px",
                paddingBottom: "10px",
              }}
            />
            <span style={{ fontSize: "24px", fontWeight: "700" }}>
              Về trang chủ
            </span>
          </div>
        )}
        <div className="container mt-3">
          {!isMobile && <Breadcrumb items={breadcrumbs} />}
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-center">
              <div className="container-banner">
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
                      className={` card-payment-1 p-2 ${selectedPackage === "Gói T7/T12" ? "selected" : ""}`}
                      onClick={() => setSelectedPackage("Gói T7/T12")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="order-details-card">
                        <p className="text-name">Gói T7/T12</p>
                        <div className="text-align-end-1">
                          <span className="text-price-1">JP¥835</span>
                          <p className="text-date">
                            Sử dụng đến 15/07 hoặc 15/12
                          </p>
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
                          <p className="text-date">Sử dụng đến 15/12</p>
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

                  <div
                    className="text-center text-run marquee"
                    style={{
                      background: "rgba(0, 177, 79, 1)",
                      borderRadius: "0 0 30px 30px",
                    }}
                  >
                    <span
                      className="text-white"
                      style={{
                        fontWeight: "700",
                        fontSize: "23px",
                        lineHeight: "35.16px",
                        letterSpacing: "0%",
                        textAlign: "center",
                      }}
                    >
                      Giảm thêm 5% khi chuyển khoản qua ngân hàng Việt Nam
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <span className="text-pay">Thanh toán khóa học</span>

            <div className="d-flex justify-content-center">
              <div className="container-payment p-4">
                <div className="order-details">
                  <p>
                    <strong>Chi tiết đơn hàng</strong>
                  </p>
                  {isMobile ? (
                    <>
                      <div className="d-flex flex-column">
                        <div className="pb-3">
                          <strong style={{ fontSize: "14px" }}>
                            Gói đăng ký:
                          </strong>
                          <select
                            value={selectedPackage}
                            onChange={(e) => setSelectedPackage(e.target.value)}
                            style={{ marginLeft: "10px", padding: "5px" }}
                          >
                            <option value="Gói T7/T12">Gói T7/T12</option>
                            <option value="Gói T7+12">Gói T7+12</option>
                            <option value="Gói Trọn Đời">Gói Trọn Đời</option>
                          </select>
                        </div>
                      </div>
                      <div className="pb-3">
                        <strong style={{ fontSize: "14px" }}>Hình thức thanh toán:</strong>
                        <select
                            value={paymentMethod}
                            onChange={(e) =>
                              setPaymentMethod(e.target.value) &
                              setSaleMethod(e.target.value)
                            }
                            style={{ marginLeft: "10px", padding: "5px" }}
                          >
                            <option value="Chuyển khoản Yucho">
                              Chuyển khoản Yucho
                            </option>
                            <option value="Chuyển khoản NH Việt Nam">
                              Chuyển khoản NH Việt Nam
                            </option>
                            <option value="Thanh toán qua Momo">
                              Thanh toán qua Momo
                            </option>
                          </select>
                      </div>
                      <div className="pb-2">
                        <strong style={{ fontSize: "14px" }}>Thành tiền:</strong>
                        {paymentMethod === "Chuyển khoản Yucho" ? (
                          <p style={{ paddingLeft: "8px" }}>
                            {" "}
                            {packagePrices[selectedPackage]}
                            <b>¥</b>
                          </p>
                        ) : (
                          <p style={{ paddingLeft: "8px" }}>
                            {" "}
                            {packagePrices[selectedPackage]}
                            <b>¥</b> {exchangeRateText} {salePersent} ={" "}
                            <b>
                              {finalPrice} {currencyUnit}
                            </b>{" "}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div
                      className="d-flex"
                      style={{
                        justifyContent: "space-around",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <p>
                          <strong>Gói đăng ký:</strong>
                        </p>
                        <p>
                          <strong>Hình thức thanh toán:</strong>
                        </p>
                        <strong>Thành tiền:</strong>
                      </div>

                      <div>
                        <p>
                          <select
                            value={selectedPackage}
                            onChange={(e) => setSelectedPackage(e.target.value)}
                            style={{ marginLeft: "10px", padding: "5px" }}
                          >
                            <option value="Gói T7/T12">Gói T7/T12</option>
                            <option value="Gói T7+12">Gói T7+12</option>
                            <option value="Gói Trọn Đời">Gói Trọn Đời</option>
                          </select>
                        </p>
                        {/* Select box để chọn phương thức thanh toán */}
                        <p>
                          <select
                            value={paymentMethod}
                            onChange={(e) =>
                              setPaymentMethod(e.target.value) &
                              setSaleMethod(e.target.value)
                            }
                            style={{ marginLeft: "10px", padding: "5px" }}
                          >
                            <option value="Chuyển khoản Yucho">
                              Chuyển khoản Yucho
                            </option>
                            <option value="Chuyển khoản NH Việt Nam">
                              Chuyển khoản NH Việt Nam
                            </option>
                            <option value="Thanh toán qua Momo">
                              Thanh toán qua Momo
                            </option>
                          </select>
                        </p>
                        {paymentMethod === "Chuyển khoản Yucho" ? (
                          <p style={{ paddingLeft: "8px" }}>
                            {" "}
                            {packagePrices[selectedPackage]}
                            <b>¥</b>
                          </p>
                        ) : (
                          <p style={{ paddingLeft: "8px" }}>
                            {" "}
                            {packagePrices[selectedPackage]}
                            <b>¥</b> {exchangeRateText} {salePersent} ={" "}
                            <b>
                              {finalPrice} {currencyUnit}
                            </b>{" "}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-center">
              <Button
                appearance="primary"
                className="button-type-2"
                onClick={handlePayment}
              >
                <span>Đặt mua</span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}

export default PaymentPage;
