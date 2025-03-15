import React, { useState } from "react";
import { Form, Button, Panel, Stack, Schema, Row, Col } from "rsuite";
import Link from "next/link";
import Brand from "@/components/Brand";
import useInput from "@/hooks/useInput";
import { useBodyClass } from "@/hooks/useBodyClass";

// redux
import { login } from "@/redux/auth/authThunk";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { useRouter } from "next/router";
import useMessage from "@/hooks/useMessage";
import PageContainer from "@/components/common/PageContainer";
import { resetAuthState, setAuthState } from "@/redux/auth/authSlice";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { combineListLocales, localeItems } from "@/config/localeConfig";
import LanguageSwitch from "@/components/Navigation/LanguageSwitch";
import useLocale from "@/hooks/useLocale";

const { StringType } = Schema.Types;

export async function getStaticProps({ locale }) {
  const translation = await serverSideTranslations(
    locale,
    combineListLocales(localeItems.signIn, localeItems.formRule)
  );

  return {
    props: {
      ...translation,
    },
  };
}

const SignIn = () => {
  const email = useInput("");
  const password = useInput("");
  const [showPassword, setShowPassword] = useState(false); // State để toggle hiển thị mật khẩu
  const {
    isLoggedIn = false,
    isLoading = false,
    error = null,
    errorCode = null,
  } = useSelector((state) => state.auth);

  const { showToast } = useMessage();

  const dispatch = useDispatch();
  const router = useRouter();

  const { t: tCommon } = useLocale(localeItems.common);
  const { t: tButton } = useLocale(localeItems.button);
  const { t: tSignIn } = useLocale(localeItems.signIn);
  const { t: tFormRule } = useLocale(localeItems.formRule);

  const formModel = Schema.Model({
    email: StringType()
      .isEmail(tFormRule("invalid_email_message"))
      .isRequired(tFormRule("require_field_message")),
    password: StringType().isRequired(tFormRule("require_field_message")),
  });

  const handleLogin = async (event) => {
    event.preventDefault();
    if (email.value && password.value) {
      await dispatch(
        login({
          email: email.value,
          password: password.value,
        })
      );
    }
  };

  const navigateToRegister = () => {
    dispatch(resetAuthState());
  };

  useEffect(() => {
    if (isLoggedIn) {
      // navigate to redirectUrl or home page after login successfully
      const redirectUrl = router.query.redirectUrl || "/";
      router.replace(redirectUrl);
    }
  }, [isLoggedIn, router]);

  useEffect(() => {
    if (error) {
      showToast(error, { type: "error", duration: 5000 });
      // reset error to avoid error message is shown up when user navigates to sign-in page
      dispatch(
        setAuthState({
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
    <PageContainer metaData={{ title: tSignIn("meta_title") }}>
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
            <Form className="form" onSubmit={handleLogin} model={formModel}>
              {/* Title */}
              <h2 className="form-title-login">Đăng nhập</h2>
              {/* Email Field */}
              <div className="flex-column">
                <label>{tSignIn("email_address")}</label>
              </div>
              <div className="inputForm">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} viewBox="0 0 32 32" height={20}>
                  <g data-name="Layer 3" id="Layer_3">
                    <path d="m30.853 13.87a15 15 0 0 0 -29.729 4.082 15.1 15.1 0 0 0 12.876 12.918 15.6 15.6 0 0 0 2.016.13 14.85 14.85 0 0 0 7.715-2.145 1 1 0 1 0 -1.031-1.711 13.007 13.007 0 1 1 5.458-6.529 2.149 2.149 0 0 1 -4.158-.759v-10.856a1 1 0 0 0 -2 0v1.726a8 8 0 1 0 .2 10.325 4.135 4.135 0 0 0 7.83.274 15.2 15.2 0 0 0 .823-7.455zm-14.853 8.13a6 6 0 1 1 6-6 6.006 6.006 0 0 1 -6 6z" />
                  </g>
                </svg>
                <input
                  placeholder={tSignIn("email_address")}
                  className="input"
                  type="text"
                  value={email.value}
                  onChange={email.onChange}
                />
              </div>

              {/* Password Field */}
              <div className="flex-column">
                <label>{tSignIn("password")}</label>
              </div>
              <div className="inputForm">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} viewBox="-64 0 512 512" height={20}>
                  <path d="m336 512h-288c-26.453125 0-48-21.523438-48-48v-224c0-26.476562 21.546875-48 48-48h288c26.453125 0 48 21.523438 48 48v224c0 26.476562-21.546875 48-48 48zm-288-288c-8.8125 0-16 7.167969-16 16v224c0 8.832031 7.1875 16 16 16h288c8.8125 0 16-7.167969 16-16v-224c0-8.832031-7.1875-16-16-16zm0 0" />
                  <path d="m304 224c-8.832031 0-16-7.167969-16-16v-80c0-52.929688-43.070312-96-96-96s-96 43.070312-96 96v80c0 8.832031-7.167969 16-16 16s-16-7.167969-16-16v-80c0-70.59375 57.40625-128 128-128s128 57.40625 128 128v80c0 8.832031-7.167969 16-16 16zm0 0" />
                </svg>
                <input
                  placeholder={tSignIn("password")}
                  className="input"
                  type={showPassword ? "text" : "password"} // Toggle type giữa text và password
                  value={password.value}
                  onChange={password.onChange}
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

              {/* Remember Me and Forgot Password */}
              <div className="d-flex" style={{ flexDirection: "row-reverse" }}>
                <Link href="/authen/forgot-password" className="span" style={{ color: "rgba(0, 177, 79, 1)" }}>
                  {tSignIn("forgot_password")}
                </Link>
              </div>

              {/* Submit Button */}
              <Button
                appearance="primary"
                type="submit"
                onClick={handleLogin}
                loading={isLoading}
                disabled={isLoading}
                className="button-submit"
              >
                {tButton("sign_in")}
              </Button>

              {/* Error Message */}
              {error && (
                <div className="error-message" style={{ color: "red", marginTop: "10px" }}>
                  {error} {errorCode && `(Error Code: ${errorCode})`}
                </div>
              )}

              {/* Sign Up Link */}
              <p className="p">
                {tSignIn("new_here")}{" "}
                <Link href="/authen/sign-up" className="span" onClick={navigateToRegister} style={{ color: "rgba(0, 177, 79, 1)" }}>
                  {tSignIn("create_an_account")}
                </Link>
              </p>

              {/* Social Login */}
              {/* <p className="p line">{tSignIn("or_with")}</p>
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
                <button className="btn apple" type="button">
                  <img
                    loading="lazy"
                    src="https://ucarecdn.com/6f56c0f1-c9c0-4d72-b44d-51a79ff38ea9/"
                    alt="Facebook"
                    style={{ width: "28px", height: "28px" }}
                  />
                  Facebook
                </button>
              </div> */}
            </Form>
          </div>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default SignIn;