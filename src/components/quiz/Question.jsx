import React, { useCallback, useState } from "react";
import RichText from "../common/RichText";
import { IconButton, Message, Button } from "rsuite";
import {
  MdOutlinedFlag,
  MdFlag,
  MdOutlineCancel,
  MdCheckCircleOutline,
  MdCheck,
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
function Question({ quiz, index, showResult, isPracticeMode }) {
  const [localCheckedResult, setLocalCheckedResult] = useState(false);
  const [localIsCorrect, setLocalIsCorrect] = useState(false);
  
  const { t: tQuestion } = useLocale(localeItems.quizQuestion);
  const dispatch = useDispatch();
  const {
    id,
    question_text,
    group,
    general_feedback,
    isFlagged,
    question_type,
    list_answer,
    user_answer,
  } = quiz;
  
  // question order
  const order = index + 1;
  
  const isShowResult = showResult || localCheckedResult;
  const isCorrect = quiz.isCorrect !== undefined ? quiz.isCorrect : localIsCorrect;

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

  const checkAnswer = () => {
    let isCorrect = false;
    
    if (question_type === 1 || question_type === 3) {
      // Single choice questions
      const correctAnswerIndex = list_answer.findIndex(answer => answer.correct);
      isCorrect = user_answer && user_answer[0] === correctAnswerIndex;
    } 
    else if (question_type === 2) {
      // Multiple choice questions
      const correctIndices = list_answer
        .map((answer, index) => answer.correct ? index : -1)
        .filter(index => index !== -1);
        
      isCorrect = 
        Array.isArray(user_answer) && 
        user_answer.length === correctIndices.length &&
        user_answer.every(index => correctIndices.includes(index));
    } 
    else if (question_type === 4) {
      // Matching questions
      const matches = user_answer || {};
      // Extract the correct matches from list_answer
      // Note: Exact implementation depends on how matching answers are represented
      // This is a placeholder and may need adjustment
      const correctMatches = {};
      list_answer.forEach((item, index) => {
        if (item.matching_to !== undefined) {
          correctMatches[index] = item.matching_to;
        }
      });
      
      isCorrect = 
        Object.keys(correctMatches).length === Object.keys(matches).length && 
        Object.entries(correctMatches).every(([key, value]) => 
          matches[key] === value);
    }
    else if (question_type === 5 || question_type === 6) {
      // Drag or Order questions
      // Extract the correct order from list_answer
      // This is a placeholder and may need adjustment
      const correctOrder = list_answer
        .map((item, index) => ({ index, position: item.position || index }))
        .sort((a, b) => a.position - b.position)
        .map(item => item.index);
        
      isCorrect = 
        Array.isArray(user_answer) && 
        user_answer.length === correctOrder.length &&
        user_answer.every((index, i) => index === correctOrder[i]);
    }
    
    // Update local state for the checked result
    setLocalCheckedResult(true);
    setLocalIsCorrect(isCorrect);
    
    // Optionally, update Redux store if needed
    dispatch(
      updateQuizAnswer({
        index,
        user_answer: user_answer,
        isCheckedResult: true,
        isCorrect: isCorrect
      })
    );
  };

  return (
    <div id={`quiz-question-${index}`} className="container py-3">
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
          <span className={clsx("fw-bold mb-0", { "ms-2": isShowResult })} style={{fontSize: "18px"}}>
            {group}
          </span>
        </div>
        <div>
          {isShowResult && (
            <span className={clsx("fw-500 me-3")}>
              {isCorrect ? tQuestion("correct") : tQuestion("incorrect")}
            </span>
          )}
        </div>
      </div>
      <RichText content={order +". " + question_text} style={{fontSize: "16px"}}/>

      {renderAnswerSection()}

      {!isShowResult && (
        <div className="d-flex justify-content-end mt-3">
          <IconButton 
            appearance="primary" 
            icon={<MdCheck />}
            onClick={checkAnswer}
            disabled={!user_answer || (Array.isArray(user_answer) && user_answer.length === 0)}
          >
          </IconButton>
        </div>
      )}

      {isShowResult &&  general_feedback && (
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
