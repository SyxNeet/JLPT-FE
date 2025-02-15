import React, { useMemo, useState } from "react";
import DraggableAnswer from "./DraggableAnswer";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { cloneDeep } from "lodash-es";
import { Col, Row } from "rsuite";
import RichText from "../common/RichText";
import useLocale from "@/hooks/useLocale";
import { localeItems } from "@/config/localeConfig";

const selectedAnswersKey = "selectedAnswers";
const availableAnswersKey = "availableAnswers";

const generateSelectedKey = (index) => `${selectedAnswersKey}${index}`;

function initAnswerState(listAnswer, userAnswer) {
  const availableAnswers = listAnswer
    .map(({ id }) => +id + 1)
    .filter((value) => !userAnswer.includes(value));

  const selectedAnswers = {};

  listAnswer.forEach(({ id }, index) => {
    selectedAnswers[generateSelectedKey(id)] = userAnswer[index]
      ? [userAnswer[index]]
      : [];
  });

  return {
    [availableAnswersKey]: availableAnswers,
    ...selectedAnswers,
  };
}

function DroppableAnswer({ answer, selectedAnswer, disabled }) {
  const { t: tQuestion } = useLocale(localeItems.quizQuestion);

  const { id, l_choice } = answer;
  return (
    <div>
      <div className="d-flex gap-2 mb-2">
        <span className="fw-500">{+id + 1}.</span>{" "}
        <RichText content={l_choice} textOnly />
      </div>
      <Droppable
        droppableId={generateSelectedKey(id)}
        isDropDisabled={disabled}
      >
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="droppable-container one-selection-box"
          >
            {selectedAnswer ? (
              <DraggableAnswer
                key={selectedAnswer.id}
                answer={selectedAnswer}
                index={0}
                disabled={disabled}
                alphabetPrefix
              />
            ) : (
              <p className="fw-500 text-muted">
                {tQuestion("drag_your_selection_here")}
              </p>
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

/**
 * Question type 4 - Matching answer to the respective clause
 */
function MatchingAnswer({
  id,
  list_answer,
  user_answer = [],
  disabled,
  onUpdateAnswer = () => {},
}) {
  const { t: tQuestion } = useLocale(localeItems.common);

  const [answerState, setAnswerState] = useState(() =>
    initAnswerState(list_answer, user_answer || [])
  );

  const keyLabelList = useMemo(() => {
    return list_answer.map(({ id }) => generateSelectedKey(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getSelectedAnswer = (id) => {
    const selectedKey = generateSelectedKey(id);
    const answerArr = answerState[selectedKey];

    if (answerArr?.[0] > 0) {
      const answerIndex = answerArr[0] - 1;

      return list_answer[answerIndex];
    }

    return null;
  };

  const onDragEnd = (dragEvent) => {
    if (disabled) {
      return;
    }

    const { destination, source } = dragEvent;

    // drag outside of draggable and droppable area
    if (!destination) {
      return;
    }

    const sIndex = source.index;
    const dIndex = destination.index;

    // drag to the original position
    if (destination.droppableId === source.droppableId) {
      if (dIndex === sIndex) {
        return;
      }
    }

    const sourceKey = source.droppableId;
    const desKey = destination.droppableId;
    const validKeys = [availableAnswersKey, ...keyLabelList];

    if (validKeys.includes(sourceKey) && validKeys.includes(desKey)) {
      const selectedItem = answerState[sourceKey][sIndex];
      const newAnswerState = cloneDeep(answerState);

      // drop to a box which has already had answer => replace the old answer by the new one
      const isReplaceAnswer =
        desKey.startsWith(selectedAnswersKey) && answerState[desKey].length > 0;

      if (isReplaceAnswer) {
        // swap 2 answers -- override the selected answers and move the current answer to sourceKey array
        [newAnswerState[sourceKey][sIndex], newAnswerState[desKey][0]] = [
          newAnswerState[desKey][0],
          newAnswerState[sourceKey][sIndex],
        ];
      } else {
        // remove the item at the old position
        newAnswerState[sourceKey].splice(sIndex, 1);

        // insert selected item to the new position
        newAnswerState[desKey].splice(dIndex, 0, selectedItem);
      }

      const userAnswers = keyLabelList.map(
        (key) => newAnswerState[key][0] || -1
      );

      setAnswerState(newAnswerState);
      onUpdateAnswer(userAnswers);
    }
  };

  const listAnswer = answerState[availableAnswersKey].map(
    (id) => list_answer[+id - 1]
  );

  return (
    <div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Row>
          <Col xs={24} lg={12}>
            {list_answer.map((item, index) => (
              <DroppableAnswer
                key={item.id}
                answer={item}
                selectedAnswer={getSelectedAnswer(item.id)}
                index={index}
                disabled={disabled}
              />
            ))}
          </Col>
          <Col xs={24} lg={12}>
            <Droppable
              droppableId={availableAnswersKey}
              key={availableAnswersKey}
              disabled={disabled}
            >
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="droppable-container"
                >
                  <p className="fw-500 text-muted">{tQuestion("answers")}:</p>
                  {listAnswer.map((item, index) => (
                    <DraggableAnswer
                      key={item.id}
                      answer={item}
                      index={index}
                      disabled={disabled}
                      alphabetPrefix
                    />
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </Col>
        </Row>
      </DragDropContext>
    </div>
  );
}

export default MatchingAnswer;
