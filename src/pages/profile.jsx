import PageContainer from "@/components/common/PageContainer";
import React, { useState, useRef, useEffect } from "react";
import { Button, Col, Form, InputGroup, Nav, Row, Schema, Table, DatePicker, Pagination, FlexboxGrid, Divider, Avatar, Grid, SelectPicker   } from "rsuite";
import EyeIcon from "@rsuite/icons/legacy/Eye";
import EyeSlashIcon from "@rsuite/icons/legacy/EyeSlash";
import ImageIcon from '@rsuite/icons/Image';
import { MdVpnKey, MdPerson, MdShoppingCart } from "react-icons/md";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { getAvatarCharacter } from "@/utils/stringUtils";
import { authService } from "@/services";
import useMessage from "@/hooks/useMessage";
import useToggle from "@/hooks/useToggle";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import VerifyEmailSection from "@/components/verify-email/VerifyEmailSection";
import clsx from "clsx";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { useRouter } from 'next/router';
import useSelectData from "@/hooks/useSelectData";

const { StringType } = Schema.Types;

const { Column, HeaderCell, Cell } = Table;

const passwordFormModel = Schema.Model({
  currentPassword: StringType().isRequired("This field is required."),
  newPassword: StringType()
    .minLength(8, "Minimum 8 characters required")
    .containsUppercaseLetter("Must contain uppercase characters")
    .containsLowercaseLetter("Must contain lowercase English characters")
    .isRequired("This field is required."),
  confirmPassword: StringType()
    .addRule((value, data) => {
      if (value !== data.newPassword) {
        return false;
      }
      return true;
    }, "The two passwords do not match")
    .isRequired("This field is required."),
});

const activateFormModel = Schema.Model({
  code: StringType().isRequired("This field is required."),
});

const userInfoFormModel = Schema.Model({
  name: StringType()
    .maxLength(30, "The maximum is only 30 characters.")
    .isRequired("This field is required."),
  phone: StringType().pattern(
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im,
    "Must be a valid phone number"
  ),
  job_title: StringType().maxLength(50, "The maximum is only 50 characters."),
  address: StringType().maxLength(200, "The maximum is only 200 characters."),
});

const TABS = {
  USER_INFO: "USER_INFO",
  ORDER_HISTORY: "ORDER_HISTORY",
  CHANGE_PWD: "CHANGE_PWD",
  ACTIVE_CODE: "ACTIVE_CODE",
};

const defaultPasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const defaultActivateFormValues = {
  code: "",
};

