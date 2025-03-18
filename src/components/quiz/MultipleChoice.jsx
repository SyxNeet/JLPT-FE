import React from "react";
import { Checkbox, CheckboxGroup, Form, Radio, RadioGroup, Row, Col } from "rsuite";
import RichText from "../common/RichText";
import FuriganaHtmlText from "../common/FuriganaHtmlText";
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
  showFurigana = false, // Add this prop with a default
  isMobile = false, // Make sure we have the isMobile prop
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

  // Create chunks of answer options - updated for mobile view
  const createRows = (items) => {
    const rows = [];
    // Check if any answer is longer than 10 characters
    const hasLongAnswer = items.some(item => item.choice.length > 10);
    
    // If on mobile or has long answer, use 1 item per row
    // Otherwise use 2 items per row (original behavior)
    const itemsPerRow = hasLongAnswer || isMobile ? 1 : 2;
    
    for (let i = 0; i < items.length; i += itemsPerRow) {
      rows.push(items.slice(i, i + itemsPerRow));
    }
    return rows;
  };

  // Filter out empty options
  const filteredAnswers = list_answer.filter(item => item.choice.trim() !== "");
  const answerRows = createRows(filteredAnswers);

  // Determine if an answer is correct
  const isCorrectAnswer = (index) => {
    return filteredAnswers[index] && filteredAnswers[index].correct === true;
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
  // Get style for the order number based on correctness
  const getOrderTextStyle = (index) => {
    if (!showCorrectAnswers) return {}; 
  
    const isCorrect = isCorrectAnswer(index); // Kiểm tra đáp án đúng
  
    return {
      color: isCorrect ? correctColor : incorrectColor, // Đúng xanh, sai đỏ
      // fontWeight: isCorrect ? 'bold' : 'normal', // Chỉ in đậm nếu đúng
    };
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
          <Row key={`row-${rowIndex}`} style={{  marginBottom: isMobile? '0px' : '15px'  }}>
            {row.map((item, colIndex) => {
              const index = isMobile ? 
                // For mobile: index is just the row index
                rowIndex : 
                // For desktop: calculate index based on 2 columns
                rowIndex * 2 + colIndex;
                
              return (
                // Full width on mobile (xs=24), half width on desktop (xs=12)
                <Col 
                  xs={24} 
                  sm={filteredAnswers.some(item => item.choice.length > 10) ? 24 : 12} 
                  key={`col-${index}`} 
                  style={{ paddingBottom: '4px' }}
                >
                  {/* Customize the radio/checkbox container */}
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'row'
                  }}>
                    {/* Radio/checkbox button only */}
                    <OptionElement 
                      value={index}
                      color={(showCorrectAnswers) ? (isCorrectAnswer(index) ? "green" : "red") : "blue"}
                      style={{ marginRight: '4px' }}
                      children={null} // Remove default children rendering
                    />
                    
                    {/* Order number and text content */}
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start',
                      paddingTop: '0.4em', // Space for furigana
                      marginLeft: '4px',
                      ...getOrderTextStyle(index)
                    }}>
                      <span 
                        className="fw-500"
                        style={{
                          ...getOrderNumberStyle(index),
                          marginRight: '8px'
                        }}
                      >
                        {index+1}.
                      </span>
                      
                      <FuriganaHtmlText
                        content={item.choice}
                        furiganaMap={item.furi_choice || {}}
                        textStyle={{
                          fontSize: "14px",
                          display: "inline-block",
                          ...getOptionStyle(index)
                        }}
                        furiganaStyle={{
                          color: '#0056b3',
                          fontSize: '10px'
                        }}
                        showFurigana={showFurigana} // Pass the visibility prop
                      />
                    </div>
                  </div>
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
