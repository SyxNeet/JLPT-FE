import React, { useCallback, useState, useRef, useEffect } from "react";
import RichText from "../common/RichText";
import FuriganaHtmlText from "../common/FuriganaHtmlText";
import { IconButton, Message, Button, Whisper, Popover } from "rsuite";
import {
  MdOutlinedFlag,
  MdFlag,
  MdOutlineCancel,
  MdCheckCircleOutline,
  MdCheck,
  MdInfo,
  MdTaskAlt,
  MdAdd,
  MdMoreVert,
} from "react-icons/md";
import { selectQuizList, updateQuizAnswer, updateQuizFlag } from "@/redux/exam/examSlice";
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

// Define the custom Overlay component
const QuestionOverlay = React.forwardRef(({ style, onClose, children, ...rest }, ref) => {
  const styles = {
    ...style,
    color: '#000',
    background: '#ccefdc',
    padding: 10,
    borderRadius: 4,
    position: 'absolute',
    border: '1px solid #ddd',
    boxShadow: '0 3px 6px -2px rgba(0, 0, 0, 0.6)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'row',
    gap: '10px',
    alignItems: 'center',
    textAlign: 'center',
  };

  return (
    <div {...rest} style={styles} ref={ref}>
      {children}
    </div>
  );
});

// Add a global set to track displayed groups
const displayedGroups = new Set();
// Add a map to track question counts within each group
const groupQuestionCounts = new Map();
// Add a tracking for the last group we've seen in a listening section
let lastListeningGroup = null;

