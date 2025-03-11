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

  const renderExamContent = () => {
    return (
      <div className="mb-5">
        {/* Mobile Optimized Layout - using Row/Col instead of FlexboxGrid */}
        <Row className="mb-3">
          {/* Timer at the top - now full width */}
          <Col xs={24}>
            <Panel bordered className="text-center mb-3">
              {!isPracticeMode ? (
                <div>
                  <div className="my-2">
                    <Timer
                      ref={timerRef}
                      key={`timer-section-${activeSection}`}
                      duration={quizInfo.time_minute * 60}
                      onFinish={handleTimeUp}
                      style={{fontSize: "1.5rem", fontWeight: "bold", color: "green"}}
                    />
                  </div>
                </div>
              ) : (
                <div className="d-flex justify-content-between align-items-center">
                  <h6>Chế độ luyện tập</h6>
                  <div className="d-flex align-items-center">
                    <label htmlFor="furigana-toggle-mobile" className="me-2">
                      {showFurigana ? "Show Furigana" : "Hide Furigana"}
                    </label>
                    <Toggle 
                      id="furigana-toggle-mobile"
                      checked={showFurigana} 
                      onChange={setShowFurigana}
                      checkedChildren="ON"
                      unCheckedChildren="OFF"
                      size="sm"
                    />
                  </div>
                </div>
              )}
            </Panel>
          </Col>

          {/* Quiz Sections */}
          <Col xs={24} className="mb-3">
            <Panel bordered className="w-100">
              <Row>
                {quizSection.map((section, idx) => (
                  <Col key={section.id} xs={Math.floor(24 / quizSection.length)}>
                    <div
                      className={`text-center p-2 ${activeSection === idx ? "active-section" : ""}`}
                      style={{
                        backgroundColor: activeSection === idx ? "#ccefdc" : "#FFF",
                        borderBottom: activeSection === idx ? "3px solid #00B14F" : "",
                      }}
                    >
                      <div>{section.title}</div>
                      <div
                        style={{
                          color: activeSection === idx ? "#00B14F" : "#FF0000",
                          fontSize: "0.8em",
                          fontWeight: "bold"
                        }}
                      >
                        {activeSection === idx ? "Đang làm" : "Chưa làm"}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </Panel>
          </Col>

          {/* Horizontal scrollable quiz navigation */}
          <Col xs={24} className="mb-3">
            <Panel bordered className="w-100">
              <div className="d-flex flex-column">
                <h6 className="text-center mb-3">Câu hỏi {activeQuizIndex + 1}/{quizList.length}</h6>
                
                {/* Horizontal scrollable navigation */}
                <div 
                  style={{
                    display: "flex", 
                    overflowX: "auto", 
                    whiteSpace: "nowrap",
                    padding: "5px 0",
                    WebkitOverflowScrolling: "touch",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none"
                  }}
                  className="mb-3"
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
                      className={`mx-1 text-center`}
                      style={{
                        display: "inline-block",
                        minWidth: "40px",
                        height: "40px",
                        lineHeight: "40px",
                        borderRadius: "50%",
                        backgroundColor: activeQuizIndex === index ? "#00B14F" : "#f5f5f5",
                        color: activeQuizIndex === index ? "#fff" : "#000",
                        cursor: "pointer",
                        fontWeight: "bold",
                        border: quiz.selected_answer !== undefined ? "2px solid #00B14F" : "1px solid #ccc"
                      }}
                    >
                      {index + 1}
                    </div>
                  ))}
                </div>

                {quizInfo?.audio && (
                  <audio controls className="w-100 mt-2" key={`audio-${activeSection}-${quizInfo.id}`}>
                    <source src={quizInfo.audio} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                )}
              </div>
            </Panel>
          </Col>

          {/* Questions and Answers - Now showing only one question */}
          <Col xs={24}>
            <div 
              className="shadow-sm rounded-4 p-2 mb-5 pb-5"
              style={{
                width: "100%",
                maxWidth: "100%",
                overflowX: "hidden",
                boxSizing: "border-box"
              }}
            >
              {quizList.length > 0 && quizList[activeQuizIndex] && (
                <div className="w-100">
                  <Question 
                    index={activeQuizIndex}
                    key={quizList[activeQuizIndex].id}
                    quiz={quizList[activeQuizIndex]}
                    isPracticeMode={isPracticeMode}
                    showFurigana={showFurigana}
                    isMobile={true}
                    style={{
                      fontSize: "0.95rem",
                      wordBreak: "break-word",
                      whiteSpace: "normal"
                    }}
                  />
                  
                  {/* Navigation buttons for questions */}
                  <div className="d-flex justify-content-between mt-3">
                    <Button 
                      onClick={handlePrevQuestion}
                      disabled={activeQuizIndex === 0}
                      appearance="subtle"
                      style={{
                        width: "45%",
                        borderRadius: "20px",
                        padding: "8px 12px",
                        fontSize: "0.9rem"
                      }}
                    >
                      <ArrowLeftLineIcon /> Câu trước
                    </Button>
                    
                    <Button 
                      onClick={handleNextQuestion}
                      disabled={activeQuizIndex === quizList.length - 1}
                      appearance="subtle"
                      style={{
                        width: "45%",
                        borderRadius: "20px",
                        padding: "8px 12px",
                        fontSize: "0.9rem"
                      }}
                    >
                      Câu tiếp <ArrowRightLineIcon />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Col>

          {/* Fixed bottom navigation bar for submitting */}
          <Col xs={24}>
            <div 
              style={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "#fff",
                borderTop: "1px solid #e5e5e5",
                padding: "10px 15px",
                zIndex: 1000,
                display: "flex",
                justifyContent: "space-between"
              }}
            >
              <Button
                onClick={handlePreSubmit}
                className="me-2"
                style={{
                  backgroundColor: '#ccefdc',
                  color: 'green',
                  border: '1px solid green',
                  borderRadius: '20px',
                  flex: 1
                }}
              >
                Phần tiếp theo
              </Button>
              <Button
                appearance="primary"
                color="red"
                onClick={handlePreSubmitAll}
                style={{
                  borderRadius: '20px',
                  flex: 1
                }}
              >
                NỘP BÀI
              </Button>
            </div>
          </Col>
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
            <QuizNavigation
              onSelect={() => toggleShowQuizNavigation(false)}
            />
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
