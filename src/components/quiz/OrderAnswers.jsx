import React, { useState } from "react";
import { Droppable, DragDropContext } from "@hello-pangea/dnd";
import DraggableAnswer from "./DraggableAnswer";
import useLocale from "@/hooks/useLocale";
import { localeItems } from "@/config/localeConfig";

const initAnswersOrder = (totalAnswer, userAnswer = []) => {
  if (userAnswer?.length > 0) {
    return userAnswer;
  }

  // innit default order [1 -> length]
  return Array.from({ length: totalAnswer }, (_, index) => index + 1);
};

/**
 * Question type 6
 */
function OrderAnswer({
  id,
  list_answer,
  user_answer = [],
  onUpdateAnswer = () => {},
  disabled,
}) {
  const { t: tQuestion } = useLocale(localeItems.quizQuestion);

  const [answersOrder, setAnswersOrder] = useState(() =>
    initAnswersOrder(list_answer.length, user_answer)
  );

  const onDragEnd = (data) => {
    if (disabled) {
      return;
    }

    const { destination, source } = data;

    // drag outside of draggable and droppable area
    if (!destination) {
      return;
    }

    // drag to the original position
    if (
      destination.droppableId == source.droppableId &&
      destination.index == source.index
    ) {
      return;
    }

    const dIndex = destination.index;
    const sIndex = source.index;

    const newOrder = [...answersOrder];

    newOrder.splice(sIndex, 1);
    newOrder.splice(dIndex, 0, answersOrder[sIndex]);

    setAnswersOrder(newOrder);
    onUpdateAnswer(newOrder);
  };

  return (
    <div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId={id} isDropDisabled={disabled}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="droppable-container"
            >
              <p className="fw-500 text-muted">
                {tQuestion("rearrange_answers_in_the_correct_order")}
              </p>

              {answersOrder.map((order, index) => (
                <DraggableAnswer
                  key={order}
                  answer={list_answer[order - 1]}
                  index={index}
                  type="order"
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

export default OrderAnswer;