function Question({ sectionGroup, quiz, index, showResult, isPracticeMode, showFurigana = false, isMobile }) {
  const [localCheckedResult, setLocalCheckedResult] = useState(false);
  const [localIsCorrect, setLocalIsCorrect] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [shouldDisplayGroup, setShouldDisplayGroup] = useState(false);
  const [questionOrder, setQuestionOrder] = useState(index + 1);
  
  const whisperRef = useRef();
  if (!isPracticeMode) {
    showFurigana = false;
  }
  const { t: tQuestion } = useLocale(localeItems.quizQuestion);
  const dispatch = useDispatch();
  const {
    id,
    question_text,
    furi_question,
    pre_content,
    furi_pre_content, // Add this field
    group,
    furi_group, // Add this field
    group_general_content,
    general_feedback,
    furi_general_feedback, // Add this field
    isFlagged,
    question_type,
    list_answer,
    user_answer,
  } = quiz;
  // Calculate the correct order based on group and section
  useEffect(() => {
    // Check if we're in a listening section based on sectionGroup
    const isListeningSection = sectionGroup && sectionGroup.toLowerCase().includes('listening');
    
    if (isListeningSection) {
      // In listening sections, reset numbering for each new group
      if (!group || lastListeningGroup !== group) {
        // This is a new group or the first question in a group
        lastListeningGroup = group;
        // Reset counter for this listening group
        setQuestionOrder(1);
        if (group) {
          groupQuestionCounts.set(group, 1);
        }
      } else {
        // Same group in listening section, increment the counter
        const currentCount = groupQuestionCounts.get(group) || 0;
        const newCount = currentCount + 1;
        groupQuestionCounts.set(group, newCount);
        setQuestionOrder(newCount);
      }
    } else {
      // For non-listening sections, use regular index-based numbering
      setQuestionOrder(index + 1);
    }
    
    // Track which groups should display their headers
    if (group && !displayedGroups.has(group)) {
      displayedGroups.add(group);
      setShouldDisplayGroup(true);
    } else {
      setShouldDisplayGroup(false);
    }
    
    // Clear displayed groups and counters when component unmounts or when index is 0
    return () => {
      if (index === 0) {
        displayedGroups.clear();
        groupQuestionCounts.clear();
        lastListeningGroup = null;
      }
    };
  }, [group, index, sectionGroup]);
  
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
        order: questionOrder, // Replace order with questionOrder
        onUpdateAnswer: updateAnswers,
        disabled: isShowResult,
        showCorrectAnswers: isShowResult, // Show correct answers when showing results or in practice mode
        correctColor: "#28a745", // Green color for correct answers
        incorrectColor: "#dc3545", // Red color for incorrect answers
        isMobile: isMobile, // Pass the isMobile prop to answer components
      };

      const textStyle = {
        color: isShowResult ? (isCorrect ? "#28a745" : "#dc3545") : "inherit",
        fontWeight: isShowResult && isCorrect ? "bold" : "normal",
      };

      return (
        <div style={textStyle}>
          <QuestionComponent {...questionProps} />
        </div>
      );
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
  }, [questionOrder, quiz, isShowResult, isPracticeMode, isMobile, isCorrect]); // Add isCorrect to dependencies

  const checkAnswer = () => {
    let isCorrect = false;

    if (question_type === 1 || question_type === 3) {
      const correctAnswerIndex = list_answer.findIndex(answer => answer.correct);
      isCorrect = user_answer && user_answer[0] === correctAnswerIndex;
    } else if (question_type === 2) {
      const correctIndices = list_answer
        .map((answer, index) => answer.correct ? index : -1)
        .filter(index => index !== -1);
      isCorrect =
        Array.isArray(user_answer) &&
        user_answer.length === correctIndices.length &&
        user_answer.every(index => correctIndices.includes(index));
    } else if (question_type === 4) {
      const matches = user_answer || {};
      const correctMatches = {};
      list_answer.forEach((item, index) => {
        if (item.matching_to !== undefined) {
          correctMatches[index] = item.matching_to;
        }
      });
      isCorrect =
        Object.keys(correctMatches).length === Object.keys(matches).length &&
        Object.entries(correctMatches).every(([key, value]) => matches[key] === value);
    } else if (question_type === 5 || question_type === 6) {
      const correctOrder = list_answer
        .map((item, index) => ({ index, position: item.position || index }))
        .sort((a, b) => a.position - b.position)
        .map(item => item.index);

      isCorrect =
        Array.isArray(user_answer) &&
        user_answer.length === correctOrder.length &&
        user_answer.every((index, i) => index === correctOrder[i]);
    }

    setLocalCheckedResult(true);
    setLocalIsCorrect(isCorrect);
    setShowExplanation(false);

    dispatch(
      updateQuizAnswer({
        index,
        user_answer: user_answer,
        isCheckedResult: true,
        isCorrect: isCorrect,
      })
    );
  };

  const toggleExplanation = () => {
    setShowExplanation(!showExplanation);
  };

  const renderPopover = ({ onClose, ...rest }) => (
    <Popover title="Title" visible>
      <p>This is a default Popover </p>
      <p>Content</p>
    </Popover>
  );

  const mobileStyles = isMobile ? {
    fontSize: "0.95rem",
    padding: "8px",
    margin: "0 0 8px 0"
  } : {};

  return (
    <div id={`quiz-question-${index}`} className="container py-3 question-container" style={mobileStyles}>
      {shouldDisplayGroup && group && (
        <>
          <div
            className={clsx(
              "d-flex justify-content-between align-items-center",
            )}
          >
            <div style={{marginBottom: '20px'}}>
              <span className={clsx("fw-bold")} style={{ fontSize: "18px"}}>
                {/* Replace plain text with FuriganaHtmlText for group */}
                <b>
                  <FuriganaHtmlText 
                    content={group}
                    furiganaMap={furi_group || {}} 
                    textStyle={{ fontSize: '18px', fontWeight: 'bold'  }}
                    furiganaStyle={{ color: '#0056b3' }}
                    showFurigana={showFurigana} // Pass the visibility prop
                  />
                </b>
              </span>
            </div>
          </div>
          
          {/* Display group general content if available */}
          {group_general_content && (
            <div className="mt-2 mb-3">
              <RichText content={group_general_content} />
            </div>
          )}
        </>
      )}
      
      <div className="d-flex justify-content-between align-items-start">
        <div className="d-flex align-items-start">
         
          
          <div>
            {/* Replace RichText with FuriganaHtmlText for pre_content */}
            {pre_content && (
              <FuriganaHtmlText
                content={pre_content}
                furiganaMap={furi_pre_content || {}}
                textStyle={{ marginBottom: "8px" }}
                furiganaStyle={{ color: '#0056b3' }}
                showFurigana={showFurigana} // Pass the visibility prop
              />
            )}
            <div className="d-flex align-items-start gap-2">
              <div>{questionOrder}. </div>
            <FuriganaHtmlText 
              content={question_text}
              furiganaMap={furi_question || {}} 
              textStyle={{ 
                margin: 0,
                fontSize: '1.1rem'
              }}
              furiganaStyle={{
                color: '#0056b3',
                fontWeight: 'normal'
              }}
              showFurigana={showFurigana} // Pass the visibility prop
            />
            </div>
          </div>
        </div>
      </div>

      {renderAnswerSection()}

          {/* button check answer and show explanation */}
        {isPracticeMode && (
          <div className="d-flex justify-content-start mt-3">
            {/* Action button with custom Overlay */}
          
            <Whisper
              trigger="click"
              speaker={(props, ref) => {
                const { className, left, top, onClose } = props;
                return (
                  <QuestionOverlay style={{ left, top }} onClose={onClose} className={className} ref={ref}>
                    
                    {!isShowResult && (
                      <span>
                      <IconButton 
                        appearance="primary"
                        color="green"
                        circle
                        icon={<MdTaskAlt />}
                        size="xs"
                        onClick={() => {
                          checkAnswer();
                          onClose();
                        }}
                        disabled={!user_answer || (Array.isArray(user_answer) && user_answer.length === 0)} 
                      >
                        </IconButton>
                        <span  style={{fontSize: "10px"}}><br/>Check</span>
                        </span>
            
                    )}
                    
                    {(
                      <span>
                      <IconButton 
                        appearance="primary"
                        color="green"
                        circle
                        icon={<MdInfo />}
                        size="sm"
                        onClick={() => {
                          toggleExplanation();
                          onClose();
                        }}
                      >
                      
        
                      </IconButton>
                      <span style={{fontSize: "10px"}}><br/>Giải thích</span>
                      </span>
                    )}
                    
                  </QuestionOverlay>
                );
              }}
            >
              <IconButton 
                appearance="primary"
                color="green"
                circle
                icon={<MdAdd  />}
                size="sm"
              />
            </Whisper>
          
            {/* End Action button with custom Overlay */}
          </div>
        )}

      { (showExplanation || showResult) && general_feedback && (
        <Message className="my-2" type="info" showIcon header={<span className="h6">{tQuestion("explaination")}:</span>}>
          <div style={{
              maxHeight: '150px', // Approximately 5 rows of buttons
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
            }}>

            {/* Replace RichText with FuriganaHtmlText for general_feedback */}
            <FuriganaHtmlText
              content={general_feedback}
              furiganaMap={furi_general_feedback || {}}
              textStyle={{ fontSize: '1rem', marginTop: '8px' }}
              furiganaStyle={{ color: '#0056b3' }}
              showFurigana={showFurigana} // Pass the visibility prop
            />
          </div>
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
