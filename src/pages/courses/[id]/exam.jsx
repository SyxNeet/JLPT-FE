import CustomModal from "@/components/common/CustomModal";
import NoSSR from "@/components/common/NoSSR";
import PageContainer from "@/components/common/PageContainer";
import Breadcrumb, {
  breadcrumbItems,
} from "@/components/Navigation/Breadcrumb";
import ExamModeOptions from "@/components/quiz/ExamModeOptions";
import Question from "@/components/quiz/Question";
import QuizNavigation from "@/components/quiz/QuizNavigation";
import { useScreenSize } from "@/contexts/ScreenSizeContext";
import useToggle from "@/hooks/useToggle";
import { wrapper } from "@/redux";
import {
  selectActiveQuiz,
  selectIsPracticeMode,
  selectQuizInfo,
  selectQuizList,
  selectQuizSection,
  setActiveQuizIndex,
  setQuizCheckResult,
} from "@/redux/exam/examSlice";
import { getQuizList, submitExam } from "@/redux/exam/examThunk";
import { useEffect, useMemo, useRef, useState } from "react";
import { connect, useDispatch, useSelector } from "react-redux";
import { Button, Col, Divider, Drawer, Row, Tag } from "rsuite";

import {MdCheckCircleOutline } from "react-icons/md";

import ArrowLeftLineIcon from "@rsuite/icons/ArrowLeftLine";
import ArrowRightLineIcon from "@rsuite/icons/ArrowRightLine";

import { Trans } from "next-i18next";

import { combineListLocales, localeItems } from "@/config/localeConfig";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import useLocale from "@/hooks/useLocale";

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
      await store.dispatch(
        getQuizList({
          id: params.id,
          options: {
            headers: req.headers,
          },
        })
      );

      const quizData = store.getState()?.exam?.quizData;
      // return 404 page if quizData
      if (!quizData) {
        return {
          notFound: true,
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

function QuizExam({ quizInfo, quizList, activeQuizIndex, quizSection}) {

  const [activeSection, setActiveSection] = useState(quizSection[0]?.id);

  const [showModal, toggleShowModal] = useToggle(false);
  const [showQuizNavigation, toggleShowQuizNavigation] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });

  const { examMode, isSubmitted, quizResultId } = useSelector(
    (state) => state.exam
  );

  const isPracticeMode = useSelector(selectIsPracticeMode);
  const activeQuiz = useSelector(selectActiveQuiz);
  const timerRef = useRef(null);

  const { isDesktop } = useScreenSize();

  const { t: tExam } = useLocale(localeItems.quizExam);

  const dispatch = useDispatch();

  useEffect(() => {
    // redirect to result page after submitting
    if (isSubmitted && quizResultId) {
      // TODO: research why error occurs when using router.replace
      window.location.replace(`/quiz/${quizResultId}/result`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitted, quizResultId]);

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

  

  const handleSubmit = () => {
    const totalTime = timerRef.current.getTotalTime();
    const quizData = {
      ...quizInfo,
      total_time: totalTime,
      exam: quizList,
    };

    dispatch(submitExam({ payload: quizData }));
    toggleShowModal();
  };


  const renderExamContent = () => {
    return (
      <div className="mb-5">
        <div className="d-flex justify-content-end mb-2">
          <NoSSR>
            {!isDesktop && (
              <Button className="ms-3" onClick={toggleShowQuizNavigation}>
                {tExam("view_all_questions")}
              </Button>
            )}
          </NoSSR>
        </div>
        <Row>
          <Col xs={24} xl={15}>
            <div className="shadow-sm rounded-4">
              {/* Lấy danh sách câu hỏi từ quizSection hiện tại */}
              {(() => {
                // Tìm section hiện tại dựa trên activeSection
                const currentSection = quizSection.find(section => section.id === activeSection);
                
                // Lấy danh sách câu hỏi của section hiện tại
                const questions = currentSection?.exam || []; // Đảm bảo rằng thuộc tính chứa câu hỏi là 'questions'

                // Kiểm tra nếu có câu hỏi trong section hiện tại
                if (questions.length > 0) {
                  return (
                    <>
                      {questions.map((quiz, index) => (
                        <Question index={index} key={quiz.id || index} quiz={quiz} />
                      ))}
                    </>
                  );
                } else {
                  return <p>No questions available in this section.</p>;
                }
              })()}

              {isPracticeMode && !activeQuiz.isCheckedResult && (
                <Button
                  className="m-3"
                  appearance="primary"
                  onClick={handleCheckCurrentAnswer}
                  disabled={activeQuiz.isCheckedResult}
                  color="green"
                  startIcon={<MdCheckCircleOutline />}
                >
                  {tExam("show_answer")}
                </Button>
              )}

            </div>
          </Col>
          <NoSSR>
            {isDesktop ? (
              <Col xs={24} xl={9}>
                {/* quiz section */}

                {/* hiển thị các quiz trong course */}
                <div className="d-flex flex-column p-3">
                  <div className="d-flex justify-content-between">
                    {quizSection.map((section) => (
                      <div
                        key={section.id}
                        className={`shadow-sm pt-3 text-center ${
                          activeSection === section.id ? "active-section" : ""
                        }`}
                        style={{ width: "100%", cursor: "pointer" }}
                        // onClick={() => setActiveSection(section.id)} // Kích hoạt sự kiện onClick
                      >
                        <h5>{section.title}</h5>
                        <p
                          className="mb-0"
                          style={{ color: activeSection === section.id ? "#00B14F" : "#FF0000" }}
                        >
                          {activeSection === section.id ? "Đang làm" : "Chưa làm"}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Kiểm tra và truyền questions vào QuizNavigation */}
                  {(() => {
                    const currentSection = quizSection.find(section => section.id === activeSection);
                    const questions = currentSection?.exam || [];

                    {/* console.log("Current Section:", currentSection);
                    console.log("Questions:", questions); */}

                    return (
                      <QuizNavigation
                        className="shadow-sm p-3"
                        onSelect={() => toggleShowQuizNavigation(false)}
                        activeSection={activeSection}
                        quizSection={quizSection}
                        setActiveSection={setActiveSection}
                        questions={questions} // Truyền questions của activeSection
                      />
                    );
                  })()}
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
      </div>
    );
  };

  return (
    <PageContainer
      className="full-height container py-3"
      metaData={{ title: quizInfo.name }}
    >
      {examMode ? renderExamContent() : <ExamModeOptions />}
      <CustomModal
        isShow={showModal}
        {...modalData}
        handleOk={handleSubmit}
        handleCancel={toggleShowModal}
      />
    </PageContainer>
  );
}

const mapStateToProps = (state) => {
  const quizInfo = selectQuizInfo(state);
  const quizList = selectQuizList(state);
  const quizSection = selectQuizSection(state);

  return {
    quizInfo,
    quizList,
    quizSection,
    activeQuizIndex: state.exam.activeQuizIndex,
  };
};

export default connect(mapStateToProps)(QuizExam);
