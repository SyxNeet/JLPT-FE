import React, { useCallback } from "react";
import RichText from "../common/RichText";
import { IconButton, Message } from "rsuite";
import {
  MdOutlinedFlag,
  MdFlag,
  MdOutlineCancel,
  MdCheckCircleOutline,
} from "react-icons/md";
import {
  selectQuizList,
  updateQuizAnswer,
  updateQuizFlag,
} from "@/redux/exam/examSlice";
import { connect, useDispatch } from "react-redux";
import MultipleChoice from "./MultipleChoice";
import clsx from "clsx";
import MatchingAnswer from "./MatchingAnswer";
import DragAnswer from "./DragAnswer";
import OrderAnswers from "./OrderAnswers";
import useLocale from "@/hooks/useLocale";
import { localeItems } from "@/config/localeConfig";

const questionMap = {
  1: MultipleChoice,
  2: MultipleChoice, // multiple correct answers
  3: MultipleChoice,
  4: MatchingAnswer,
  5: DragAnswer,
  6: OrderAnswers,
};

// TODO: implement the logic to show detail answer status (which is correct/incorrect answers)
function Question({ quiz, index, showResult }) {
  const { t: tQuestion } = useLocale(localeItems.quizQuestion);
  const dispatch = useDispatch();
  const {
    id,
    question_text,
    general_feedback,
    isFlagged,
    isCorrect,
    isCheckedResult,
  } = quiz;
  // question order
  const order = index + 1;

  const isShowResult = showResult || isCheckedResult;

  const flagIcon = (
    <span className="text-18">
      {isFlagged ? <MdFlag className="text-danger" /> : <MdOutlinedFlag />}
    </span>
  );

  const updateAnswers = (answers) => {
    dispatch(
      updateQuizAnswer({
        index,
        user_answer: answers,
      })
    );
  };

  const toggleFlagQuestion = () => {
    dispatch(
      updateQuizFlag({
        index,
        isFlagged: !isFlagged,
      })
    );
  };

  const renderAnswerSection = useCallback(() => {
    const QuestionComponent = questionMap[quiz.question_type];

    if (QuestionComponent) {
      const questionProps = {
        ...quiz,
        order,
        onUpdateAnswer: updateAnswers,
        disabled: isShowResult,
      };
      return <QuestionComponent {...questionProps} />;
    }

    return (
      <Message
        showIcon
        type="error"
        header={`Error - type ${quiz.question_type}`}
        className="my-2"
      >
        {tQuestion("unknown_format")}
      </Message>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, quiz]);

  return (
    <div className="container py-3">
      <div
        className={clsx(
          "d-flex justify-content-between align-items-center",
          clsx(
            { "text-success": isShowResult && isCorrect },
            { "text-danger": isShowResult && !isCorrect }
          )
        )}
      >
        <div>
          {isShowResult ? (
            isCorrect ? (
              <MdCheckCircleOutline />
            ) : (
              <MdOutlineCancel />
            )
          ) : null}
          <span className={clsx("fw-bold h6 mb-0", { "ms-2": isShowResult })}>
            {tQuestion("question")} {order}:
          </span>
        </div>
        <div>
          {isShowResult && (
            <span className={clsx("fw-500 me-3")}>
              {isCorrect ? tQuestion("correct") : tQuestion("incorrect")}
            </span>
          )}
          <IconButton
            disabled={isShowResult}
            icon={flagIcon}
            onClick={toggleFlagQuestion}
          />
        </div>
      </div>
      <RichText content={question_text} />

      {renderAnswerSection()}

      {isShowResult && (
        <Message
          className="my-2"
          type="info"
          showIcon
          header={<span className="h6">{tQuestion("explaination")}:</span>}
        >
          <RichText content={general_feedback} />
        </Message>
      )}
    </div>
  );
}

const mapStateToProps = (state, ownProps) => {
  const { index } = ownProps;
  const quizList = selectQuizList(state);

  const quiz = quizList[index] || {};

  return {
    quiz,
    totalQuestions: quizList.length,
    ...ownProps,
  };
};

export default connect(mapStateToProps)(Question);
