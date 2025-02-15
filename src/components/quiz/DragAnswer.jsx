import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import React, { useState } from "react";
import DraggableAnswer from "./DraggableAnswer";
import { cloneDeep } from "lodash-es";
import useLocale from "@/hooks/useLocale";

const selectedAnswersKey = "selectedAnswers";
const availableAnswersKey = "availableAnswers";

function initAnswerState(listAnswer, userAnswer) {
  const listSelectedAnswer = userAnswer || [];
  const selectedAnswers = listAnswer
    .map(({ id }) => +id + 1)
    .filter((value) => !listSelectedAnswer.includes(value));

  return {
    [selectedAnswersKey]: listSelectedAnswer,
    [availableAnswersKey]: selectedAnswers,
  };
}

/**
 * Question type 5: drag correct answer to a box
 */
function DragAnswer({
  id,
  list_answer,
  user_answer = [],
  question_type,
  disabled,
  onUpdateAnswer = () => {},
}) {
  const [answerState, setAnswerState] = useState(() =>
    initAnswerState(list_answer, user_answer)
  );

  const { t: tQuestion } = useLocale(localeItems.common);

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
    const validKeys = [availableAnswersKey, selectedAnswersKey];

    if (validKeys.includes(sourceKey) && validKeys.includes(desKey)) {
      const selectedItem = answerState[sourceKey][sIndex];

      const newAnswerState = cloneDeep(answerState);

      // remove the item at the old position
      newAnswerState[sourceKey].splice(sIndex, 1);

      // insert selected item to the new position
      newAnswerState[desKey].splice(dIndex, 0, selectedItem);

      setAnswerState(newAnswerState);
      onUpdateAnswer(newAnswerState[selectedAnswersKey]);
    }
  };

  const listSelected = answerState[selectedAnswersKey].map(
    (id) => list_answer[+id - 1]
  );

  const listAnswer = answerState[availableAnswersKey].map(
    (id) => list_answer[+id - 1]
  );

  return (
    <div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable
          droppableId={selectedAnswersKey}
          key={selectedAnswersKey}
          isDropDisabled={disabled}
        >
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="droppable-container selected-list"
            >
              <p className="fw-500 text-muted">
                {listSelected.length > 0
                  ? `${tQuestion("your_selected_answers")}:`
                  : tQuestion("drag_your_selections_here")}
              </p>
              {listSelected.map((item, index) => (
                <DraggableAnswer
                  key={item.id}
                  answer={item}
                  index={index}
                  disabled={disabled}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
        <Droppable
          droppableId={availableAnswersKey}
          key={availableAnswersKey}
          isDropDisabled={disabled}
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
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}

export default DragAnswer;
