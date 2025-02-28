import React, { useState } from "react";
import { Panel, Button, Dropdown, Grid, Row, Col, Card } from "rsuite";
import "rsuite/dist/rsuite.min.css";
import Image from "next/image";
const PaymentPage = () => {
  const [selectedPackage, setSelectedPackage] = useState("Gói Trọn Đời");
  const [paymentMethod, setPaymentMethod] = useState("Chuyển khoản NH Việt Nam");
  const exchangeRate = 170;
  const packagePrices = {
    "Gói T7": 835,
    "Gói T7+12": 1335,
    "Gói Trọn Đời": 1835,
  };

  const finalPrice =
    packagePrices[selectedPackage] * exchangeRate * 0.95;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-green-100 p-6">
      {/* Banner */}
      <Panel shaded bordered bodyFill className="w-3/5">
        <Image
          src="/images/payment/vietqr.png"
          width={128}
          height={41}
          alt="payment method"
        />
      </Panel>

      {/* Course Packages */}
      <Panel bordered className="w-3/5 mt-4 bg-white p-6 rounded-lg shadow-md">
        <Grid fluid>
          <Row gutter={16} className="text-center">
            {Object.entries(packagePrices).map(([name, price], index) => (
              <Col xs={8} key={index}>
                <Card
                  bordered
                  className={`p-4 ${selectedPackage === name
                      ? "border-4 border-blue-500"
                      : "border-gray-300"
                    }`}
                  onClick={() => setSelectedPackage(name)}
                >
                  <h4 className="text-lg font-semibold">{name}</h4>
                  <p className="text-xl font-bold">
                    JP¥{price.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    {name === "Gói Trọn Đời"
                      ? "Sử dụng trọn đời"
                      : `Sử dụng đến ${index === 0 ? "15/07" : "15/12"}`}
                  </p>
                </Card>
              </Col>
            ))}
          </Row>
        </Grid>
      </Panel>

      {/* Discount Message */}
      <Panel
        bordered
        className="w-3/5 bg-green-500 text-white p-3 text-center font-semibold mt-4 rounded"
      >
        Giảm thêm 5% khi chuyển khoản qua ngân hàng Việt Nam
      </Panel>

      {/* Payment Details */}
      <Panel
        bordered
        className="w-3/5 bg-white p-6 rounded-lg shadow-md mt-4"
      >
        <h3 className="text-green-700 text-xl font-bold text-center">
          Thanh toán khóa học
        </h3>

        <div className="mt-4 bg-green-50 p-4 rounded border border-green-300">
          <p className="font-semibold">Chi tiết đơn hàng</p>
          <p>
            <span className="font-semibold">Gói đăng ký:</span>{" "}
            <Dropdown title={selectedPackage}>
              {Object.keys(packagePrices).map((pkg, idx) => (
                <Dropdown.Item key={idx} onSelect={() => setSelectedPackage(pkg)}>
                  {pkg}
                </Dropdown.Item>
              ))}
            </Dropdown>
          </p>
          <p>
            <span className="font-semibold">Hình thức thanh toán:</span>{" "}
            <Dropdown title={paymentMethod}>
              <Dropdown.Item onSelect={() => setPaymentMethod("Chuyển khoản NH Việt Nam")}>
                Chuyển khoản NH Việt Nam
              </Dropdown.Item>
              <Dropdown.Item onSelect={() => setPaymentMethod("Momo")}>Momo</Dropdown.Item>
            </Dropdown>
          </p>
          <p className="font-semibold mt-2">
            Thành tiền: {packagePrices[selectedPackage]}¥ x {exchangeRate} - 5% ={" "}
            <span className="text-red-500">{finalPrice.toLocaleString()} VND</span>
          </p>
        </div>
      </Panel>

      {/* Buy Button */}
      <Button appearance="primary" size="lg" className="mt-6 bg-green-600 text-white">
        Đặt mua
      </Button>
    </div>
  );
};

export default PaymentPage;
