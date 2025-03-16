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
    <div className="d-flex flex-column align-items-center" style={{ width: '100%', textAlign: 'center' }}>
      <p className="h5 my-3 text-muted" style={{ marginBottom: '20px' }}>{tExam("choose_the_mode")}</p>
      
      <Row style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
        <Col xs={24} md={22} style={{ margin: '0 auto' }}>
          <RadioTileGroup 
          
            value={examMode} 
            onChange={setExamMode}
            style={{ width: '100%'  }}
          >
            <RadioTile
              icon={<MdOutlineFactCheck color="green" />}
              label={tExam("practice_mode")}
              value={EXAM_MODE.PRACTICE}
              style={{textAlign: 'left'}}
            >
              <ul style={{ textAlign: 'left', marginLeft: '20px' }}>
                <li>{tExam("time_is_not_limited")}</li>
                <li>{tExam("can_check_answers")}</li>
                <li>{tExam("no_need_to_submit")}</li>
              </ul>
            </RadioTile>
            <RadioTile
              icon={<MdOutlineLockClock color="orange" />}
              label={tExam("strict_mode")}
              value={EXAM_MODE.STRICT}
              style={{textAlign: 'left'}}
            >
              <ul style={{ textAlign: 'left', marginLeft: '20px' }}>
                <li>{tExam("limit_time")}</li>
                <li>{tExam("can_not_check_answers")}</li>
                <li>{tExam("results_will_be_recorded")}</li>
              </ul>
            </RadioTile>
          </RadioTileGroup>
          
          <div className="d-flex mt-4 justify-content-center" style={{ marginTop: '30px' }}>
            <Button 
              appearance="primary" 
              onClick={handleUpdateExamMode}
              className="button-type-2"
            >
              <span>{tButton("continue")}</span>
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default ExamModeOptions;
