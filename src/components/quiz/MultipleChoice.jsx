import React from "react";
import { Checkbox, CheckboxGroup, Form, Radio, RadioGroup } from "rsuite";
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
  return (
    <Form.Group controlId={`question-${order}`}>
      <GroupElement
        className="ps-3"
        name={`question-${order}`}
        onChange={handleOnChange}
        value={value}
      >
        {list_answer.map((item, index) => (
          <OptionElement key={index} value={index}>
            <span className="fw-500 pe-1">{getAnswerLetter(index)}.</span>
            <RichText as="span" content={item.choice} textOnly />
          </OptionElement>
        ))}
      </GroupElement>
    </Form.Group>
  );
}

export default MultipleChoice;
