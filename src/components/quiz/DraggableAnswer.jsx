import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Draggable } from "@hello-pangea/dnd";
import DragableIcon from "@rsuite/icons/Dragable";
import { MdDragIndicator } from "react-icons/md";
import RichText from "../common/RichText";
import { getAnswerLetter } from "@/utils/stringUtils";

const DRAG_TYPE = {
  DRAG: "drag",
  ORDER: "order",
};
function DraggableAnswer({ index, answer, type, disabled, alphabetPrefix }) {
  const { id, choice, r_choice } = answer;
  const DragIcon = useMemo(
    () => (type === DRAG_TYPE.ORDER ? DragableIcon : MdDragIndicator),
    [type]
  );

  const getPrefix = (id) => {
    if (alphabetPrefix) {
      return getAnswerLetter(+id);
    }

    // order by numeric
    return +id + 1;
  };

  return (
    <Draggable draggableId={id} index={index} isDragDisabled={disabled}>
      {(provided) => (
        <div
          className="answer-draggable shadow-sm bg-light"
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          ref={provided.innerRef}
        >
          <DragIcon />
          <span className="fw-500 pe-2">{getPrefix(id)}.</span>
          <RichText content={choice || r_choice} textOnly />
        </div>
      )}
    </Draggable>
  );
}

DraggableAnswer.propTypes = {
  index: PropTypes.number,
  answer: PropTypes.object,
  type: PropTypes.oneOf([DRAG_TYPE.DRAG, DRAG_TYPE.ORDER]),
};

DraggableAnswer.defaultProps = {
  type: DRAG_TYPE.DRAG,
};

export default DraggableAnswer;
