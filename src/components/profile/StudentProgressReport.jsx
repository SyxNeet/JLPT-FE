import React, { useEffect, useState } from 'react';
import { Panel, PanelGroup, Row, Col, Loader, Message } from 'rsuite';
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

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        const data = await courseService.getStudentProgressReport();
        setReportData(data);
      } catch (err) {
        console.error('Failed to fetch report data:', err);
        setError('Không thể tải dữ liệu báo cáo. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  if (loading) {
    return <Loader center content="Đang tải dữ liệu..." />;
  }

  if (error) {
    return <Message type="error">{error}</Message>;
  }

  return (
    <Panel bordered>
      {reportData.length === 0 ? (
        <Message type="info">Chưa có dữ liệu báo cáo học tập.</Message>
      ) : (
        <PanelGroup accordion defaultActiveKey={0}>
          <Panel header="Điểm số và tiến độ" eventKey={0} collapsible>
            <Row>
              <Col xs={24}>
                <ScoreTable data={reportData} />
              </Col>
            </Row>
            
            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                <ProgressChart data={reportData} />
              </Col>
            </Row>
          </Panel>
          
          <Panel header="Tỷ lệ đúng" eventKey={1} collapsible>
            <Row>
              <Col xs={24}>
                <CorrectRateTable data={reportData} />
              </Col>
            </Row>

            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                <CorrectRateChart data={reportData} />
              </Col>
            </Row>
          </Panel>

          <Panel header="Thời gian làm bài" eventKey={2} collapsible>
            <Row>
              <Col xs={24}>
                <h4>Thời gian làm bài từng phần</h4>
                <TimeSpentTable data={reportData} />
              </Col>
            </Row>

            <Row style={{ marginTop: '30px' }}>
              <Col xs={24}>
                <TimeSpentChart data={reportData} />
              </Col>
            </Row>
          </Panel>
        </PanelGroup>
      )}
    </Panel>
  );
};

export default StudentProgressReport;
