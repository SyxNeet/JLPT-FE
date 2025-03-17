import CustomModal from "@/components/common/CustomModal";
import NoSSR from "@/components/common/NoSSR";
import PageContainer from "@/components/common/PageContainer";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import ExamModeOptions from "@/components/quiz/ExamModeOptions";
import Question from "@/components/quiz/Question";
import QuizNavigation from "@/components/quiz/QuizNavigation";
import Timer from "@/components/quiz/Timer";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import useToggle from "@/hooks/useToggle";
import { wrapper } from "@/redux";
import {
  selectActiveQuiz,
  selectIsPracticeMode,
  selectQuizInfo,
  selectQuizList,
  selectQuizSection,
  selectActiveSection,
  setActiveSection,
  selectFullQuizInfo,
  setActiveQuizIndex,
  setQuizCheckResult,
  updateQuizAnswer,
  setQuizData,
  updateSubmitStatus,
} from "@/redux/exam/examSlice";
import { getQuizList, submitExam, attendCourseQuiz } from "@/redux/exam/examThunk";
import { useEffect, useMemo, useRef, useState } from "react";
import { connect, useDispatch, useSelector } from "react-redux";
import { Button, Col, Divider, Drawer, Row, Tag, Content, Placeholder, Loader, Message, Input, Toggle } from "rsuite";

import ArrowLeftLineIcon from "@rsuite/icons/ArrowLeftLine";
import ArrowRightLineIcon from "@rsuite/icons/ArrowRightLine";
import { MdCheckCircleOutline, MdFileUpload } from "react-icons/md";
import { Trans } from "next-i18next";

import { combineListLocales, localeItems } from "@/config/localeConfig";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import useLocale from "@/hooks/useLocale";
import { authService } from "@/services";

//-------------------------------
// import useSWR from "swr";
// import { courseService, authService } from "@/services";
// import CourseComment from "@/components/courses/CourseComment";
// import { FaPaperPlane } from "react-icons/fa";
// import api from "@/services/api";
//-------------------------------

const breadcrumbs = [
  {
    name: breadcrumbItems.home,
    url: "/",
    isActive: false,
  },
  {
    name: breadcrumbItems.courses,
    url: "/courses",
    isActive: false,
  },
];

export const getServerSideProps = wrapper.getServerSideProps(
  (store) =>
    async ({ params, req, locale }) => {
      // Check if user is logged in
      const user = await authService.getUserInfo({
        headers: req.headers,
      });

      // console.log("user", user)

      if (!user) {
        return {
          redirect: {
            destination: "/authen/sign-in",
            permanent: false,
          },
        };
      }

      // Fetch the course and quiz data
      await store.dispatch(
        getQuizList({
          id: params.id,
          options: {
            headers: req.headers,
          },
        })
      );

      const quizData = store.getState()?.exam?.quizData;
      const courseType = quizData?.course_info?.type;

      // console.log("courseType", courseType)
      

      // Return 404 page if quizData is not found
      if (!quizData) {
        return {
          notFound: true,
        };
      }

      // Check if the user has access to the course
      if (
        courseType === "premium" &&
        (user.type !== "premium" || (user.expiredAt && new Date(user.expiredAt) < new Date()))
      ) {
        return {
          redirect: {
            destination: "/payment",
            permanent: false,
          },
        };
      }
      

      const translation = await serverSideTranslations(
        locale,
        combineListLocales(localeItems.quizExam, localeItems.quizQuestion)
      );

      //---------------------------------------------------------------
      // const commentList = await courseService.getCommentList(params.id, {
      //   headers: req.headers,
      // });

      // const user = await authService.getUserInfo({
      //   headers: req.headers,
      // });
      //---------------------------------------------------------------
      return {
        props: {
        ...translation,
          //-------------
          // commentList,
          // user
          //-------------
        },
      };
    }
);

