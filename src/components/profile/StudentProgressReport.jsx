import React, { useEffect, useState } from 'react';
import { Panel, PanelGroup, Row, Col, Loader, Message, RadioGroup, Radio } from 'rsuite';
import { courseService } from '@/services';

// Import the separated components
import ScoreTable from './ScoreTable';
import CorrectRateTable from './CorrectRateTable';
import TimeSpentTable from './TimeSpentTable';
import ProgressChart from './ProgressChart';
import CorrectRateChart from './CorrectRateChart';
import TimeSpentChart from './TimeSpentChart';

const StudentProgressReport = () => {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState('N1'); // Default to N1,N2
  
  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        // Pass the selected level as a parameter
        const data = await courseService.getStudentProgressReport({ level: selectedLevel });
        setReportData(data);
      } catch (err) {
        console.error('Failed to fetch report data:', err);
        setError('Không thể tải dữ liệu báo cáo. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [selectedLevel]); // Re-fetch when level changes

  // Handle level filter change
  const handleLevelChange = (value) => {
    setSelectedLevel(value);
  };

  if (loading) {
    return <Loader center content="Đang tải dữ liệu..." />;
  }

  if (error) {
    return <Message type="error">{error}</Message>;
  }

  return (
    <Panel bordered>
      {/* Level Filter */}
      <Panel header="Chọn cấp độ" bordered className="mb-3">
        <RadioGroup 
          name="levelFilter" 
          value={selectedLevel}
          onChange={handleLevelChange}
          inline
        >
          <Radio value="N1">N1</Radio>
          <Radio value="N2">N2</Radio>
          <Radio value="N3">N3</Radio>
          <Radio value="N4">N4</Radio>
          <Radio value="N5">N5</Radio>
        </RadioGroup>
      </Panel>
      
      {reportData.length === 0 ? (
        <Message type="info">Chưa có dữ liệu báo cáo học tập cho cấp độ {selectedLevel}.</Message>
      ) : (
        <PanelGroup accordion defaultActiveKey={0}>
          <Panel header="Điểm số và tiến độ" eventKey={0} collapsible  style={{ maxHeight: "400px", height: "100%", overflowY: "auto"}}> 
            <Row>
              <Col xs={24}>
                {/* Pass selectedLevel to ScoreTable */}
                <ScoreTable data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>
            
            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                {/* Pass selectedLevel to ProgressChart */}
                <ProgressChart data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>
          </Panel>
          
          <Panel header="Tỷ lệ đúng" eventKey={1} collapsible>
            <Row>
              <Col xs={24}>
                <CorrectRateTable data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>

            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                <CorrectRateChart data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>
          </Panel>

          <Panel header="Thời gian làm bài" eventKey={2} collapsible>
            <Row>
              <Col xs={24}>
                <TimeSpentTable data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>

            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                <TimeSpentChart data={reportData} selectedLevel={selectedLevel} />
              </Col>
            </Row>
          </Panel>
        </PanelGroup>
      )}
    </Panel>
  );
};

export default StudentProgressReport;
