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
import { Button, Col, Divider, Drawer, Row, Tag, Content, Placeholder, Loader, Message, Input } from "rsuite";

import ArrowLeftLineIcon from "@rsuite/icons/ArrowLeftLine";
import ArrowRightLineIcon from "@rsuite/icons/ArrowRightLine";
import { MdCheckCircleOutline, MdFileUpload } from "react-icons/md";
import { Trans } from "next-i18next";

import { combineListLocales, localeItems } from "@/config/localeConfig";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import useLocale from "@/hooks/useLocale";

import useSWR from "swr";
import { courseService } from "@/services";
import CourseComment from "@/components/courses/CourseComment";
import { FaPaperPlane } from "react-icons/fa";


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

      const commentList = await courseService.getCommentList(params.id, {
        headers: req.headers,
      });

      return {
        props: {
          ...translation,
          commentList
        },
      };
    }
);

function QuizExam({ quizInfo, quizList, activeQuizIndex, quizSection, fullQuiz, commentList }) {

  const [newComment, setNewComment] = useState(""); // State để lưu nội dung comment mới
  const [comments, setComments] = useState(commentList); // State để quản lý danh sách comment

  // Hàm xử lý khi người dùng nhấn nút gửi
  const handleSendComment = () => {
    if (newComment.trim() === "") {
      alert("Vui lòng nhập nội dung comment!");
      return;
    }

    // Tạo một comment mới
    const newCommentData = {
      _id: Date.now().toString(), // Tạm thời sử dụng timestamp làm ID
      content: newComment,
      user: {
        _id: "user-id", // Thay bằng ID người dùng thực tế
        name: "Người dùng hiện tại", // Thay bằng tên người dùng thực tế
        profilePic: "https://api.dicebear.com/9.x/personas/svg?seed=123", // Thay bằng avatar thực tế
      },
      createdAt: new Date().toISOString(),
    };

    // Thêm comment mới vào danh sách
    setComments([...comments, newCommentData]);

    // Xóa nội dung input sau khi gửi
    setNewComment("");
  };
  
  // Hiển thị phần Comments
  const renderCommentsList = () => {
    if (!commentList?.length) {
      return (
        <Message showIcon type="info" header="No Results Found">
          Sorry, no results match your selected search/filter criteria. Please
          try again with different criteria.
        </Message>
      );
    }

    const limitedCommentList = commentList;

    return (
      <div>
        <div
          className="d-flex flex-column comment-container p-3 shadow-sm mb-3 bg-light"
          style={{ gap: "10px", maxHeight: "450px", overflow: "auto" }}
        >
          {limitedCommentList.map((item) => (
            <CourseComment key={item._id} {...item} /> // Sử dụng item._id làm key
          ))}
        </div>

        {/* Input và nút gửi comment */}
        <div className="d-flex align-items-center gap-2 mt-3">
          <Input
            as="textarea"
            rows={2}
            placeholder="Nhập comment của bạn..."
            value={newComment}
            onChange={(value) => setNewComment(value)}
            style={{ flex: 1, borderRadius: "20px", padding: "10px" }}
          />
          <Button
            appearance="primary"
            onClick={handleSendComment}
            style={{ borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <FaPaperPlane />
          </Button>
        </div>
      </div>
    );
  };

  const [showModal, toggleShowModal] = useToggle(false);
  const [showQuizNavigation, toggleShowQuizNavigation] = useToggle(false);
  const [modalData, setModalData] = useState({
    title: "",
    content: "",
  });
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
    const isLastSection = activeSection === quizSection.length - 1;
    
    // Create appropriate message based on whether it's the last section
    let title = isLastSection ? "Xác nhận nộp bài" : "Xác nhận chuyển phần";
    
    let currentSectionTitle = quizSection[activeSection]?.title || `Phần ${activeSection + 1}`;
    let nextSectionTitle = !isLastSection ? quizSection[activeSection + 1]?.title || `Phần ${activeSection + 2}` : '';
    
    let content = isLastSection 
      ? "Bạn có chắc chắn muốn nộp bài thi không?" 
      : `Bạn có chắc chắn muốn chuyển sang phần tiếp theo: ${nextSectionTitle} không?`;
    console.log("content", content)
    setModalData({
      title,
      content,
    });

    toggleShowModal(true);
  };

  const handleSubmit = () => {
    // submit bài thi tiếp theo

    const totalTime = timerRef.current?.getTotalTime() || 0;
    const quizData = {
      ...quizInfo,
      total_time: totalTime,
      exam: quizList,
    };
    console.log("attendCourseId", attendCourseId)
    dispatch(submitExam({
      payload: {
        ...quizData,
        attend_course_id: attendCourseId
      }
    }));

    // 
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
          <Col xs={24} xl={18}>
            <div className="shadow-sm rounded-4">
              {quizList.length > 0 &&
                quizList.map((quiz, index) => (
                  <Question index={index} key={quiz.id} quiz={quiz} />
                ))}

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
              <Col xl={6}>
                <div className="shadow-sm rounded-4 p-3" style={{ position: "sticky", top: "20px", zIndex: 1000 }}>
                  {/* Tiêu đề */}
                  <h5 className="text-center mb-3">Danh sách phần thi</h5>

                  {/* Danh sách quiz */}
                  <div className="d-flex flex-column my-4">
                  <div className="d-flex justify-content-between">
                    {quizSection.map((section, idx) => (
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
                          style={{ color: activeSection === idx ? "#00B14F" : "#FF0000" }}
                        >
                          {activeSection === idx ? "Đang làm" : "Chưa làm"}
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
                  <div className="mb-3">
                    <QuizNavigation onSelect={() => toggleShowQuizNavigation(false)} />
                  </div>

                  {/* Submit Button */}
                  <div className="text-center">
                    <Button
                      appearance="primary"
                      color="yellow"
                      onClick={handlePreSubmit}
                      endIcon={<MdFileUpload />}
                    >
                      {tExam("submit")}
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
        >
        </CustomModal>
      </div>
    );
  };

  return (
    <PageContainer
      className="full-height container py-3"
      metaData={{ title: quizInfo.name }}
    >
      {examMode ? renderExamContent() : <ExamModeOptions />}

      <Content className="container mt-3 mb-5">
        <Row className="d-flex justify-content-center" >
          <Col xs={24} md={24} lg={18}>
            <div className="ps-lg-3">{renderCommentsList()}</div>
          </Col>
        </Row>
      </Content>
    </PageContainer>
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
