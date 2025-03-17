import {
  selectIsPracticeMode,
  selectQuizList,
  setActiveQuizIndex,
} from "@/redux/exam/examSlice";
import React from "react";
import { connect, useDispatch, useSelector } from "react-redux";
import { Badge, Button } from "rsuite";
import ConditionalWrapper from "../common/ConditionalWrapper";
import clsx from "clsx";

function QuizNavigation({
  quizList,
  activeQuizIndex,
  className,
  onSelect = () => {},
}) {
  const isPracticeMode = useSelector(selectIsPracticeMode);

  const dispatch = useDispatch();

  const updateActiveQuizIndex = (value) => {
    dispatch(setActiveQuizIndex(value));
    onSelect();
    
    // Auto-scroll to the selected question with a slight delay to ensure state updates
    setTimeout(() => {
      const questionElement = document.getElementById(`quiz-question-${value}`);
      if (questionElement) {
        questionElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        console.warn(`Element with ID quiz-question-${value} not found`);
      }
    }, 100); // A slightly longer delay to ensure the component has been rendered
  };

  const getButtonProps = (index) => {
    const quiz = quizList[index];

    const isActive = index === activeQuizIndex;
    const { isAnswered, isCheckedResult, isCorrect } = quiz;

    let color = "green";

    // show the answer status in practice mode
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
      disabled: false,
    };
  };

  return (
    <div
      className={clsx(
        "d-flex flex-wrap gap-2 justify-content-start",
        className
      )}
      style={{
        maxHeight: '200px', // Approximately 5 rows of buttons
        overflowY: 'auto',
        padding: '10px',
        // Add custom scrollbar styling
        scrollbarWidth: 'thin',
        scrollbarColor: '#888 #f1f1f1',
        '&::-webkit-scrollbar': {
          width: '8px'
        },
        '&::-webkit-scrollbar-track': {
          background: '#f1f1f1',
          borderRadius: '4px'
        },
        '&::-webkit-scrollbar-thumb': {
          background: '#888',
          borderRadius: '4px'
        }
      }}
    >
      {quizList.map((item, index) => (
        <ConditionalWrapper
          key={index}
          condition={item.isFlagged}
          wrapper={Badge}
          wrapperProps={{
            color: "yellow",
          }}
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
  );
}

const mapStateToProps = (state) => {
  const quizList = selectQuizList(state);

  return {
    quizList,
    activeQuizIndex: state.exam.activeQuizIndex,
  };
};

export default connect(mapStateToProps)(QuizNavigation);
