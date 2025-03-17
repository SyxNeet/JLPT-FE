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
import { 
  Button, 
  Col, 
  Divider, 
  Drawer, 
  Row, 
  Tag, 
  Content, 
  Placeholder, 
  Loader, 
  Message, 
  Input, 
  Toggle,
  FlexboxGrid,
  Panel
} from "rsuite";

import ArrowLeftLineIcon from "@rsuite/icons/ArrowLeftLine";
import ArrowRightLineIcon from "@rsuite/icons/ArrowRightLine";
import { MdCheckCircleOutline, MdFileUpload } from "react-icons/md";
import { Trans } from "next-i18next";

import { combineListLocales, localeItems } from "@/config/localeConfig";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import useLocale from "@/hooks/useLocale";
import { authService } from "@/services";
import { BiX, BiChevronDown, BiChevronUp } from "react-icons/bi"; // Add BiChevronDown and BiChevronUp icons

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

      return {
        props: {
          ...translation,
        },
      };
    }
);

function QuizExamMobile({ quizInfo, quizList, activeQuizIndex, quizSection, fullQuiz }) {
  const [showModal, toggleShowModal] = useToggle(false);
  const [showQuizNavigation, toggleShowQuizNavigation] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });
  const [isSubmittingAll, setIsSubmittingAll] = useState(false);
  const [isNavCollapsed, setIsNavCollapsed] = useState(false); // Add state for navigation visibility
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
      window.location.replace(`/courses/${attendCourseId}/result`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitted, attendCourseId]);

  useEffect(() => {
    if (examMode) {
      dispatch(attendCourseQuiz({
        id: quizInfo.course_id
      }))
    }
  }, [examMode, dispatch, quizInfo]);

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

    let title = isLastSection ? "Bạn chắc chắn muốn nộp bài thi" : "Bạn chắc chắn muốn chuyển qua phần " + quizSection[activeSection]?.title;

    let currentSectionTitle = quizSection[activeSection]?.title || `Phần ${activeSection + 1}`;
    let nextSectionTitle = !isLastSection ? quizSection[activeSection + 1]?.title || `Phần ${activeSection + 2}` : '';

    let content = isLastSection
      ? `Nhấn "chắc chắn" đồng nghĩa với việc bạn đã hoàn thành bài thi và không thể chỉnh sửa cũng như thay đổi kết quả!"`
      : `Nhấn "chắc chắn" đồng nghĩa với việc kết quả của phần thi này sẽ được ghi nhận!`;
    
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

  const handleExit = () => {
    setIsSubmittingAll(false);
    setModalData({
      title: "Bạn chắc chắn muốn rời bài thi",
      content: `Nhấn "Rời khỏi" đồng nghĩa với việc phần thi của bạn sẽ không được lưu lại`,
      isExit: true,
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
      dispatch(submitExam({
        payload: {
          ...quizData,
          attend_course_id: attendCourseId,
          submit_all: true
        }
      }));
      dispatch(updateSubmitStatus(attendCourseId));
      toggleShowModal();
      return;
    }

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

    dispatch(setActiveSection(activeSection));
    dispatch(setQuizData(fullQuiz[activeSection]));
    dispatch(setActiveQuizIndex(0));

    setTimeout(() => {
      if (timerRef.current && typeof timerRef.current.resetTimer === 'function') {
        timerRef.current.resetTimer();
      } else {
        console.warn('Timer resetTimer method is not available');
      }
    }, 100);

    toggleShowModal();
  };

  const handleTimeUp = () => {
    handleSubmit();
  };

  const [showFurigana, setShowFurigana] = useState(true);

  const handlePrevQuestion = () => {
    if (activeQuizIndex > 0) {
      dispatch(setActiveQuizIndex(activeQuizIndex - 1));
    }
  };

  const handleNextQuestion = () => {
    if (activeQuizIndex < quizList.length - 1) {
      dispatch(setActiveQuizIndex(activeQuizIndex + 1));
    }
  };

  // Toggle navigation visibility
  const toggleNavigation = () => {
    setIsNavCollapsed(!isNavCollapsed);
  };

  // Calculate progress for the progress bar
  const calculateProgress = () => {
    if (!quizList || quizList.length === 0) return 0;
    
    const answeredQuestions = quizList.filter(quiz => 
      quiz.user_answer !== undefined && 
      // Check if it's not an empty array or object
      ((Array.isArray(quiz.user_answer) && quiz.user_answer.length > 0) ||
       (typeof quiz.user_answer === 'object' && Object.keys(quiz.user_answer).length > 0) ||
       (!Array.isArray(quiz.user_answer) && quiz.user_answer !== null))
    ).length;
    
    return {
      percentage: Math.floor((answeredQuestions / quizList.length) * 100),
      answered: answeredQuestions,
      total: quizList.length
    };
  };

  const progress = calculateProgress();

  const renderExamContent = () => {
    return (
      <div className="">
        {/* Mobile Optimized Layout - using Row/Col instead of FlexboxGrid */}
        <Row className="mb-3">
          {/* Timer row with buttons on each side - 3 columns layout */}
          <Col xs={24}>
            <div
              className="p-2"
              style={{
                backgroundColor: "#02B150",
                borderRadius: "0 0 20px 20px",
              }}
            >
              {/* Reorganized layout: all elements in a single row */}
              <Row className="align-items-center">
                {/* Close button */}
                <Col xs={8} className="d-flex align-items-center justify-content-start">
                  <BiX
                    style={{
                      color: "white",
                      width: "30px",
                      height: "30px",
                      cursor: "pointer"
                    }}
                    onClick={handleExit}
                  />
                </Col>

                {/* Timer - expanded width since we removed "Phần tiếp" button */}
                <Col xs={8} className="text-center">
                  {!isPracticeMode ? (
                    <div>
                      <span className="" style={{ color: "white", fontSize: "18px" }}>
                        Thời gian còn lại
                      </span>
                      <div className="">
                        <Timer
                          ref={timerRef}
                          key={`timer-section-${activeSection}`}
                          duration={quizInfo.time_minute * 60}
                          onFinish={handleTimeUp}
                          isMobile={true}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <span style={{ color: "white", fontWeight: "bold" }}>
                        Luyện tập
                      </span>
                    </div>
                  )}
                </Col>
                {/* "NỘP BÀI" button */}
                <Col xs={8} className="d-flex align-items-end justify-content-end">
                  <Button
                    appearance="primary"
                    color="red"
                    onClick={handlePreSubmitAll}
                    style={{
                      borderRadius: "15px",
                      backgroundColor: "#f44336",
                      color: "white",
                      border: "none",
                      fontSize: "14px",
                      padding: "8px 12px",
                    }}
                    size="xs"
                  >
                    <b>Nộp bài</b>
                  </Button>
                </Col>
              </Row>

              {/* Progress bar - Updated with x/y format */}
              <div className="mb-3">
                <div style={{ color: "white", fontSize: "16px", marginBottom: "4px", fontWeight: 500,display: "flex", justifyContent: "space-between" }}>
                  <span>Hoàn thành {progress.answered}/{progress.total}</span>
                </div>
                <div 
                  style={{
                    width: "100%",
                    height: "8px",
                    backgroundColor: "white",
                    borderRadius: "4px",
                    overflow: "hidden"
                  }}
                >
                  <div 
                    style={{
                      width: `${progress.percentage}%`,
                      height: "100%",
                      backgroundColor: "#BEBEBE",
                      borderRadius: "4px",
                      transition: "width 0.3s ease-in-out"
                    }}
                  ></div>
                </div>
              </div>

              {/* Quiz Sections in the same panel */}
              <Row className="mt-2">
                {quizSection.map((section, idx) => (
                  <Col
                    key={section.id}
                    xs={Math.floor(24 / quizSection.length)}
                  >
                    <div
                      className={`text-center p-2 ${activeSection === idx ? "active-section" : ""}`}
                      style={{
                        color: "white",
                        border:
                          activeSection > idx
                            ? "3px solid rgba(62, 103, 214, 1)"
                            : activeSection === idx
                              ? "3px solid white"
                              : "3px solid rgba(255, 57, 57, 1)",
                        borderRadius: "8px",
                      }}
                    >
                      <div>{section.title}</div>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          </Col>

          {/* Horizontal scrollable quiz navigation with toggle button */}
          <Col xs={24} className="mb-3">
            {!isNavCollapsed && (
              <div
                className="w-100"
                style={{
                  backgroundColor: "#02B150",
                  padding: "3px",
                  borderRadius: "0 0 10px 10px",
                  overflow: "hidden",
                  position: "relative" // Ensure relative positioning for absolute children
                }}
              >
                {/* Collapse button - always visible at the right edge */}
                <div 
                  onClick={toggleNavigation}
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "8px",
                    zIndex: 100,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "36px",
                    height: "36px",
                    color: "white",
                    cursor: "pointer",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.5)",
                  }}
                >
                  <BiChevronUp size={24} />
                </div>
                
                <div className="d-flex flex-column">
                  {/* Horizontal scrollable navigation - with padding for collapse button */}
                  <div
                    style={{
                      display: "flex",
                      overflowX: "auto",
                      whiteSpace: "nowrap",
                      padding: "0 0 5px 0",
                      margin: 0,
                      paddingRight: "50px", // Add padding to avoid content being hidden under collapse button
                      WebkitOverflowScrolling: "touch",
                      scrollbarWidth: "none",
                      msOverflowStyle: "none",
                    }}
                    className="mb-0"
                  >
                    {/* Hide scrollbar for Chrome/Safari */}
                    <style jsx>{`
                      div::-webkit-scrollbar {
                        display: none;
                      }
                    `}</style>

                    {quizList.map((quiz, index) => (
                      <div
                        key={index}
                        onClick={() => updateActiveQuizIndex(index)}
                        className="text-center"
                        style={{
                          display: "inline-block",
                          minWidth: "40px",
                          height: "40px",
                          lineHeight: "35px",
                          borderRadius: "5px",
                          margin: "4px",
                          backgroundColor:
                            activeQuizIndex === index ? "white" : "transparent",
                          color: activeQuizIndex === index ? "#02B150" : "white",
                          cursor: "pointer",
                          fontWeight: "bold",
                          border:
                            quiz.selected_answer !== undefined
                              ? "2px solid white"
                              : activeQuizIndex === index
                                ? "2px solid white"
                                : "1px solid rgba(255, 255, 255, 0.6)",
                        }}
                      >
                        {index + 1}
                      </div>
                    ))}
                    
                    {/* Remove the toggle button from the scroll area */}
                  </div>

                  {quizInfo?.audio && (
                    <audio
                      controls
                      className="w-100 mt-2"
                      key={`audio-${activeSection}-${quizInfo.id}`}
                      style={{
                        backgroundColor: "white", 
                        borderRadius: "8px", 
                        padding: "5px"
                      }}
                    >
                      <source src={quizInfo.audio} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                  )}
                  
                  {/* Add custom styling for audio controls */}
                  <style jsx global>{`
                    audio::-webkit-media-controls-panel {
                      background-color: white;
                    }
                    audio::-webkit-media-controls-play-button,
                    audio::-webkit-media-controls-timeline,
                    audio::-webkit-media-controls-volume-slider {
                      color: #02B150;
                    }
                    audio::-webkit-media-controls-timeline,
                    audio::-webkit-media-controls-volume-slider-container,
                    audio::-webkit-media-controls-volume-slider {
                      background-color: white;
                    }
                    audio::-webkit-media-controls-current-time-display,
                    audio::-webkit-media-controls-time-remaining-display {
                      color: #02B150;
                    }
                    audio::-webkit-media-controls-timeline-container {
                      background-color: white;
                    }
                    audio::-webkit-media-controls-timeline::-webkit-slider-thumb {
                      background-color: #02B150;
                    }
                    audio::-webkit-media-controls-timeline::-webkit-slider-runnable-track {
                      background-color: rgba(2, 177, 80, 0.3);
                    }
                  `}</style>
                </div>
              </div>
            )}

            {/* Collapsed state - show only the toggle button */}
            {isNavCollapsed && (
              <div
                className="w-100 d-flex justify-content-end"
                style={{
                  padding: "3px",
                  marginBottom: "5px"
                }}
              >
                <div 
                  onClick={toggleNavigation}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "40px",
                    height: "40px",
                    color: "white",
                    cursor: "pointer",
                    backgroundColor: "#02B150",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.5)",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                  }}
                >
                  <BiChevronDown size={24} />
                </div>
              </div>
            )}
          </Col>

          {/* Questions and Answers */}
          <Col xs={24}>
            <div
              className="shadow-sm rounded-4 p-2 mb-3" // Reduced bottom margin since we removed fixed buttons
              style={{
                width: "100%",
                maxWidth: "100%",
                overflowX: "hidden",
                boxSizing: "border-box",
              }}
            >
                {quizList.length > 0 &&
                              quizList.map((quiz, index) => (
                                <Question
                                 sectionGroup={quizInfo.group}
                                  index={index}
                                  key={quiz.id}
                                  quiz={quiz}
                                  isPracticeMode={isPracticeMode}
                                  showFurigana={showFurigana} // Pass down the furigana visibility
                                  isMobile={true}
                                  style={{
                                    fontSize: "0.95rem",
                                    wordBreak: "break-word",
                                    whiteSpace: "normal",
                                  }}
                                />
                              ))}
            </div>
          </Col>

          {/* "Phần tiếp" button at the bottom of the page */}
          <Col xs={24} className="d-flex justify-content-center my-3">
            <Button
              onClick={handlePreSubmit}
              style={{
                backgroundColor: "#1675e0",
                color: "white",
                border: "none",
                borderRadius: "15px",
                fontSize: "1rem",
                padding: "10px 20px",
                width: "50%",
              }}
            >
              Phần tiếp
            </Button>
          </Col>

          {/* Remove the fixed bottom navigation bar */}
        </Row>

        {/* Drawer for Quiz Navigation - unchanged */}
        <Drawer
          open={showQuizNavigation}
          onClose={toggleShowQuizNavigation}
          size="xs"
        >
          <Drawer.Header>
            <Drawer.Title>{tExam("review_your_answers")}</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body>
            <QuizNavigation onSelect={() => toggleShowQuizNavigation(false)} />
          </Drawer.Body>
        </Drawer>

        {/* Modal - unchanged */}
        <CustomModal
          isShow={showModal}
          {...modalData}
          backdrop="static"
          handleOk={handleSubmit}
          handleCancel={toggleShowModal}
        />
      </div>
    );
  };

  return (
    <div>
      {examMode ? renderExamContent() : <ExamModeOptions />}
    </div>
  );
}

const mapStateToProps = (state) => {
  const quizInfo = selectQuizInfo(state);
  const quizList = selectQuizList(state);
  const quizSection = selectQuizSection(state);
  const fullQuiz = selectFullQuizInfo(state);

  return {
    quizInfo,
    quizList,
    quizSection,
    activeQuizIndex: state.exam.activeQuizIndex,
    fullQuiz,
  };
};

export default connect(mapStateToProps)(QuizExamMobile);
