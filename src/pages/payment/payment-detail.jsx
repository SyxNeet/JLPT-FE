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
    isActive: false,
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
  const { package: selectedPackage, paymentMethod } = router.query;

  // const [paymentMethod, setPaymentMethod] = useState("Chuyển khoản NH Việt Nam");
  const [exchangeRate, setExchangeRate] = useState(170);
  const [finalPrice, setFinalPrice] = useState(0);
  const packagePrices = {
    "Gói T7/T12": 835,
    "Gói T7+12": 1335,
    "Gói Trọn Đời": 1835,
  };

  useEffect(() => {
    // Fetch the exchange rate from an API
    const fetchExchangeRate = async () => {
      try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/JPY'); // Replace with a real API
        const data = await response.json();
        const rate = data.rates.VND;
        const adjustedRate = Math.round(rate - 1); // Subtract 1 and round to the nearest integer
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
        return Math.ceil(finalPrice / 1000) * 1000; // Làm tròn lên bội số của 1000
      } else {
        finalPrice = basePrice;
        return finalPrice;
      }
    
    };

    setFinalPrice(calculateFinalPrice());
  }, [selectedPackage, paymentMethod, exchangeRate]);

  const currencyUnit = paymentMethod === "Chuyển khoản Yucho" ? "¥" : "VNĐ";

  const { t: tContact } = useLocale(localeItems.contact);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    const alertBox = document.createElement('div');
    alertBox.textContent = `Đã sao chép`;
    alertBox.style.position = 'fixed';
    alertBox.style.top = '70px';
    alertBox.style.right = '30px';
    alertBox.style.backgroundColor = '#00B14F';
    alertBox.style.color = '#fff';
    alertBox.style.padding = '10px';
    alertBox.style.borderRadius = '5px';
    document.body.appendChild(alertBox);
  
    setTimeout(() => {
      document.body.removeChild(alertBox);
    }, 2000); // 2 seconds
  };

  const handleReturnHome = () => {
    router.push('/');
  }
  const screenSize = useScreenSize();
  const isMobile = screenSize.isSmallerThan.md;

  useBodyClass("background-payment");

  return (
    <PageContainer
      metaData={{
        title: "Contact us",
        isFollow: true,
      }}
    >
      <section className="p-3">
        {/* {isMobile && (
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
        )} */}
        <div className="container mt-5">
          {!isMobile && <Breadcrumb items={breadcrumbs} />}
          <div className="d-flex flex-column gap-3">

            <span className="text-pay">Thông tin chuyển khoản</span>

            <div className="d-flex justify-content-center">
              <div className="container-payment d-flex justify-content-between p-4">
                <div className="order-details">
                  <p><strong
                  style={{
                    fontWeight: "700",
                    fontSize: "20px",
                    letterSpacing: "0%"
                    }}>Ngân hàng</strong></p>
                  <p><strong
                  style={{
                    fontWeight: "700",
                    fontSize: "20px",
                    letterSpacing: "0%"
                    }}>Chủ ngân hàng</strong></p>
                  <p><strong
                  style={{
                    fontWeight: "700",
                    fontSize: "20px",
                    letterSpacing: "0%"
                    }}>Số tài khoản</strong></p>
                  <p><strong
                  style={{
                    fontWeight: "700",
                    fontSize: "20px",
                    letterSpacing: "0%"
                    }}>Chi nhánh</strong></p>
                </div>
                <div className="order-details">
                  <p className="d-flex justify-content-between" 
                  style={{
                    fontWeight: "400",
                    fontSize: "20px",
                    letterSpacing: "0%"
                    }}>
                    Vietinbank
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Vietinbank")} />
                  </p>
                  <p className="d-flex justify-content-between"
                    style={{
                      fontWeight: "400",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>
                    Nguyễn Xuân Minh
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Nguyễn Xuân Minh")} />
                  </p>
                  <p className="d-flex justify-content-between"
                    style={{
                      fontWeight: "400",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>
                    101002515670
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("101002515670")} />
                  </p>
                  <p className="d-flex justify-content-between"
                    style={{
                      fontWeight: "400",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>
                    Thủ Đức
                    <FaRegCopy className="copy-icon" onClick={() => copyToClipboard("Thủ Đức")} />
                  </p>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-center">
              <div className="container-payment p-4">
                <div className="order-details">
                  <p className="d-flex justify-content-between">
                  <span style={{
                      fontWeight: "700",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>Gói đăng ký</span> 
                  <span style={{
                      fontWeight: "400",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>{selectedPackage}</span></p>
                  <p className="d-flex justify-content-between">
                  <span style={{
                      fontWeight: "700",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>Thành tiền</span>
                  <span style={{
                      fontWeight: "700",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>{finalPrice.toLocaleString("vi-VN")} {currencyUnit}</span> </p>
                  <p className="d-flex justify-content-between">
                  <span style={{
                      fontWeight: "700",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>Nội dung chuyển khoản</span>
                  <span style={{
                      fontWeight: "400",
                      fontSize: "20px",
                      letterSpacing: "0%"
                      }}>{user.name} - {user.email}</span> </p>
                </div>

              </div>
            </div>
            <div className=" d-flex justify-content-center" >
              <div style={{maxWidth: "450px", textAlign: "justify"}}>
                Gửi ảnh chụp màn hình chuyển khoản thành công qua các kênh bên dưới, để chúng tôi hỗ trợ kích hoạt tài khoản ngay cho bạn!
              </div>
            </div>

            <div className="d-flex justify-content-center align-items-center gap-4">
              <a href="https://m.me/553002184569664" target="_blank" rel="noopener noreferrer">
                <img
                  style={{ width: "70px" }}
                  loading="lazy"
                  src="/images/messenger.png"
                  alt="Messenger"
                />
              </a>
              <a href="https://zalo.me/0973189239" target="_blank" rel="noopener noreferrer">
                <img
                  style={{ width: "50px", height: "50px" }}
                  loading="lazy"
                  src="/images/zalo.png"
                  alt="Zalo"
                />
              </a>
              <a href="mailto:khodethijlpt@gmail.com" target="_blank" rel="noopener noreferrer">
                <img
                  style={{ width: "70px" }}
                  loading="lazy"
                  src="/images/mail.png"
                  alt="Mail"
                />
              </a>
            </div>

            <div className="d-flex justify-content-center gap-4">
              <Button appearance="primary" className="button-type-1" onClick={() => router.back()}>
              <span>
                Quay lại
                </span>
              </Button>
              <Button appearance="primary" className="button-type-2" onClick={() => router.push("/")}>
                <span>
                    Hoàn thành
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
