import React, { useEffect, useState } from 'react';
import { Table, Panel, Row, Col, Loader, Message } from 'rsuite';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, ComposedChart
} from 'recharts';
import { courseService } from '@/services';

const { Column, HeaderCell, Cell } = Table;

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
    <Panel header="Báo cáo tiến độ học tập" bordered>
      {reportData.length === 0 ? (
        <Message type="info">Chưa có dữ liệu báo cáo học tập.</Message>
      ) : (
        <>
          <Row>
            <Col xs={24}>
              <h4>Chi tiết điểm số</h4>
              <Table
                autoHeight
                data={reportData}
                bordered
                cellBordered
                hover
                style={{ marginTop: '10px' }}
              >
                <Column width={100} align="center" fixed>
                  <HeaderCell>Kỳ thi</HeaderCell>
                  <Cell dataKey="courseTitle" />
                </Column>

                <Column width={150}>
                  <HeaderCell>Từ vựng - Kanji</HeaderCell>
                  <Cell dataKey="vocabKanjiScore" />
                </Column>

                <Column width={150}>
                  <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
                  <Cell dataKey="grammarReadingScore" />
                </Column>

                <Column width={120}>
                  <HeaderCell>Nghe hiểu</HeaderCell>
                  <Cell dataKey="listeningScore" />
                </Column>

                <Column width={100}>
                  <HeaderCell>Tổng cộng</HeaderCell>
                  <Cell dataKey="totalScore" />
                </Column>
              </Table>
            </Col>
          </Row>
          
          <Row style={{ marginTop: '30px' }}>
            <Col xs={24}>
              <h4>Biểu đồ tiến độ</h4>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart
                  data={reportData}
                  margin={{
                    top: 20, right: 30, left: 20, bottom: 20,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="courseTitle" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalScore" name="Tổng điểm" fill="#8884d8" barSize={20} />
                  <Line 
                    type="monotone" 
                    dataKey="vocabKanjiScore" 
                    name="Từ vựng - Kanji" 
                    stroke="#ff0000" 
                    strokeWidth={2} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="grammarReadingScore" 
                    name="Ngữ pháp - Đọc hiểu" 
                    stroke="#0000ff" 
                    strokeWidth={2} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="listeningScore" 
                    name="Nghe hiểu" 
                    stroke="#ffcc00" 
                    strokeWidth={2} 
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Col>
          </Row>
        </>
      )}
    </Panel>
  );
};

export default StudentProgressReport;