function QuizExam({ quizInfo, quizList, activeQuizIndex, quizSection, fullQuiz, commentList, user }) {

  //----------------------------------------------------------------------------------------
  // const [newComment, setNewComment] = useState(""); // State để lưu nội dung comment mới
  // const [comments, setComments] = useState(commentList); // State để quản lý danh sách comment
  // const [visibleComments, setVisibleComments] = useState(10); // State to manage the number of visible comments

  // // Hàm xử lý khi người dùng nhấn nút gửi
  // const handleSendComment = async () => {
  //   if (newComment.trim() === "") {
  //     alert("Vui lòng nhập nội dung comment!");
  //     return;
  //   }

  //   try {
  //     // Call the API to add the comment
  //     const response = await api.post(`/api/course/${quizInfo.course_id}/comments`, {
  //       content: newComment,
  //       user_id: user._id, // Replace with actual user ID
  //     });

  //     console.log("API response:", response.data);

  //     if (response.success) {
  //       // Add the new comment to the list
  //       const newCommentData = {
  //         _id: response.data._id,
  //         content: response.data.content,
  //         user: {
  //           _id: user._id,
  //           name: user.name, // Replace with actual user name
  //           profilePic: user.profilePic, // Replace with actual user avatar
  //         },
  //         createdAt: response.data.createdAt,
  //       };

  //       // Prepend the new comment to the list
  //       setComments([newCommentData, ...comments]);
  //       // Clear the input field
  //       setNewComment("");
  //     } else {
  //       alert("Failed to add comment");
  //     }
  //   } catch (error) {
  //     console.error("Error adding comment:", error);
  //     if (error.response && error.response.status === 400) {
  //       showToast(error.response.data.message, { type: "error" });
  //     } else {
  //       showToast("An error occurred while adding the comment", { type: "error" });
  //     }
  //   }
  // };

  // // Hàm xử lý khi người dùng nhấn nút "see more"
  // const handleSeeMore = () => {
  //   setVisibleComments((prev) => prev + 10);
  // };

  // // Hiển thị phần Comments
  // const renderCommentsList = () => {
  //   if (!comments?.length) {
  //     return (
  //       <Message showIcon type="info" header="No Results Found">
  //         Sorry, no results match your selected search/filter criteria. Please
  //         try again with different criteria.
  //       </Message>
  //     );
  //   }

  //   const limitedCommentList = comments.slice(0, visibleComments); // Limit to the first visibleComments comments

  //   return (
  //     <div>
  //       <div
  //         className="d-flex flex-column comment-container p-3 shadow-sm mb-3 bg-light"
  //         style={{ gap: "10px", maxHeight: "450px", overflow: "auto" }}
  //       >
  //         {limitedCommentList.map((item) => (
  //           <CourseComment key={item._id} {...item} /> // Sử dụng item._id làm key
  //         ))}
  //       </div>

  //       {/* Input và nút gửi comment */}
  //       <div className="d-flex align-items-center gap-2 mt-3">
  //         <Input
  //           as="textarea"
  //           rows={2}
  //           placeholder="Nhập comment của bạn..."
  //           value={newComment}
  //           onChange={(value) => setNewComment(value)}
  //           style={{ flex: 1, borderRadius: "20px", padding: "10px" }}
  //         />
  //         <Button
  //           appearance="primary"
  //           onClick={handleSendComment}
  //           style={{ borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}
  //         >
  //           <FaPaperPlane />
  //         </Button>
  //       </div>

  //       {/* Nút "see more" */}
  //       {visibleComments < comments.length && (
  //         <div className="d-flex justify-content-center mt-3">
  //           <Button onClick={handleSeeMore}>See More</Button>
  //         </div>
  //       )}
  //     </div>
  //   );
  // };
  //------------------------------------------------------------------------------
  
  const [showModal, toggleShowModal] = useToggle(false);
  const [showQuizNavigation, toggleShowQuizNavigation] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });
  const [isSubmittingAll, setIsSubmittingAll] = useState(false);
  const timerRef = useRef(null);

  let { examMode, isSubmitted, quizResultId, attendCourseId, activeSection } = useSelector(
    (state) => state.exam
  );

  const isPracticeMode = useSelector(selectIsPracticeMode);
  const activeQuiz = useSelector(selectActiveQuiz);

  const { isDesktop } = useScreenSize();

  const { t: tExam } = useLocale(localeItems.quizExam);

  const dispatch = useDispatch();

  useEffect(() => {
    // redirect to result page after submitting
    if (isSubmitted && attendCourseId) {
      // TODO: research why error occurs when using router.replace
      window.location.replace(`/courses/${attendCourseId}/result`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitted, attendCourseId]);

  useEffect(() => {
    if (examMode) {
      console.log("attendCourseQuiz")
      dispatch(attendCourseQuiz({
        id: quizInfo.course_id
      }))
    }
  }, [examMode]);

  const breadcrumbItems = useMemo(() => {
    if (quizInfo?.id) {
      return [
        ...breadcrumbs,
        {
          url: `/courses/${quizInfo.course_info.id}`,
          name: quizInfo.course_info.name,
          isActive: false,
        },
        {
          url: `/quiz/${quizInfo.id}`,
          name: quizInfo.group_name,
          isActive: false,
        },
        {
          name: quizInfo.name,
          isActive: true,
        },
      ];
    }

    return [];
  }, [quizInfo]);

  const updateActiveQuizIndex = (value) => {
    dispatch(setActiveQuizIndex(value));
  };

  const handleCheckCurrentAnswer = () => {
    dispatch(setQuizCheckResult());
  };

  const handlePreSubmit = () => {
    setIsSubmittingAll(false);
    const isLastSection = activeSection === quizSection.length - 1;

    // Create appropriate message based on whether it's the last section
    let title = isLastSection ? "Bạn chắc chắn muốn nộp bài thi" : "Bạn chắc chắn muốn chuyển qua phần " + quizSection[activeSection]?.title

    let currentSectionTitle = quizSection[activeSection]?.title || `Phần ${activeSection + 1}`;
    let nextSectionTitle = !isLastSection ? quizSection[activeSection + 1]?.title || `Phần ${activeSection + 2}` : '';

    let content = isLastSection
      ? `Nhấn "chắc chắn" đồng nghĩa với việc bạn đã hoàn thành bài thi và không thể chỉnh sửa cũng như thay đổi kết quả!"`
      : `Nhấn "chắc chắn" đồng nghĩa với việc kết quả của phần thi này sẽ được ghi nhận!`;
    console.log("content", content)
    setModalData({
      title,
      content,
    });

    toggleShowModal(true);
  };

  const handlePreSubmitAll = () => {
    setIsSubmittingAll(true);
    setModalData({
      title: "Bạn chắc chắn muốn nộp bài thi",
      content: `Nhấn "chắc chắn" đồng nghĩa với việc bạn đã hoàn thành bài thi và không thể chỉnh sửa cũng như thay đổi kết quả!`
    });
    toggleShowModal(true);
  };

  const handleSubmit = () => {
    const totalTime = timerRef.current?.getTotalTime() || 0;
    const quizData = {
      ...quizInfo,
      total_time: totalTime,
      exam: quizList,
    };

    if (isSubmittingAll) {
      // Submit all sections and redirect to results
      dispatch(submitExam({
        payload: {
          ...quizData,
          attend_course_id: attendCourseId,
          submit_all: true // Add flag to indicate submitting all sections
        }
      }));
      dispatch(updateSubmitStatus(attendCourseId));
      toggleShowModal();
      return;
    }

    // Original behavior for submitting next section
    dispatch(submitExam({
      payload: {
        ...quizData,
        attend_course_id: attendCourseId
      }
    }));

    activeSection += 1;
    if (activeSection == quizSection.length) {
      dispatch(updateSubmitStatus(attendCourseId));
      return;
    }

    // Set the quiz data before trying to reset the timer
    dispatch(setActiveSection(activeSection));
    dispatch(setQuizData(fullQuiz[activeSection]));
    dispatch(setActiveQuizIndex(0));

    // Add a short delay to ensure the Timer component has been re-rendered with new duration
    setTimeout(() => {
      // Safe check if the timer ref and resetTimer method exist
      if (timerRef.current && typeof timerRef.current.resetTimer === 'function') {
        timerRef.current.resetTimer();
      } else {
        console.warn('Timer resetTimer method is not available');
      }
    }, 100);

    toggleShowModal();
  };

  const handleTimeUp = () => {
    // TODO: add notification before submit automatically
    handleSubmit();
  };

  const [showFurigana, setShowFurigana] = useState(false); // Add state for furigana visibility
  const screenSize = useScreenSize();
  const isIPad = screenSize.width >= 768 && screenSize.width <= 1200;

  const renderExamContent = () => {
    return (
      <div className="">
        {/* ...rest of the content... */}
        <Row style={{ display: "flex", alignItems: "stretch" }}>
          {isDesktop ? (
            <Col
              xs={24}
              xl={6}
              style={{
                background: "rgba(204, 239, 220, 1)",
                minHeight: "auto",
              }}
            ></Col>
          ) : null}
          <Col xs={12} xl={12}>
            <div className=" rounded-4 p-4 " style={{ background: "#fff" }}>
              {quizList.length > 0 &&
                quizList.map((quiz, index) => (
                  <Question
                    sectionGroup={quizInfo.group}
                    index={index}
                    key={quiz.id}
                    quiz={quiz}
                    isPracticeMode={isPracticeMode}
                    showFurigana={showFurigana} // Pass down the furigana visibility
                  />
                ))}
            </div>
          </Col>
          <NoSSR>
            {isIPad || isDesktop ? (
              <Col
                xs={12}
                xl={isIPad ? 12 : 6}
                style={{
                  position: "fixed", // This makes it fixed at the right
                  top: "56px", // Start from top with some spacing
                  right: 0, // Align to the right edge of the screen
                  bottom: 0, // Ensure space for submit button at the bottom
                  zIndex: 1, // Ensure it's above other content
                  backgroundColor: "#ccefdc",
                  // borderRadius: "10px", // Optional, for rounded corners
                  paddingLeft: "unset",
                  paddingRight: "unset",
                }}
              >
                {/* Danh sách quiz */}
                <div className="d-flex flex-column">
                  <div
                    className="d-flex justify-content-between "
                    style={{ gap: "2px" }}
                  >
                    {quizSection.map((section, idx) => (
                      <div
                        key={section.id}
                        className={`shadow-sm pt-3 text-center ${
                          activeSection === section.id ? "active-section" : ""
                        }`}
                        style={{
                          width: "100%",
                          cursor: "pointer",
                          backgroundColor:
                            activeSection < idx
                              ? "rgba(255, 57, 57, 0.2)"
                              : activeSection === idx
                                ? "rgba(0, 177, 79, 0.2)"
                                : "rgba(204, 239, 220, 1)",
                          borderBottom:
                            activeSection < idx
                              ? "9px solid rgba(255, 57, 57, 1)"
                              : activeSection === idx
                                ? "9px solid rgba(62, 103, 214, 1)"
                                : "9px solid rgba(0, 177, 79, 1)",
                        }}
                        // onClick={() => setActiveSection(section.id)} // Kích hoạt sự kiện onClick
                      >
                        <span
                          style={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "24px",
                            fontWeight: "500",
                          }}
                        >
                          {section.title}
                        </span>
                        <p
                          className="my-2"
                          style={{
                            fontSize: "16px",
                            fontWeight: "500",
                            color:
                              activeSection > idx
                                ? "rgba(0, 177, 79, 1)"
                                : activeSection === idx
                                  ? "rgba(62, 103, 214, 1)"
                                  : "rgba(255, 57, 57, 1)",
                          }}
                        >
                          {activeSection === idx
                            ? "Đang làm"
                            : activeSection > idx
                              ? "Đã làm"
                              : "Chưa làm"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audio player if quizInfo has audio field */}
                {quizInfo?.audio && (
                  <div className="my-2">
                    <audio
                      controls
                      className="w-100"
                      key={`audio-${activeSection}-${quizInfo.id}`}
                    >
                      <source src={quizInfo.audio} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}

                {/* Timer and Audio */}
                {!isPracticeMode && (
                  <div className="my-4 text-center">
                    <Tag>
                      <Timer
                        ref={timerRef}
                        key={`timer-section-${activeSection}`}
                        duration={quizInfo.time_minute * 60}
                        onFinish={handleTimeUp}
                      />
                    </Tag>
                  </div>
                )}

                {/* Quiz Navigation */}
                <div
                  className="p-2 my-4 text-center"
                  style={{ marginBottom: "40px" }}
                >
                  <h6 className="my-4">Các câu hỏi đã làm</h6>
                  <QuizNavigation
                    onSelect={() => toggleShowQuizNavigation(false)}
                  />
                </div>

                {/* Submit Buttons */}
                <div
                  className="text-center p-4"
                  style={{
                    position: "absolute",
                    bottom: "20px", // Space from the bottom of the screen
                    left: 0,
                    right: 0,
                    zIndex: 999,
                  }}
                >
                  <div className="d-flex justify-content-between">
                    <Button
                      onClick={handlePreSubmit}
                      className="me-2 button-type-4"
                      style={{
                        background: "rgb(204, 239, 220) !important",
                      }}
                    >
                      <span>Phần tiếp theo</span>
                    </Button>
                    <Button
                      appearance="danger"
                      color="white"
                      onClick={handlePreSubmitAll}
                      className="me-2 button-type-3"
                    >
                      <span>NỘP BÀI</span>
                    </Button>
                  </div>
                </div>
              </Col>
            ) : (
              <Drawer
                open={showQuizNavigation}
                onClose={toggleShowQuizNavigation}
                size="xs"
              >
                <Drawer.Header>
                  <Drawer.Title>{tExam("review_your_answers")}</Drawer.Title>
                </Drawer.Header>
                <Drawer.Body>
                  <QuizNavigation
                    onSelect={() => toggleShowQuizNavigation(false)}
                  />
                </Drawer.Body>
              </Drawer>
            )}
          </NoSSR>
        </Row>

        {/* Add the CustomModal component for confirmation */}
        <CustomModal
          isShow={showModal}
          {...modalData}
          backdrop="static"
          handleOk={handleSubmit}
          handleCancel={toggleShowModal}
        ></CustomModal>
      </div>
    );
  };

  return (
    <div>
      {examMode ? renderExamContent() : <ExamModeOptions />}

      {/* <Content className="container mt-3 mb-5">
        <Row className="d-flex justify-content-center" >
          <Col xs={24} md={24} lg={18}>
            <div className="ps-lg-3">{renderCommentsList()}</div>
          </Col>
        </Row>
      </Content> */}
    </div>
  );
}

const mapStateToProps = (state) => {
  console.log("mapStateToProps")
  const quizInfo = selectQuizInfo(state);
  const quizList = selectQuizList(state);
  const quizSection = selectQuizSection(state);
  // const activeSection = selectActiveSection(state);
  const fullQuiz = selectFullQuizInfo(state);
  console.log("quizInfo", quizInfo)
  console.log("quizList", quizList)
  console.log("quizSection", quizSection)
  console.log("fullquiz", fullQuiz)

  return {
    quizInfo,
    quizList,
    quizSection,
    activeQuizIndex: state.exam.activeQuizIndex,
    // activeSection: activeSection,
    fullQuiz,
  };
};

export default connect(mapStateToProps)(QuizExam);
