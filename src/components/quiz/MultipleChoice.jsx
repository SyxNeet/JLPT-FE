import React from "react";
import { Checkbox, CheckboxGroup, Form, Radio, RadioGroup, Row, Col } from "rsuite";
import RichText from "../common/RichText";
import { getAnswerLetter } from "@/utils/stringUtils";

/**
 * Question type 1, 2 and 3
 */
function MultipleChoice({
  order,
  list_answer,
  user_answer = [],
  question_type,
  disabled,
  onUpdateAnswer = () => {},
  showCorrectAnswers = false,
  correctColor = "#28a745",
  incorrectColor = "#dc3545",
}) {
  const GroupElement = question_type === 2 ? CheckboxGroup : RadioGroup;
  const OptionElement = question_type === 2 ? Checkbox : Radio;

  const handleOnChange = (value) => {
    if (disabled) {
      return;
    }

    let result = [value];

    // multiple answers
    if (question_type === 2) {
      result = value.sort();
    }

    onUpdateAnswer(result);
  };

  let value = null;
  if (Array.isArray(user_answer)) {
    // type 2: array (multiple answers), type 2 OR 3: string
    value = question_type === 2 ? user_answer : user_answer?.[0];
  }
  console.log("order",order)
  console.log("value", value)

  // Create chunks of answer options for 2x2 grid
  const createRows = (items) => {
    const rows = [];
    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }
    return rows;
  };

  const answerRows = createRows(list_answer);

  // Determine if an answer is correct
  const isCorrectAnswer = (index) => {
    return list_answer[index] && list_answer[index].correct === true;
  };

  // Get style for answer option text based on correctness
  const getOptionStyle = (index) => {
    if (!showCorrectAnswers) return {};
    
    return isCorrectAnswer(index) 
      ? { color: correctColor, fontWeight: 'bold' } 
      : { color: incorrectColor };
  };

  // Get style for the order number based on correctness
  const getOrderNumberStyle = (index) => {
    if (!showCorrectAnswers) return {};
    
    return isCorrectAnswer(index) 
      ? { color: correctColor, fontWeight: 'bold' } 
      : { color: incorrectColor };
  };

  // Custom styles for radio/checkbox components

  return (
    <Form.Group controlId={`question-${order}`}>
      <GroupElement
        className="ps-3"
        name={`question-${order}`}
        onChange={handleOnChange}
        value={value}
      >
        {answerRows.map((row, rowIndex) => (
          <Row key={`row-${rowIndex}`}>
            {row.map((item, colIndex) => {
              const index = rowIndex * 2 + colIndex;
              return (
                <Col xs={12} key={`col-${index}`}>
                  <OptionElement 
                    value={index}

                    color={(showCorrectAnswers) ? (isCorrectAnswer(index) ? "green" : "red") : "blue"} 
                  >
                    <span 
                      className="fw-500 pe-1"
                      style={getOrderNumberStyle(index)}
                    >
                      {index+1}.
                    </span>
                    <RichText 
                      as="span" 
                      content={item.choice} 
                      style={{
                        fontSize: "14px",
                        ...getOptionStyle(index)
                      }}
                    />
                    {/* {showCorrectAnswers && isCorrectAnswer(index) && (
                      <span style={{ marginLeft: '5px', color: correctColor }}>✓</span>
                    )} */}
                  </OptionElement>
                </Col>
              );
            })}
          </Row>
        ))}
      </GroupElement>
    </Form.Group>
  );
}

export default MultipleChoice;
