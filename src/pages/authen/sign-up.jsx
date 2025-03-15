import React, { useEffect, useRef, useState } from "react";
import {
  Form,
  Button,
  InputGroup,
  Schema,
  SelectPicker,
  Row,
  Col,
} from "rsuite";
import EyeIcon from "@rsuite/icons/legacy/Eye";
import EyeSlashIcon from "@rsuite/icons/legacy/EyeSlash";
import Link from "next/link";
import { resetAuthState } from "@/redux/auth/authSlice";
import { register, login } from "@/redux/auth/authThunk";
import { useDispatch, useSelector } from "react-redux";
import useMessage from "@/hooks/useMessage";
import { useRouter } from "next/router";
import PageContainer from "@/components/common/PageContainer";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";
import { useBodyClass } from "@/hooks/useBodyClass";
import useSelectData from "@/hooks/useSelectData";

const { StringType } = Schema.Types;

export async function getStaticProps({ locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales(localeItems.signUp, localeItems.formRule)
  );

  return {
    props: {
      ...translation,
    },
  };
}

const SignUp = () => {
  const { genderData, levelData, countryData } = useSelectData();
  const [showPassword, setShowPassword] = useState(false);

  const [formValue, setFormValue] = useState({
    name: "",
    email: "",
    level: "",
    password: "",
    confirmPassword: "",
  });

  const {
    isLoggedIn = false,
    isRegistered = false,
    isLoading = false,
    error = null,
  } = useSelector((state) => state.auth);

  const formRef = useRef(null);

  const router = useRouter();
  const { showToast } = useMessage();
  const dispatch = useDispatch();

  const { t: tCommon } = useLocale(localeItems.common);
  const { t: tButton } = useLocale(localeItems.button);
  const { t: tSignUp } = useLocale(localeItems.signUp);
  const { t: tFormRule } = useLocale(localeItems.formRule);

  const formModel = Schema.Model({
    name: StringType()
      .maxLength(30, tFormRule("name_maxlen_rule"))
      .isRequired(tFormRule("require_field_message")),
    email: StringType()
      .isEmail(tFormRule("invalid_email_message"))
      .isRequired(tFormRule("require_field_message")),
    level: StringType()
      .isRequired(tFormRule("require_field_message")),
    password: StringType()
      .minLength(8, tFormRule("min_8_character"))
      .containsUppercaseLetter(tFormRule("uppercase_rule"))
      .containsLowercaseLetter(tFormRule("lowercase_rule"))
      .isRequired(tFormRule("require_field_message")),
    confirmPassword: StringType()
      .addRule((value, data) => value === data.password, tFormRule("password_not_match"))
      .isRequired(tFormRule("require_field_message")),
  });

  const handleRegister = async () => {
    try {
      // Kiểm tra toàn bộ form
      const isFormValid = await formRef.current.checkAsync();
  
      if (isFormValid) {
        // Nếu form hợp lệ, dispatch action register
        dispatch(
          register({
            name: formValue.name,
            email: formValue.email,
            level: formValue.level,
            password: formValue.password,
            confirmPassword: formValue.confirmPassword,
          })
        );
      }
    } catch (error) {
      // Nếu form không hợp lệ, hiển thị thông báo lỗi cụ thể
      if (error && error.errors) {
        error.errors.forEach((err) => {
          showToast(err.errorMessage, { type: "error" });
        });
      } else {
        showToast("Xin vui lòng kiểm tra lại thông tin!", { type: "error" });
      }
    }
  };

  useEffect(() => {
    if (isRegistered) {
      showToast(tSignUp("Chúc mừng! Bạn đã trở thành viên của chúng tôi."), {
        type: "success",
      });
      dispatch(
        login({
          email:formValue.email,
          password: formValue.password,
        })
      );
      
      dispatch(resetAuthState());
      // navigate to sign-in page after registering successfully
      const redirectUrl = router.query.redirectUrl || "/";
      router.replace(redirectUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRegistered, router]);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/");
    } else {
      // reset auth state when user access sign-up page
      dispatch(resetAuthState());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  useEffect(() => {
    if (error) {
      showToast(error, { type: "error" });

      // reset error to avoid error message is shown up when user navigates to sign-in page
      dispatch(
        resetAuthState({
          error: null,
          errorCode: null,
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  useBodyClass("background-login");

  // Hàm toggle hiển thị mật khẩu
  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <PageContainer metaData={{ title: tSignUp("meta_title") }}>
      <Row className="d-flex flex-wrap align-items-center my-4 flex-column-reverse flex-md-row full-height">
        <Col xs={24} md={12} className="d-flex justify-content-center align-items-center">
          <div className="border-logo">
            <a href="/">
              <img
                className="img-fluid rounded"
                loading="lazy"
                src="/images/logo-jlpt.png"
                alt="About Us"
              />
            </a>
          </div>
        </Col>
        <Col xs={24} md={12} className="pb-3">
          <div className="d-flex justify-content-center align-items-center">
            <Form
              className="form"
              ref={formRef}
              model={formModel}
              fluid
              onChange={setFormValue}
              formValue={formValue}
              onSubmit={handleRegister} // Add onSubmit handler here
            >
              <h2 className="form-title-login">Đăng ký</h2>
              {/* name Field */}
              <div className="flex-column">
                <label>Name</label>
              </div>
              <div className="inputForm">
                <input
                  placeholder="Name"
                  className="input"
                  type="text"
                  value={formValue.name}
                  onChange={(e) => setFormValue((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>

              {/* Email Field */}
              <div className="flex-column">
                <label>Email</label>
              </div>
              <div className="inputForm">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} viewBox="0 0 32 32" height={20}>
                  <g data-name="Layer 3" id="Layer_3">
                    <path d="m30.853 13.87a15 15 0 0 0 -29.729 4.082 15.1 15.1 0 0 0 12.876 12.918 15.6 15.6 0 0 0 2.016.13 14.85 14.85 0 0 0 7.715-2.145 1 1 0 1 0 -1.031-1.711 13.007 13.007 0 1 1 5.458-6.529 2.149 2.149 0 0 1 -4.158-.759v-10.856a1 1 0 0 0 -2 0v1.726a8 8 0 1 0 .2 10.325 4.135 4.135 0 0 0 7.83.274 15.2 15.2 0 0 0 .823-7.455zm-14.853 8.13a6 6 0 1 1 6-6 6.006 6.006 0 0 1 -6 6z" />
                  </g>
                </svg>
                <input
                  placeholder="Email"
                  className="input"
                  type="text"
                  value={formValue.email}
                  onChange={(e) => setFormValue((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
              
              <Form.Group>
                <div className="flex-column">
                  <label>Cấp độ *</label>
                </div>
                <SelectPicker 
                  name="level" 
                  data={levelData} 
                  placeholder="Chọn cấp độ" 
                  style={{ width: "100%" }}
                  onSelect={(value) => {
                    setFormValue((prev) => ({ ...prev, level: value }));
                  }}  
                />
              </Form.Group>
                
              {/* Password Field */}
              <div className="flex-column">
                <label>{tSignUp("password")}</label>
              </div>
              <div className="inputForm">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} viewBox="-64 0 512 512" height={20}>
                  <path d="m336 512h-288c-26.453125 0-48-21.523438-48-48v-224c0-26.476562 21.546875-48 48-48h288c26.453125 0 48 21.523438 48 48v224c0 26.476562-21.546875 48-48 48zm-288-288c-8.8125 0-16 7.167969-16 16v224c0 8.832031 7.1875 16 16 16h288c8.8125 0 16-7.167969 16-16v-224c0-8.832031-7.1875-16-16-16zm0 0" />
                  <path d="m304 224c-8.832031 0-16-7.167969-16-16v-80c0-52.929688-43.070312-96-96-96s-96 43.070312-96 96v80c0 8.832031-7.167969 16-16 16s-16-7.167969-16-16v-80c0-70.59375 57.40625-128 128-128s128 57.40625 128 128v80c0 8.832031-7.167969 16-16 16zm0 0" />
                </svg>
                <input
                  placeholder={tSignUp("password")}
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={formValue.password}
                  onChange={(e) => setFormValue((prev) => ({ ...prev, password: e.target.value }))}
                />
                {/* Icon mắt để toggle hiển thị mật khẩu */}
                <span onClick={toggleShowPassword} style={{ cursor: "pointer", marginLeft: "10px" }}>
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </span>
              </div>

              {/* Confirm Password Field */}
              <div className="flex-column">
                <label>{tSignUp("confirm_password")}</label>
              </div>
              <div className="inputForm">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} viewBox="-64 0 512 512" height={20}>
                  <path d="m336 512h-288c-26.453125 0-48-21.523438-48-48v-224c0-26.476562 21.546875-48 48-48h288c26.453125 0 48 21.523438 48 48v224c0 26.476562-21.546875 48-48 48zm-288-288c-8.8125 0-16 7.167969-16 16v224c0 8.832031 7.1875 16 16 16h288c8.8125 0 16-7.167969 16-16v-224c0-8.832031-7.1875-16-16-16zm0 0" />
                  <path d="m304 224c-8.832031 0-16-7.167969-16-16v-80c0-52.929688-43.070312-96-96-96s-96 43.070312-96 96v80c0 8.832031-7.167969 16-16 16s-16-7.167969-16-16v-80c0-70.59375 57.40625-128 128-128s128 57.40625 128 128v80c0 8.832031-7.167969 16-16 16zm0 0" />
                </svg>
                <input
                  placeholder={tSignUp("confirm_password")}
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={formValue.confirmPassword}
                  onChange={(e) => setFormValue((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                />
              </div>

              {/* Submit Button */}
              <Button
                appearance="primary"
                type="submit"
                onClick={handleRegister}
                loading={isLoading}
                disabled={isLoading || isRegistered}
                className="button-submit"
              >
                {tButton("create")}
              </Button>

              {/* Error Message */}
              {error && (
                <div className="error-message" style={{ color: "red", marginTop: "10px" }}>
                  {error}
                </div>
              )}

              {/* Sign In Link */}
              <p className="p">
                {tSignUp("already_have_an_account")}{" "}
                <Link href="/authen/sign-in" className="span" style={{ color: "rgba(0, 177, 79, 1)" }}>
                  {tSignUp("sign_in_here")}
                </Link>
              </p>

              {/* Social Login */}
              {/* <p className="p line">{tSignUp("or_with")}</p>
              <div className="flex-row">
                <button className="btn google" type="button">
                  <svg xmlSpace="preserve" style={{ enableBackground: 'new 0 0 512 512' }} viewBox="0 0 512 512" y="0px" x="0px" xmlnsXlink="http://www.w3.org/1999/xlink" xmlns="http://www.w3.org/2000/svg" id="Layer_1" width={20} version="1.1">
                    <path d="M113.47,309.408L95.648,375.94l-65.139,1.378C11.042,341.211,0,299.9,0,256c0-42.451,10.324-82.483,28.624-117.732h0.014l57.992,10.632l25.404,57.644c-5.317,15.501-8.215,32.141-8.215,49.456C103.821,274.792,107.225,292.797,113.47,309.408z" style={{ fill: '#FBBB00' }} />
                    <path d="M507.527,208.176C510.467,223.662,512,239.655,512,256c0,18.328-1.927,36.206-5.598,53.451c-12.462,58.683-45.025,109.925-90.134,146.187l-0.014-0.014l-73.044-3.727l-10.338-64.535c29.932-17.554,53.324-45.025,65.646-77.911h-136.89V208.176h138.887L507.527,208.176L507.527,208.176z" style={{ fill: '#518EF8' }} />
                    <path d="M416.253,455.624l0.014,0.014C372.396,490.901,316.666,512,256,512c-97.491,0-182.252-54.491-225.491-134.681l82.961-67.91c21.619,57.698,77.278,98.771,142.53,98.771c28.047,0,54.323-7.582,76.87-20.818L416.253,455.624z" style={{ fill: '#28B446' }} />
                    <path d="M419.404,58.936l-82.933,67.896c-23.335-14.586-50.919-23.012-80.471-23.012c-66.729,0-123.429,42.957-143.965,102.724l-83.397-68.276h-0.014C71.23,56.123,157.06,0,256,0C318.115,0,375.068,22.126,419.404,58.936z" style={{ fill: '#F14336' }} />
                  </svg>
                  Google
                </button>
              </div> */}
            </Form>
          </div>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default SignUp;
