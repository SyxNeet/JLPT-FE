import PageContainer from "@/components/common/PageContainer";
import React, { useState, useRef, useEffect } from "react";
import { useDispatch } from "react-redux";
import { Button, Col, Form, InputGroup, Nav, Row, Schema, Table, DatePicker, Pagination, FlexboxGrid, Divider, Avatar, Grid, SelectPicker, List, Loader, Message, Input, Tag, IconButton } from "rsuite";
import EyeIcon from "@rsuite/icons/legacy/Eye";
import EyeSlashIcon from "@rsuite/icons/legacy/EyeSlash";
import ImageIcon from '@rsuite/icons/Image';
import { MdVpnKey, MdPerson, MdLogout, MdArrowRight, MdShoppingCart, MdPallet, MdCode, MdDiscount, MdCollections, MdHistory, MdNotes, MdAdd, MdVisibility, MdEdit, MdDelete, MdArrowBack, MdInsertChart } from "react-icons/md";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { getAvatarCharacter } from "@/utils/stringUtils";
import { authService, noteService, courseService } from "@/services";
import useMessage from "@/hooks/useMessage";
import useToggle from "@/hooks/useToggle";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import VerifyEmailSection from "@/components/verify-email/VerifyEmailSection";
import clsx from "clsx";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { useRouter } from 'next/router';
import useSelectData from "@/hooks/useSelectData";
import StudentProgressReport from "@/components/profile/StudentProgressReport";
import { event } from "react-ga";
import { logout } from "@/redux/auth/authThunk";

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
    /^(?:\+84|0)(?:3[2-9]|5[6|8|9]|7[0|6-9]|8[1-9]|9[0-9])[0-9]{7}$/,
    "Must be a valid Vietnamese phone number"
  ),
  job_title: StringType().maxLength(50, "The maximum is only 50 characters."),
  address: StringType().maxLength(200, "The maximum is only 200 characters."),
});

// Update the TABS object to include NOTES
export const TABS = {
  USER_INFO: "USER_INFO",
  EXAM_HISTORY: "EXAM_HISTORY",
  NOTES: "NOTES",
  // CHANGE_PWD: "CHANGE_PWD",
  ACTIVE_CODE: "ACTIVE_CODE",
  PROGRESS_REPORT: "PROGRESS_REPORT", // Add this new tab constant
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
  
  let order_user = [];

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

  const activeTab = query.tab || TABS.USER_INFO;

  return {
    props: { ...translation, user, order_user, activeTab },
  };
}

