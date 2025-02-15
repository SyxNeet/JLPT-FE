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
  setActiveQuizIndex,
  setQuizCheckResult,
} from "@/redux/exam/examSlice";
import { getQuizList, submitExam } from "@/redux/exam/examThunk";
import { useEffect, useMemo, useRef, useState } from "react";
import { connect, useDispatch, useSelector } from "react-redux";
import { Button, Col, Divider, Drawer, Row, Tag } from "rsuite";

import ArrowLeftLineIcon from "@rsuite/icons/ArrowLeftLine";
import ArrowRightLineIcon from "@rsuite/icons/ArrowRightLine";
import { MdCheckCircleOutline, MdFileUpload } from "react-icons/md";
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

function QuizExam({ quizInfo, quizList, activeQuizIndex }) {
  const [showModal, toggleShowModal] = useToggle(false);
  const [showQuizNavigation, toggleShowQuizNavigation] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });
  const timerRef = useRef(null);

  const { examMode, isSubmitted, quizResultId } = useSelector(
    (state) => state.exam
  );

  const isPracticeMode = useSelector(selectIsPracticeMode);
  const activeQuiz = useSelector(selectActiveQuiz);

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

  const handlePreSubmit = () => {
    const skippedQuestion =
      quizList.length - quizList.filter((item) => item.isAnswered).length;

    let message = tExam("do_you_want_to_submit");

    if (skippedQuestion) {
      message = tExam(
        skippedQuestion > 1 ? "skip_and_submit_plural" : "skip_and_submit",
        { count: skippedQuestion }
      );
    }

    setModalData({
      title: skippedQuestion > 0 ? tExam("notice") : "",
      content: message,
    });

    toggleShowModal();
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

  const handleTimeUp = () => {
    // TODO: add notification before submit automatically
    handleSubmit();
  };

  const renderExamContent = () => {
    return (
      <div className="mb-5">
        <div className="d-flex justify-content-end mb-2">
          {!isPracticeMode && (
            <Tag>
              <Timer
                ref={timerRef}
                duration={quizInfo.time_minute * 60}
                onFinish={handleTimeUp}
              />
            </Tag>
          )}

          <NoSSR>
            {!isDesktop && (
              <Button className="ms-3" onClick={toggleShowQuizNavigation}>
                {tExam("view_all_questions")}
              </Button>
            )}
          </NoSSR>
        </div>
        <Row>
          <Col xs={24} xl={18}>
            <div className="shadow-sm rounded-4">
              <Question index={activeQuizIndex} key={activeQuizIndex} />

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

              <Divider className="m-2 mx-3" />

              <div className="d-flex justify-content-between gap-4 pt-3 pb-4 px-3">
                <div>
                  {activeQuizIndex > 0 && (
                    <Button
                      appearance="primary"
                      onClick={() => updateActiveQuizIndex(activeQuizIndex - 1)}
                      startIcon={<ArrowLeftLineIcon />}
                    >
                      {tExam("previous")}
                    </Button>
                  )}
                </div>
                <div>
                  {!isPracticeMode && (
                    <Button
                      appearance="primary"
                      color="yellow"
                      onClick={handlePreSubmit}
                      endIcon={<MdFileUpload />}
                    >
                      {tExam("submit")}
                    </Button>
                  )}
                  {activeQuizIndex < quizList.length - 1 && (
                    <Button
                      appearance="primary"
                      className="ms-3"
                      onClick={() => updateActiveQuizIndex(activeQuizIndex + 1)}
                      endIcon={<ArrowRightLineIcon />}
                    >
                      {tExam("next")}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Col>
          <NoSSR>
            {isDesktop ? (
              <Col xl={6}>
                <QuizNavigation
                  className="shadow-sm rounded-4 p-3"
                  onSelect={() => toggleShowQuizNavigation(false)}
                />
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
      <Breadcrumb items={breadcrumbItems} />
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

  return {
    quizInfo,
    quizList,
    activeQuizIndex: state.exam.activeQuizIndex,
  };
};

export default connect(mapStateToProps)(QuizExam);
