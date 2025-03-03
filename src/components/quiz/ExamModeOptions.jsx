import React, { useState } from "react";
import { Button, Col, RadioTile, RadioTileGroup, Row } from "rsuite";
import { MdOutlineLockClock, MdOutlineFactCheck } from "react-icons/md";

import { EXAM_MODE } from "@/redux/exam/examHelper";
import { useDispatch } from "react-redux";
import { updateExamMode } from "@/redux/exam/examSlice";
import { localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";

function ExamModeOptions() {
  const [examMode, setExamMode] = useState(EXAM_MODE.PRACTICE);
  const { t: tButton } = useLocale(localeItems.button);
  const { t: tExam } = useLocale(localeItems.quizExam);

  const dispatch = useDispatch();

  const handleUpdateExamMode = () => {
    dispatch(updateExamMode(examMode));
  };

  return (
    <div className="p-4">
      <p className="h5 my-3 text-muted">{tExam("choose_the_mode")}</p>
      <Row>
        <Col xs={24} lg={16}>
          <RadioTileGroup value={examMode} onChange={setExamMode}>
            <RadioTile
              icon={<MdOutlineFactCheck color="green" />}
              label={tExam("practice_mode")}
              value={EXAM_MODE.PRACTICE}
            >
              <ul>
                <li>{tExam("time_is_not_limited")}</li>
                <li>{tExam("can_check_answers")}</li>
                <li>{tExam("no_need_to_submit")}</li>
              </ul>
            </RadioTile>
            <RadioTile
              icon={<MdOutlineLockClock color="orange" />}
              label={tExam("strict_mode")}
              value={EXAM_MODE.STRICT}
            >
              <ul>
                <li>{tExam("limit_time")}</li>
                <li>{tExam("can_not_check_answers")}</li>
                <li>{tExam("results_will_be_recorded")}</li>
              </ul>
            </RadioTile>
          </RadioTileGroup>
          <div className="d-flex mt-4 justify-content-end">
            <Button appearance="primary" onClick={handleUpdateExamMode}>
              {tButton("continue")}
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default ExamModeOptions;