function ProfilePage({ user, order_user, activeTab: initialActiveTab }) {
  const { genderData, levelData, countryData } = useSelectData();

  const { t: tProfile } = useLocale(localeItems.profile);
  const [visibleCurrentPassword, toggleVisibleCurrentPassword] =
    useToggle(false);
  const [visibleNewPassword, toggleVisibleNewPassword] = useToggle(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(initialActiveTab);

  const formRef = useRef(null);
  const passwordformRef = useRef(null);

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
    profilePic: user.profilePic,
    coverPhoto: user.coverPhoto
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(user.profilePic || "");
  const [photoUrl, setPhotoUrl] = useState(user.coverPhoto || "");

  const { showToast } = useMessage();
  const screenSize = useScreenSize();

  const handleFileChangeAvatar = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const tempUrl = URL.createObjectURL(file);
      setAvatarUrl(tempUrl);
      setUserInfoFormValue((prev) => ({ ...prev, profilePic: file }));
    }
  };
  
  const handleFileChangePhoto = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const tempUrl = URL.createObjectURL(file);
      setPhotoUrl(tempUrl);
      setUserInfoFormValue((prev) => ({ ...prev, coverPhoto: file }));
    }
  };

  const handleUpdateProfile = async () => {
    if (!formRef.current.check()) {
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("name", userInfoFormValue.name);
    formData.append("phone", userInfoFormValue.phone);
    formData.append("birthday", userInfoFormValue.birthday);
    formData.append("gender", userInfoFormValue.gender);
    formData.append("country", userInfoFormValue.country);
    formData.append("level", userInfoFormValue.level);

    if (userInfoFormValue.profilePic instanceof File) {
      formData.append("profilePic", userInfoFormValue.profilePic);
    }
    if (userInfoFormValue.coverPhoto instanceof File) {
      formData.append("coverPhoto", userInfoFormValue.coverPhoto);
    }

    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }

    const response = await authService.updateUserInfo(formData);
    setIsLoading(false);

    console.log("API Response:", response);

    if (response.success) {
      showToast("Your information is updated");
      // router.push("/");
    } else {
      // Lấy message lỗi từ API, nếu không có thì hiển thị lỗi mặc định
      const errorMessage = response || "Some errors occurred!";
      showToast(errorMessage, { type: "error" });
    }
};


  const handleUpdatePassword = async () => {
    if (!passwordformRef.current.check()) {
      return;
    }
    setIsLoading(true);
    const response = await authService.changePassword(passowrdFormValue);
    setIsLoading(false);

    if (response.success) {
      showToast("Your password is updated");
      setPasswordFormValue(defaultPasswordFormValues);

      // router.push("/");
    } else {
      // Lấy message lỗi từ API, nếu không có thì hiển thị lỗi mặc định
      const errorMessage = response || "Some errors occurred!";
      showToast(errorMessage, { type: "error" });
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
        // handleUpdatePassword(); // Chỉ gọi nếu form mật khẩu có dữ liệu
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
    <div className="d-flex justify-content-between" 
        style={{flexDirection: "row-reverse"}}
        >
      <Button
        onClick={handleFormSubmit}
        appearance="primary"
        type="submit"
        loading={isLoading}
        disabled={isLoading}
        className="button-type-2"
        style={{width: "130px"}}

      >
        {tProfile("update")}
      </Button>
    </div>
  );

  const renderFormPassword = () => (
    <div className="d-flex justify-content-between" 
        style={{flexDirection: "row-reverse"}}
        >
      <Button
        onClick={() => setActiveTab(TABS.CHANGE_PWD)}
        appearance="primary"
        type="submit"
        loading={isLoading}
        disabled={isLoading}
        className="button-type-1"
        style={{width: "130px", color: "rgba(0, 177, 79, 1)"}}

      >
        Đổi mật khẩu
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
      {/* Hình ảnh */}
      <div style={{ position: "relative" }}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt="coverPhoto"
            style={{ width: "100%", height: "200px", borderRadius: "50px", objectFit: "cover" }}
          />
        ):(null)}      
        <div
          style={{
            position: "absolute",
            right: "-10px",
            bottom: "5px",
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            borderRadius: "10px",
            padding: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px",
            cursor: "pointer",
          }}
          onClick={() => document.getElementById("coverPhotoInput").click()}
        >
          <ImageIcon style={{ color: "#fff" }} />
        </div>
        <input
          type="file"
          id="coverPhotoInput"
          style={{ display: "none" }}
          accept="image/*"
          onChange={handleFileChangePhoto}
        />
        <div
          style={{
            position: "absolute",
            left: "20px",
            bottom: "-40px",
          }}
        >
          <Avatar
            circle
            style={{ background: "#111", width: "8em", height: "8em", border: "7px solid #fff", borderRadius: "50%" }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              getAvatarCharacter(user.profilePic)
            )}
          </Avatar>
          <div
            style={{
              position: "absolute",
              right: "0",
              bottom: "0",
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              borderRadius: "10px",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "24px",
              height: "24px",
              cursor: "pointer",
            }}
            onClick={() => document.getElementById("avatarInput").click()}
          >
            <ImageIcon style={{ color: "#fff" }} />
          </div>
          <input
            type="file"
            id="avatarInput"
            style={{ display: "none" }}
            accept="image/*"
            onChange={handleFileChangeAvatar}
          />
        </div>
      </div>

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
          <Col xs={24} lg={12} className="mb-3">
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
          <Col xs={24} lg={12} className="mb-3">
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
                shouldDisableDate={(date) => date > new Date()} // Chặn ngày trong tương lai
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
                style={{ width: "100%", color: "#343434" }} 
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

        <div className="d-flex gap-3">
          {renderFormAction()}
          {renderFormPassword()}
        </div>      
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
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });
  const [activePage, setActivePage] = useState(parseInt(router.query.page) || 1);

  useEffect(() => {
    const fetchOrders = async () => {
      const response = await authService.getUserExamHistory({
        headers: {},
      }, activePage, 10);
      
      if (response && response.success) {
        setOrders(response.data);
        setPagination(response.pagination || {
          total: 0,
          page: activePage,
          limit: 10,
          pages: 0
        });
      }
    };

    fetchOrders();
  }, [activePage]);

  const handlePageChange = (newPage) => {
    setActivePage(newPage);
    
    // Optionally update URL to reflect page change
    router.push({
      pathname: router.pathname,
      query: { ...router.query, page: newPage }
    }, undefined, { shallow: true });
  };

  const openResultPreview = (courseId) => { // Thay đổi hàm
    router.push(`/courses/${courseId}/result`);
  };

  // Add a function to handle exam history deletion
  const handleDeleteExamHistory = async (id) => {
    if (!id) return;
    
    try {
      // Use the courseService to delete the exam history
      const response = await courseService.deleteExamHistory(id);
      
      if (response.success) {
        showToast("Xóa lịch sử thi thành công!");
        
        // Refresh the exam history list
        const updatedResponse = await authService.getUserExamHistory({
          headers: {},
        }, activePage, 10);
        
        if (updatedResponse && updatedResponse.success) {
          setOrders(updatedResponse.data);
          setPagination(updatedResponse.pagination || {
            total: 0,
            page: activePage,
            limit: 10,
            pages: 0
          });
        }
      } else {
        showToast(response.message || "Không thể xóa lịch sử thi. Vui lòng thử lại.", { type: "error" });
      }
    } catch (error) {
      console.error("Error deleting exam history:", error);
      showToast("Đã xảy ra lỗi khi xóa lịch sử thi.", { type: "error" });
    }
  };

  const renderExamHistoryForm = () => {
    console.log("orders", orders);
    return(
      <div
          className="bg-white" 
          style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 5, padding: 30}}
          >
        <h4>Lịch sử thi</h4>
        <p style={{paddingBottom: 10}}>Lịch sử tham gia thi của bạn</p>
        <hr></hr>
        <Form
          className="mt-2"
          ref={formRef}
          model={userInfoFormModel}
          onChange={setUserInfoFormValue}
          formValue={userInfoFormValue}
          fluid
        >
          <Table
            autoHeight
            hover
            bordered
            cellBordered
            data={orders}
            loading={!orders.length}
            wordWrap
            style={{ width: '100%' }}
          >
          
            <Column align="left"  flexGrow={1}>
              <HeaderCell style={{ fontSize: 16, fontWeight: 500}}>Tên Đề thi</HeaderCell>
              <Cell>
                {(rowData) => (
                  <span type="button" onClick={() => openResultPreview(rowData?.id)}>
                    {rowData.course_info?.title || rowData.quiz_name || rowData.items?.[0]?.product_name || "N/A"}
                  </span>
                )}
              </Cell>
            </Column>
            <Column align="center" width={300}>
              <HeaderCell style={{ fontSize: 16, fontWeight: 500}}>Ngày thi</HeaderCell>
              <Cell>
                {rowData => formatDate(rowData.createdAt || rowData.created_at)}
              </Cell>
            </Column>

            <Column align="center" width={100}>
              <HeaderCell style={{ fontSize: 16, fontWeight: 500}}>Cấp độ</HeaderCell>
              <Cell>
                {rowData => {
                  const level = rowData.course_info?.level || rowData.level;
                  // Map level values to display values if needed
                  const levelMap = {
                    'basic': 'N5',
                    'normal': 'N4',
                    'medium': 'N3',
                    'advanced': 'N2',
                    'expert': 'N1'
                  };
                  return levelMap[level] || level || 'N/A';
                }}
              </Cell>
            </Column>

            <Column align="center" width={100}>
              <HeaderCell style={{ fontSize: 16, fontWeight: 500}}>Tổng điểm</HeaderCell>
              <Cell>
                {rowData => {
                  const score = rowData.score || rowData.total_score || 0;
                  return `${score}`;
                }}
              </Cell>
            </Column>

            {/* New column for delete button */}
            <Column align="center" width={80}>
              <HeaderCell style={{ fontSize: 16, fontWeight: 500}}></HeaderCell>
              <Cell>
                {rowData => (
                  <IconButton
                    appearance="subtle"
                    color="red"
                    icon={<MdDelete />}
                    size="sm"
                    title="Xóa lịch sử thi"
                    onClick={() => {
                      if (window.confirm('Bạn có chắc chắn muốn xóa lịch sử thi này?')) {
                        handleDeleteExamHistory(rowData.id);
                      }
                    }}
                  />
                )}
              </Cell>
            </Column>
          </Table>
          <div style={{display: 'flex', justifyContent: 'center', paddingTop: 10}}>
            <Pagination
              prev
              last
              next
              first
              size="xs"
              total={pagination.total}
              limit={pagination.limit}
              maxButtons={5}
              activePage={activePage}
              onChangePage={handlePageChange}
              className="mt-3"
            />
          </div>
          <div className="text-center mt-2 text-muted">
            <small>
              Hiển thị {orders.length} trong tổng số {pagination.total} kết quả 
              (Trang {pagination.page}/{pagination.pages})
            </small>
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
          ref={passwordformRef}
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
            {/* {screenSize.isGreaterThan.lg && <Divider className="mt-2 mb-0" style={{height:"10em"}} vertical />} */}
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

  // Add state for notes management
  const [notes, setNotes] = useState([]);
  const [isNotesLoading, setIsNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState(null);
  const [notesPagination, setNotesPagination] = useState({
    total: 0,
    page: 1,
    limit: 5,
    pages: 0
  });
  const [notesActivePage, setNotesActivePage] = useState(1);
  const [activeNotePanel, setActiveNotePanel] = useState('list'); // 'list', 'view', 'edit', 'create'
  const [currentNote, setCurrentNote] = useState(null);
  const [noteFormValue, setNoteFormValue] = useState({
    title: '',
    content: ''
  });
  
  // Load notes when tab is selected
  useEffect(() => {
    if (activeTab === TABS.NOTES) {
      fetchNotes(notesActivePage);
    }
  }, [activeTab, notesActivePage]);
  
  // Function to fetch notes
  const fetchNotes = async (page = 1) => {
    setIsNotesLoading(true);
    setNotesError(null);
    try {
      // Assuming noteService has pagination support
      const response = await noteService.getNotes(page, 5); // 5 notes per page
      if (response && response.success) {
        setNotes(response.data || []);
        setNotesPagination(response.pagination || {
          total: 0,
          page: page,
          limit: 5,
          pages: 0
        });
      }
    } catch (err) {
      setNotesError('Failed to load notes. Please try again later.');
      console.error(err);
    } finally {
      setIsNotesLoading(false);
    }
  };

  const handleNotePageChange = (newPage) => {
    setNotesActivePage(newPage);
  };
  
  const handleAddNote = () => {
    setNoteFormValue({ title: '', content: '' });
    setCurrentNote(null);
    setActiveNotePanel('create');
  };
  
  const handleEditNote = (note) => {
    setNoteFormValue({
      title: note.title || '',
      content: note.content || ''
    });
    setCurrentNote(note);
    setActiveNotePanel('edit');
  };
  
  const handleViewNote = (note) => {
    setNoteFormValue({
      title: note.title || '',
      content: note.content || ''
    });
    setCurrentNote(note);
    setActiveNotePanel('view');
  };
  
  const handleBackToNotesList = () => {
    setActiveNotePanel('list');
  };
  
  const handleDeleteNote = async (noteId) => {
    if (!noteId) {
      setNotesError('Cannot delete note: Invalid note ID');
      return;
    }
    
    try {
      const success = await noteService.deleteNote(noteId);
      if (success) {
        // Refresh notes list after deletion
        fetchNotes(notesActivePage);
        // If we're viewing/editing this note, go back to list
        if (currentNote && currentNote.id === noteId) {
          setActiveNotePanel('list');
        }
      }
    } catch (err) {
      setNotesError('Failed to delete note. Please try again later.');
      console.error(err);
    }
  };
  
  const handleCreateNote = async () => {
    if (!noteFormValue.title || !noteFormValue.content) {
      setNotesError('Title and content are required');
      return;
    }
    
    try {
      const newNote = await noteService.createNote(noteFormValue);
      if (newNote) {
        // Refresh notes list after creation
        fetchNotes(notesActivePage);
        setActiveNotePanel('list');
      }
    } catch (err) {
      setNotesError('Failed to create note. Please try again later.');
      console.error(err);
    }
  };
  
  const handleUpdateNote = async () => {
    if (!currentNote || !currentNote.id || !noteFormValue.title || !noteFormValue.content) {
      setNotesError('Cannot update note: Missing required information');
      return;
    }
    
    try {
      const updatedNote = await noteService.updateNote(currentNote.id, noteFormValue);
      if (updatedNote) {
        // Refresh notes list after update
        fetchNotes(notesActivePage);
        setActiveNotePanel('list');
      }
    } catch (err) {
      setNotesError('Failed to update note. Please try again later.');
      console.error(err);
    }
  };
  
  // Function to render notes tab content
  const renderNotesTab = () => {
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    if (activeNotePanel === 'list') {
      return (
        <div
          className="bg-white" 
          style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 5, padding: 30}}
        >
          <FlexboxGrid justify="space-between" align="middle" className="mb-4">
            <FlexboxGrid.Item>
              <h4>Ghi chú của bạn</h4>
              <p>Quản lý ghi chú cá nhân</p>
            </FlexboxGrid.Item>
            <FlexboxGrid.Item>
              <Button 
                appearance="primary" 
                color="green" 
                onClick={handleAddNote}
                startIcon={<MdAdd />}
              >
                Tạo ghi chú
              </Button>
            </FlexboxGrid.Item>
          </FlexboxGrid>
          
          <hr />
          
          {isNotesLoading ? (
            <div className="text-center py-5">
              <Loader content="Đang tải ghi chú..." />
            </div>
          ) : notesError ? (
            <Message type="error" className="my-4">
              {notesError}
            </Message>
          ) : notes.length > 0 ? (
            <>
              <List hover>
                {notes.map((note) => (
                  <List.Item key={note.id} className="p-3">
                    <FlexboxGrid align="middle">
                      <FlexboxGrid.Item colspan={18}>
                        <h6 
                          style={{
                            fontWeight: 'bold',
                            marginBottom: '5px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {note.title}
                        </h6>
                        <div style={{fontSize: '12px', color: '#666'}}>
                          {formatDate(note.created_at || note.createdAt)}
                        </div>
                      </FlexboxGrid.Item>
                      <FlexboxGrid.Item colspan={6} style={{textAlign: 'right'}}>
                        <Button 
                          appearance="ghost" 
                          size="sm" 
                          onClick={() => handleViewNote(note)}
                          title="Xem ghi chú"
                        >
                          <MdVisibility />
                        </Button>
                        <Button 
                          appearance="ghost" 
                          size="sm"
                          onClick={() => handleEditNote(note)}
                          title="Sửa ghi chú"
                        >
                          <MdEdit />
                        </Button>
                        <Button 
                          appearance="ghost" 
                          color="red" 
                          size="sm"
                          onClick={() => handleDeleteNote(note.id)}
                          title="Xóa ghi chú"
                        >
                          <MdDelete />
                        </Button>
                      </FlexboxGrid.Item>
                    </FlexboxGrid>
                  </List.Item>
                ))}
              </List>
              
              <div className="text-center mt-4">
                <Pagination
                  prev
                  next
                  first
                  last
                  ellipsis
                  boundaryLinks
                  maxButtons={5}
                  size="xs"
                  layout={['total', '-', 'pager', '-', 'limit', '-', 'skip']}
                  total={notesPagination.total}
                  limitOptions={[5, 10, 20]}
                  limit={notesPagination.limit}
                  activePage={notesActivePage}
                  onChangePage={handleNotePageChange}
                />
              </div>
            </>
          ) : (
            <div className="text-center p-5">
              <p>Bạn chưa có ghi chú nào. Hãy tạo ghi chú đầu tiên!</p>
              <Button 
                appearance="primary" 
                color="green" 
                onClick={handleAddNote}
                className="mt-3"
              >
                Tạo ghi chú mới
              </Button>
            </div>
          )}
        </div>
      );
    } else {
      // View or edit note
      const isReadOnly = activeNotePanel === 'view';
      return (
        <div
          className="bg-white" 
          style={{boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', borderRadius: 5, padding: 30}}
        >
          <FlexboxGrid justify="space-between" align="middle" className="mb-4">
            <FlexboxGrid.Item>
              <Button
                appearance="subtle"
                startIcon={<MdArrowBack />}
                onClick={handleBackToNotesList}
              >
                Quay lại
              </Button>
              <span className="ml-3">
                {isReadOnly ? 'Xem ghi chú' : activeNotePanel === 'create' ? 'Tạo ghi chú mới' : 'Chỉnh sửa ghi chú'}
              </span>
            </FlexboxGrid.Item>
            {!isReadOnly && (
              <FlexboxGrid.Item>
                <Button
                  appearance="primary"
                  color="green"
                  onClick={activeNotePanel === 'create' ? handleCreateNote : handleUpdateNote}
                >
                  {activeNotePanel === 'create' ? 'Lưu' : 'Cập nhật'}
                </Button>
              </FlexboxGrid.Item>
            )}
          </FlexboxGrid>
          
          <hr />
          
          {notesError && (
            <Message type="error" className="mb-4">
              {notesError}
            </Message>
          )}
          
          <Form
            fluid
            formValue={noteFormValue}
            onChange={!isReadOnly ? setNoteFormValue : undefined}
            readOnly={isReadOnly}
          >
            {isReadOnly && currentNote && (
              <div style={{marginBottom: '15px', fontSize: '12px', color: '#666'}}>
                Ngày tạo: {formatDate(currentNote.created_at || currentNote.createdAt)}
              </div>
            )}
            <Form.Group>
              <Form.ControlLabel>Tiêu đề</Form.ControlLabel>
              <Form.Control name="title" />
            </Form.Group>
            <Form.Group>
              <Form.ControlLabel>Nội dung</Form.ControlLabel>
              <Form.Control
                name="content"
                rows={12}
                accepter={Input}
                componentClass="textarea"
              />
            </Form.Group>
          </Form>
        </div>
      );
    }
  };

  // Update renderTab to include the new Progress Report tab
  const renderTab = () => {
    const tabsMap = {
      [TABS.USER_INFO]: renderUserInforForm,
      [TABS.CHANGE_PWD]: renderPasswordForm,
      [TABS.EXAM_HISTORY]: renderExamHistoryForm,
      [TABS.NOTES]: renderNotesTab,
      [TABS.ACTIVE_CODE]: renderActivateCode,
      [TABS.PROGRESS_REPORT]: () => <StudentProgressReport />, // Add this line to render the progress report
    };
    if (!tabsMap[activeTab]) {
      return <div></div>;
    }
    return tabsMap[activeTab]();
  };

  // Add state to control if navigation drawer is open
  const [isNavOpen, setIsNavOpen] = useState(true);
  
  // Function to toggle navigation drawer
  const toggleNav = () => setIsNavOpen(!isNavOpen);
  const dispatch = useDispatch();
  // Properly implement logout function based on NavigationBar.jsx
  const handleLogout = async () => {
    try {
      // await authService.signOut();
      // Redirect to home page after logout
      dispatch(logout());
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      showToast("Logout failed. Please try again.", { type: "error" });
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    router.push({
      pathname: router.pathname,
      query: { ...router.query, tab },
    }, undefined, { shallow: true });
  };
  const isMobile = screenSize.isSmallerThan.md;

  return (
    <PageContainer
      className="bg-light"
    >
      <div className="profile-page-container" style={{ position: 'relative', minHeight: 'calc(100vh - 64px)' }}>
        {/* Navigation Panel - Absolute positioned */}
        {isMobile ? null :(
          <>
            <div 
              className="profile-nav-container" 
              style={{ 
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: isNavOpen ? '20%' : '0%',
                height: '100%',
                backgroundColor: '#f8f9fa',
                zIndex: 100,
                padding: 0,
                margin: 0,
                boxSizing: 'border-box',
                transition: 'width 0.3s ease-in-out',
                overflowY: 'hidden'
              }}
            >
              {/* User Information Section */}
              <div 
                style={{
                  padding: '20px 15px',
                  backgroundColor: '#ccefdc',
                  borderBottom: '1px solid #c8e6c9',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <h4 style={{ margin: '8px 0', color: '#02B150', fontWeight: 'bold' }}>
                  {user.name || "User"}
                </h4>
                {/* <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'black', wordBreak: 'break-word' }}>
                  {user.email}
                </p> */}
                <div className="d-flex justify-content-center align-items-center flex-column gap-1 pt-1">
                  <Tag
                    className=""
                    style={{
                      background:
                        user.type === "free" || (user.expiredAt && new Date(user.expiredAt) < new Date())
                          ? "#10B981"
                          : "linear-gradient(to bottom right, #f6d365 0%, #fda085 100%)",
                      color: "white",
                      borderRadius: "20px",
                      padding: "0 10px 0 10px",
                    }}
                  >
                    {user.type === "free" || (user.expiredAt && new Date(user.expiredAt) < new Date()) ? "free" : user.type}
                  </Tag>

                  {user.type !== "free" && user.expiredAt && new Date(user.expiredAt) >= new Date() && (
                    <p style={{ margin: "0 0 8px", fontSize: "14px", color: "black", wordBreak: "break-word" }}>
                      (Hạn: {new Date(user.expiredAt).toLocaleDateString("vi-VN")})
                    </p>
                  )}
                </div>

              </div>

              <Nav
                activeKey={activeTab}
                onSelect={handleTabChange}
                appearance="subtle"
                vertical={true}
                reversed
                style={{ 
                  boxShadow: 'rgba(0, 0, 0, 0.09) 0px 3px 12px', 
                  borderRadius: 0,
                  backgroundColor: '#ccefdc',
                  margin: 0,
                  padding: 0,
                  width: '100%',
                  height: '100%', // Adjust for user info section
                  overflow: 'hidden'
                }}
              >
                <Nav.Item
                  eventKey={TABS.USER_INFO}
                  className={clsx({ "bg-light": activeTab === TABS.USER_INFO })}
                  icon={<MdPerson color="green" />}
                  style={{ 
                    padding: '15px 20px',
                    borderBottom: '1px solid #f0f0f0',
                    color: activeTab === TABS.USER_INFO ? '#02B150' : 'inherit'
                  }}
                >
                  <span className="nav-text" style={{ 
                    color: activeTab === TABS.USER_INFO ? '#02B150' : 'inherit',
                    fontWeight: 'bold'
                  }}>
                    {tProfile("account_information")}
                  </span>
                </Nav.Item>
                <Nav.Item
                  eventKey={TABS.PROGRESS_REPORT}
                  className={clsx({ "bg-light": activeTab === TABS.PROGRESS_REPORT })}
                  icon={<MdInsertChart color="green" />}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid #f0f0f0',
                    color: activeTab === TABS.PROGRESS_REPORT ? '#02B150' : 'inherit'
                  }}
                >
                  <span className="nav-text" style={{ 
                    color: activeTab === TABS.PROGRESS_REPORT ? '#02B150' : 'inherit',
                    fontWeight: 'bold'
                  }}>
                    Thống kê
                  </span>
                </Nav.Item>
                <Nav.Item
                  eventKey={TABS.EXAM_HISTORY}
                  className={clsx({ "bg-light": activeTab === TABS.EXAM_HISTORY })}
                  icon={<MdHistory color="green"/>}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid #f0f0f0',
                    color: activeTab === TABS.EXAM_HISTORY ? '#02B150' : 'inherit'
                  }}
                >
                  <span className="nav-text" style={{ 
                    color: activeTab === TABS.EXAM_HISTORY ? '#02B150' : 'inherit',
                    fontWeight: 'bold'
                  }}>
                    Lịch sử làm bài
                  </span>
                </Nav.Item>
                {/* <Nav.Item
                  eventKey={TABS.CHANGE_PWD}
                  className={clsx({ "bg-light": activeTab === TABS.CHANGE_PWD })}
                  icon={<MdVpnKey  color="green"/>}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid #f0f0f0',
                    color: activeTab === TABS.CHANGE_PWD ? '#02B150' : 'inherit'
                  }}
                >
                  <span className="nav-text" style={{ 
                    color: activeTab === TABS.CHANGE_PWD ? '#02B150' : 'inherit',
                    fontWeight: 'bold'
                  }}>
                    {tProfile("change_password")}
                  </span>
                </Nav.Item> */}
                <Nav.Item
                  eventKey={TABS.ACTIVE_CODE}
                  className={clsx({ "bg-light": activeTab === TABS.ACTIVE_CODE })}
                  icon={<MdDiscount color="green" />}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid #f0f0f0',
                    color: activeTab === TABS.ACTIVE_CODE ? '#02B150' : 'inherit'
                  }}
                >
                  <span className="nav-text" style={{ 
                    color: activeTab === TABS.ACTIVE_CODE ? '#02B150' : 'inherit',
                    fontWeight: 'bold'
                  }}>
                    Voucher kích hoạt
                  </span>
                </Nav.Item>
                <Nav.Item
                  icon={<MdLogout color="green"/>}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid #f0f0f0',
                    marginTop: 'auto' // Push to bottom
                  }}
                  onClick={handleLogout}
                >
                  <span className="nav-text" style={{ fontWeight: 'bold' }}>
                    Đăng xuất
                  </span>
                </Nav.Item>
              </Nav>
            </div>
          
            {/* Toggle Button for Navigation Drawer */}
            <div
              style={{
                position: 'absolute',
                left: isNavOpen ? 'calc(20% - 20px)' : '0px',
                top: '50%',
                transform: 'translateY(-50%)',
                height: '60px',
                backgroundColor: '#02B150',
                borderRadius: isNavOpen ? '30px 0px 0px 30px' : "0px 30px 30px 0px",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 101,
                transition: 'left 0.3s ease-in-out',
                boxShadow: '2px 0 5px rgba(0,0,0,0.1)'
              }}
              onClick={toggleNav}
            >
              {isNavOpen ? (
                <MdArrowBack color="white" size={20} />
              ) : (
                <MdArrowRight color="white" size={20} />
              )}
            </div>
            
          </>
          )}
          {/* Content Section - Responsive to drawer state */}
          <div 
            className="profile-content-container" 
            style={{ 
              marginLeft: isMobile 
                          ? '0' 
                          :isNavOpen ? '20%' : '0', 
              width: isMobile 
                     ? '100%' 
                     : isNavOpen ? '80%' : '100%', 
              minHeight: 'calc(100vh - 64px)',
              overflowY: 'auto',
              backgroundColor: '#f5f5f5',
              padding: '20px',
              boxSizing: 'border-box',
              transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out'
            }}
          >
            <div className="profile-content-wrapper">
              {renderTab()}
            </div>
          </div>

      </div>
    </PageContainer>
  );
}

export default ProfilePage;

