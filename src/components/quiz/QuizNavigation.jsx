
import React, { useState, useRef } from "react";
import { Button, Modal, Tag, Badge } from "rsuite";
import { MdFileUpload } from "react-icons/md";
import { connect, useDispatch, useSelector } from "react-redux";
import Timer from "@/components/quiz/Timer";
import { setActiveQuizIndex } from "@/redux/exam/examSlice";
import clsx from "clsx";
import ConditionalWrapper from "../common/ConditionalWrapper";
import useLocale from "@/hooks/useLocale";
import { localeItems } from "@/config/localeConfig";
import {
  selectQuizList,
  setQuizData,

} from "@/redux/exam/examSlice";

function QuizNavigation({
  quizList,
  activeQuizIndex,
  className,
  quizInfo,
  onSelect = () => {},
  activeSection,
  quizSection,
  setActiveSection,
}) {
  const isPracticeMode = useSelector((state) => state.exam.isPracticeMode);
  const dispatch = useDispatch();
  const timerRef = useRef(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [nextSectionId, setNextSectionId] = useState(null);
  const [nextSectionTitle, setNextSectionTitle] = useState("");
  
  const currentSection = quizSection.find((section) => section.id === activeSection);
  const questions = currentSection?.exam || [];
  
  const sectionDuration = currentSection ? currentSection.duration * 60 : 0;

  const updateActiveQuizIndex = (value) => {
    dispatch(setActiveQuizIndex(value));
    onSelect();
  };

  const { t: tExam } = useLocale(localeItems.quizExam);

  const getButtonProps = (index) => {
    const quiz = quizList[index];

    console.log("quizList", quizList);

    const isActive = index === activeQuizIndex;
    const { isAnswered, isCheckedResult, isCorrect } = quiz;
    let color = "blue";

    if (isPracticeMode) {
      if (isCheckedResult) {
        color = isCorrect ? "green" : "red";
      }
    } else {
      color = isAnswered ? "green" : "blue";
    }

    return {
      appearance: isAnswered ? "primary" : "default",
      color,
      // disabled: isActive,
    };
  };

  const handleTimeUp = () => {
    // Xử lý khi hết giờ của phần hiện tại
    // Ví dụ: submit hoặc chuyển section...
  };

  const handleNextSection = () => {
    const currentIndex = quizSection.findIndex((section) => section.id === activeSection);
    if (currentIndex < quizSection.length - 1) {
      const nextSection = quizSection[currentIndex + 1];
      setNextSectionId(nextSection.id);
      setNextSectionTitle(nextSection.title); // Lưu lại title của section kế tiếp
      setShowConfirmationModal(true);
      setQuizData(nextSection);
    }
  };

  const confirmNextSection = () => {
    setActiveSection(nextSectionId);
    setShowConfirmationModal(false);
  };

  const cancelNextSection = () => {
    setNextSectionId(null);
    setShowConfirmationModal(false);
  };

  const handlePreSubmit = () => {
    const skippedQuestion = quizList.length - quizList.filter((item) => item.isAnswered).length;
    let message = tExam("do_you_want_to_submit");

    if (skippedQuestion) {
      message = tExam(
        skippedQuestion > 1 ? "skip_and_submit_plural" : "skip_and_submit",
        { count: skippedQuestion }
      );
    }
    // Hiển thị modal xác nhận submit, code không thay đổi ở đây
  };

  return (
    <div
      className={clsx("p-4", className)}
      style={{
        background: "#00B14F33",
        height: "600px",
        borderRadius: "0px 0px 20px 20px",
      }}
    >
      <div className="d-flex flex-column justify-content-between">
        <div className="d-flex flex-column gap-2">
          {!isPracticeMode && (
            <Tag
              className="d-flex justify-content-center align-items-center"
              style={{ background: "#ECF4FF" }}
            >
              <Timer
                key={activeSection}
                ref={timerRef}
                duration={sectionDuration}
                onFinish={handleTimeUp}
                style={{ fontSize: "1.5rem", padding: "0.5rem" }}
              />
            </Tag>
          )}

          <div
            className="fw-bold mb-2 mt-2"
            style={{ fontSize: "18px", textAlign: "center" }}
          >
            Các câu hỏi đã làm
          </div>

          <div className="d-flex flex-wrap gap-2 justify-content-start">
            {questions.map((item, index) => (
              <ConditionalWrapper
                key={index}
                condition={item.isFlagged}
                wrapper={Badge}
                wrapperProps={{ color: "yellow" }}
              >
                <Button
                  className="quiz-pagination-button"
                  onClick={() => updateActiveQuizIndex(index)}
                  {...getButtonProps(index)}
                >
                  {index + 1}
                </Button>
              </ConditionalWrapper>
            ))}
          </div>
        </div>

        <div className="d-flex justify-content-between gap-4 pt-3 pb-4 px-3">
          <Button
            appearance="primary"
            onClick={handleNextSection}
            disabled={activeSection === quizSection[quizSection.length - 1].id}
          >
            Phần tiếp theo
          </Button>

          {!isPracticeMode && (
            <Button
              appearance="primary"
              color="yellow"
              onClick={handlePreSubmit}
              endIcon={<MdFileUpload />}
            >
              Nộp bài
            </Button>
          )}
        </div>
      </div>

      {/* Modal xác nhận chuyển section */}
      <Modal open={showConfirmationModal} onClose={cancelNextSection}>
        <Modal.Header>
          <Modal.Title className="text-center fs-5">
          <strong>Bạn chắc chắn muốn chuyển qua phần {nextSectionTitle}</strong> 
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Nhấn “chắc chắn” đồng nghĩa với việc kết quả của phần thi này sẽ được ghi nhận!
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={confirmNextSection} appearance="primary">
            Chắc chắn
          </Button>
          <Button onClick={cancelNextSection} appearance="subtle">
            Hủy bỏ
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

const mapStateToProps = (state) => {
  const quizList = selectQuizList(state);
  const quizInfo = state.exam.quizInfo;
  const quizSection = state.exam.quizSection;

  return {
    quizList,
    quizInfo,
    quizSection,
    activeQuizIndex: state.exam.activeQuizIndex,
  };
};

export default connect(mapStateToProps)(QuizNavigation);