export async function getServerSideProps({ req, locale, query }) {
  
  const user = await authService.getUserInfo({
    headers: req.headers,
  });

  const page = parseInt(query.page) || 1;

  // const order_user = await authService.getUserOrders({
  //   headers: req.headers,
  // }, page, 10);
  
  let order_user = []
  const translation = await serverSideTranslations(
    locale,
    combineListLocales("home", localeItems.profile)
  );
  console.log(user)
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

function ProfilePage({ user, order_user}) {
  const { genderData, levelData, countryData } = useSelectData();

  const { t: tProfile } = useLocale(localeItems.profile);
  const [visibleCurrentPassword, toggleVisibleCurrentPassword] =
    useToggle(false);
  const [visibleNewPassword, toggleVisibleNewPassword] = useToggle(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(TABS.USER_INFO);

  const formRef = useRef(null);
  const [passowrdFormValue, setPasswordFormValue] = useState(
    defaultPasswordFormValues
  );

  const activateFormRef = useRef(null);
  const [activateFormValue, setActivateFormValue] = useState(
    defaultActivateFormValues
  );

  const [userInfoFormValue, setUserInfoFormValue] = useState({
    name: user.name,
    phone: user.phone,
    birthday: user.birthday,
    gender: user.gender,
    country: user.country,
    level: user.level,
  });

  const { showToast } = useMessage();
  const screenSize = useScreenSize();

  const handleUpdateProfile = async () => {
    if (!formRef.current.check()) {
      return;
    }
    setIsLoading(true);
    const status = await authService.updateUserInfo(userInfoFormValue);
    setIsLoading(false);

    if (status) {
      showToast("Your information is updated");
      router.push("/");
    } else {
      showToast("Some errors occured!", { type: "error" });
    }
  };

  const handleUpdatePassword = async () => {
    if (!formRef.current.check()) {
      return;
    }
    setIsLoading(true);
    const status = await authService.changePassword(passowrdFormValue);
    setIsLoading(false);

    if (status) {
      showToast("Your password is updated");
      // reset state
      setPasswordFormValue(defaultPasswordFormValues);
    } else {
      showToast("Some errors occured!", { type: "error" });
    }
  };
  const handleActivateCode = async () => {
    if (!activateFormRef.current.check()) {
      return;
    }
    setIsLoading(true);
    const status = await authService.activateCode(activateFormValue);
    setIsLoading(false);

    if (status) {
      showToast("Kích hoạt thành công");
      // reset state
      setActivateFormValue(defaultActivateFormValues);
    } else {
      showToast("Some errors occured!", { type: "error" });
    }
  }

  const handleFormSubmit = () => {
    switch (activeTab) {
      case TABS.USER_INFO:
        handleUpdateProfile();
        break;
      case TABS.CHANGE_PWD:
        handleUpdatePassword();
        break;
      case TABS.ACTIVE_CODE:
        handleActivateCode();
        break;
    }
  };

  const renderFormAction = () => (
    <div className="d-flex justify-content-between">
      <Button
        onClick={handleFormSubmit}
        appearance="primary"
        type="submit"
        loading={isLoading}
        disabled={isLoading}
      >
        {tProfile("update")}
      </Button>
    </div>
  );


  const renderActivateFormAction = () => (
    <div className="d-flex justify-content-between">
      <Button
        onClick={handleFormSubmit}
        appearance="primary"
        type="submit"
        loading={isLoading}
        disabled={isLoading}
      >
       Kích hoạt
      </Button>
    </div>
  );

  const renderUserInforForm = () => (
    <div
    className="bg-white" 
    style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 10, padding: 30}}
    >
      <div style={{ position: "relative" }}>
        {/* Hình ảnh */}
        <img
          src="https://graphicsfamily.com/wp-content/uploads/edd/2021/01/Web-banner-template-with-sports-concept-scaled.jpg"
          alt="profile"
          style={{ width: "100%", height: "200px", borderRadius: "50px", objectFit: "cover" }}
        />

        {/* Avatar */}
        <div
          style={{
            position: "absolute",
            left: "20px", // Điều chỉnh khoảng cách từ lề trái
            bottom: "-40px", // Điều chỉnh khoảng cách từ lề dưới
          }}
        >
          <Avatar
            circle
            style={{ background: "#111", width: "8em", height: "8em" , border: "7px solid #fff", borderRadius: "50%"}}
          >
            {user.profilePic ? (
              <img
                src={user.profilePic}
                alt="avatar"
                style={{ width: "100%", height: "100%", borderRadius: "50%" }}
              />
            ) : (
              getAvatarCharacter(user.profilePic)
            )}
          </Avatar>

          {/* Icon camera */}
          <div
            style={{
              position: "absolute",
              right: "0", // Đặt icon ở góc phải
              bottom: "0", // Đặt icon ở góc dưới
              backgroundColor: "rgba(0, 0, 0, 0.6)", // Màu nền cho icon
              borderRadius: "10px", // Bo tròn icon
              padding: "4px", // Khoảng cách giữa icon và viền
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "24px", // Kích thước icon
              height: "24px", // Kích thước icon
            }}
          >
            <ImageIcon style={{ color: "#fff" }} />
          </div>
        </div>

      </div>

      
      {/* <h4 className="pt-5">{tProfile("my_information")}</h4>
      <p style={{paddingBottom: 10}}>{tProfile("update_information.")}</p> */}

      <Form
        className="mt-2 pt-5"
        ref={formRef}
        model={userInfoFormModel}
        onChange={setUserInfoFormValue}
        formValue={userInfoFormValue}
        fluid
      >
        <Row>
          <Col xs={24} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Tên học viên*</Form.ControlLabel>
              <Form.Control
                name="full_name"
                type="text"
                value={userInfoFormValue.name}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, name: value }))
                }
                placeholder={tProfile("enter_your_name")}
              />
            </Form.Group>
          </Col>
          <Col xs={24} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Email*</Form.ControlLabel>
              <Form.Control
                name="user-email"
                type="email"
                defaultValue={user.email}
                disabled
              />
            </Form.Group>
          </Col>
          <Col xs={24} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>{tProfile("phone")}*</Form.ControlLabel>
              <Form.Control
                name="phone"
                type="text"
                value={userInfoFormValue.phone}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, phone: value }))
                }
                placeholder={tProfile("phone_number")}
              />
            </Form.Group>
          </Col>
          <Col xs={24} lg={12} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Ngày sinh*</Form.ControlLabel>
              <DatePicker
                name="birthday"
                placeholder="Chọn ngày sinh"
                style={{ width: "100%" }}
                value={new Date(userInfoFormValue.birthday)}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, birthday: value }))
                }
              />
            </Form.Group>
          </Col>
          <Col xs={24} lg={12} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Giới tính*</Form.ControlLabel>
              <SelectPicker 
                name="gender" 
                data={genderData} 
                placeholder="Chọn giới tính" 
                style={{ width: "100%" }} 
                value={userInfoFormValue.gender}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, gender: value }))
                }
              />
            </Form.Group>
          </Col>
          <Col xs={24} lg={12} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Quốc gia*</Form.ControlLabel>
              <SelectPicker 
                name="gender" 
                data={countryData} 
                placeholder="Chọn quốc gia" 
                style={{ width: "100%" }}
                value={userInfoFormValue.country}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, country: value }))
                }
              />
            </Form.Group>
          </Col>
          <Col xs={24} lg={12} className="mb-3">
            <Form.Group>
              <Form.ControlLabel>Cấp độ*</Form.ControlLabel>
              <SelectPicker 
                name="level" 
                data={levelData} 
                placeholder="Chọn cấp độ" 
                style={{ width: "100%" }}
                value={userInfoFormValue.level}
                onChange={(value) =>
                  setUserInfoFormValue((prev) => ({ ...prev, level: value }))
                } 
              />
            </Form.Group>
          </Col>
        </Row>


        {renderFormAction()}
      </Form>
    </div>
  );

  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const router = useRouter();
  const [orders, setOrders] = useState(order_user.data);
  const [activePage, setActivePage] = useState(parseInt(router.query.page) || 1);

  // useEffect(() => {
  //   const fetchOrders = async () => {
  //     const newOrders = await authService.getUserOrders({
  //       headers: {},
  //     }, activePage, 10);
  //     setOrders(newOrders.data);
  //   };

  //   fetchOrders();
  // }, [activePage]);

  const handlePageChange = (newPage) => {
    setActivePage(newPage);
  };

  const renderOrderHistoryForm = () => {
    return(
      <div
          className="bg-white" 
          style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 5, padding: 30}}
          >
        <h4>{tProfile("my_order_history")}</h4>
        <p style={{paddingBottom: 10}}>{tProfile("display_information_about_the_products_you_have_purchased_at_x-mentor_shop.")}</p>
        <hr></hr>
        {/* {!user.active && <VerifyEmailSection email={user.email} />} */}
        <Form
          className="mt-2"
          ref={formRef}
          model={userInfoFormModel}
          onChange={setUserInfoFormValue}
          formValue={userInfoFormValue}
          fluid
        >
          <Table
            height={400}
            data={orders}
          >
            <Column align="center" width={150}>
              <HeaderCell style={{ fontSize: 18, fontWeight: 500}}>{tProfile("create_at")}</HeaderCell>
              <Cell dataKey="created_at">
                {rowData => formatDate(rowData.created_at)}
              </Cell>
            </Column>

            <Column align="center" width={130}>
              <HeaderCell style={{ fontSize: 18, fontWeight: 500}}>{tProfile("order_code")}</HeaderCell>
              <Cell dataKey="code" />
            </Column>

            <Column width={300}>
              <HeaderCell style={{ fontSize: 18, fontWeight: 500}}>{tProfile("product")}</HeaderCell>
              <Cell dataKey="items[0].product_name" />
            </Column>

            <Column align="center" width={100}>
              <HeaderCell style={{ fontSize: 18, fontWeight: 500}}>{tProfile("total_amount")}</HeaderCell>
              <Cell dataKey="total_amount" />
            </Column>

            <Column align="center" width={100}>
              <HeaderCell style={{ fontSize: 18, fontWeight: 500}}>{tProfile("status")}</HeaderCell>
              <Cell dataKey="status" style={{color: '#50C878'}} />
            </Column>
          </Table>
          <div style={{display: 'flex', justifyContent: 'center', paddingTop: 10}}>
          <Pagination
              prev
              last
              next
              first
              size="xs"
              total={order_user.total_page}
              limit={1}
              activePage={activePage}
              onChangePage={handlePageChange}
            />
          </div>
        </Form>
      </div>
    );
  };

  const renderPasswordForm = () => (
    <div
    className="bg-white" 
    style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 10, padding: 30}}
    >
      <h4>{tProfile("update_password")}</h4>
      <p style={{paddingBottom: 10}}>{tProfile("for_safety,_x-mentor_shop_encourages_customers_to_use_strong_passwords.")}</p>
      <hr></hr>
      <Row className="show-grid "> 
        <Form
          className="mt-2"
          ref={formRef}
          model={passwordFormModel}
          onChange={setPasswordFormValue}
          formValue={passowrdFormValue}
          fluid={screenSize.isSmallerThan.md}
        >
          <div className="form-change-pass gap-2">
            <Col xs={24} sm={24} md={12} >

              <Form.Group>
                <InputGroup inside>
                  <Form.Control
                    name="currentPassword"
                    type={visibleCurrentPassword ? "text" : "password"}
                    autoComplete="off"
                    placeholder={tProfile("current_password")}
                  />
                  <InputGroup.Button onClick={toggleVisibleCurrentPassword}>
                    {visibleCurrentPassword ? <EyeIcon /> : <EyeSlashIcon />}
                  </InputGroup.Button>
                </InputGroup>
              </Form.Group>

              <Form.Group>
                <InputGroup inside>
                  <Form.Control
                    name="newPassword"
                    type={visibleNewPassword ? "text" : "password"}
                    autoComplete="off"
                    placeholder={tProfile("new_password")}
                  />
                  <InputGroup.Button onClick={toggleVisibleNewPassword}>
                    {visibleNewPassword ? <EyeIcon /> : <EyeSlashIcon />}
                  </InputGroup.Button>
                </InputGroup>
              </Form.Group>

              <Form.Group>
                <Form.Control
                  name="confirmPassword"
                  type={visibleNewPassword ? "text" : "password"}
                  placeholder={tProfile("confirm_password")}
                />
              </Form.Group>
              <Form.Group>{renderFormAction()}</Form.Group>

            </Col>
            {screenSize.isGreaterThan.lg && <Divider className="mt-2 mb-0" style={{height:"10em"}} vertical />}
            <Col xs={24} sm={24} md={12} style={{padding: '20px'}}>
              <h6 style={{ fontWeight: 'bold' }}>{tProfile("your_password")}</h6>
              <h6 style={{ fontSize: '15px', color: 'gray', paddingTop: '10px' }}>{tProfile("must_be_at_least_8_characters_long.")}</h6>
              <h6 style={{ fontSize: '15px', color: 'gray' }}>{tProfile("it_should_contain_at_least_1_number_or_1_special_character.")}</h6>
              <h6 style={{ fontSize: '15px', color: 'gray' }}>{tProfile("should_not_be_similar_to_recently_used_passwords.")}</h6>
            </Col>
          </div>
        </Form>
      </Row>
    </div>
  );

  const renderActivateCode = () => (
    <div
    className="bg-white" 
    style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 10, padding: 30}}
    >
      <h4>Voucher kích hoạt</h4>
      <p style={{paddingBottom: 10}}>Nhập mã kích hoạt để trở thành premium user</p>
      <Row className="show-grid "> 
        <Form
          className="mt-2"
          ref={activateFormRef}
          model={activateFormModel}
          onChange={setActivateFormValue}
          formValue={activateFormValue}
          fluid={screenSize.isSmallerThan.md}
        >
          <div className="form-change-pass gap-2">
            <Col xs={24} sm={24} md={12} >
              <Form.Group>
                <Form.Control
                  name="code"
                  type="text"
                  placeholder="Nhập mã kích hoạt"
                />
              </Form.Group>
              <Form.Group>{renderActivateFormAction()}</Form.Group>
            </Col>
        
          </div>
        </Form>
      </Row>
    </div>
  );

  const renderTab = () => {
    const tabsMap = {
      [TABS.USER_INFO]: renderUserInforForm,
      [TABS.CHANGE_PWD]: renderPasswordForm,
      [TABS.ORDER_HISTORY]: renderOrderHistoryForm,
      [TABS.ACTIVE_CODE]: renderActivateCode,
    };

    return tabsMap[activeTab]();
  };

  return (
    <PageContainer
      className="bg-light"
    >
      <PageContainer
        metaData={{ title: tProfile("meta_title") }}
        className="my-3 my-lg-5 container"
      >
        <Row>
          <Col xs={24} md={24} lg={6} className="mb-3 mt-4">
            <Nav
              activeKey={activeTab}
              onSelect={setActiveTab}
              appearance="subtle"
              vertical={screenSize.isGreaterThan.sm}
              reversed
              style={{ boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 10 }}
              className="bg-white d-flex d-md-block justify-content-around"  // Thay đổi ở đây
              >
              <Nav.Item
                eventKey={TABS.USER_INFO}
                className={clsx({ "bg-light": activeTab === TABS.USER_INFO })}
                icon={<MdPerson />}
                style={{ flex: '1 1 0%' }}
              >
                <span className="nav-text">{tProfile("account_information")}</span>
              </Nav.Item>
              <Nav.Item
                eventKey={TABS.CHANGE_PWD}
                className={clsx({ "bg-light": activeTab === TABS.CHANGE_PWD })}
                icon={<MdVpnKey />}
                style={{ flex: '1 1 0%' }}
              >
                <span className="nav-text">{tProfile("change_password")}</span>
              </Nav.Item>
              <Nav.Item
                eventKey={TABS.ORDER_HISTORY}
                className={clsx({ "bg-light": activeTab === TABS.ORDER_HISTORY })}
                icon={<MdShoppingCart />}
                style={{ flex: '1 1 0%' }}
              >
                <span className="nav-text">{tProfile("order_history")}</span>
              </Nav.Item>
              <Nav.Item
                eventKey={TABS.ACTIVE_CODE}
                className={clsx({ "bg-light": activeTab === TABS.ORDER_HISTORY })}
                icon={<MdShoppingCart />}
                style={{ flex: '1 1 0%' }}
              >
                <span className="nav-text">Voucher kích hoạt</span>
              </Nav.Item>
            </Nav>
          </Col>

          <Col xs={24} md={24} lg={18}>
            <div className="px-md-3 mt-4 mb-4">{renderTab()}</div>
          </Col>
        </Row>
      </PageContainer>
    </PageContainer>
  );
}

export default ProfilePage;
