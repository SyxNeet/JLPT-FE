import { Table, Column, HeaderCell, Cell } from 'rsuite-table';

const ScoreTable = ({ data = [] }) => {
  console.log('data:', data);

  // Ensure data is mapped correctly and does not include extra properties
  const dataTable = data.map((i, idx)=> ({
    id: idx+1,
    courseTitle: i.courseTitle || '',
    vocabScore: i.vocabScore || 0,
    grammarScore: i.grammarScore || 0,
    listeningScore: i.listeningScore || 0,
    totalScore: i.totalScore || 0,
    createdAt: i.createdAt || '',
  }));

  return (
    <Table
      autoHeight
      data={dataTable}
      hover
      bordered
      cellBordered
      wordWrap
      style={{ marginTop: '10px' }}
    >

      <Column width={150} align="center">
        <HeaderCell>STT</HeaderCell>
        <Cell dataKey="id" />
      </Column>
      <Column flexGrow={1} align="center">
      
        <HeaderCell>Kỳ thi</HeaderCell>
        <Cell dataKey="courseTitle" />
      </Column>
      <Column width={300} align="center">
        <HeaderCell>Thời gian</HeaderCell>
        <Cell dataKey="createdAt" />
      </Column>
      <Column width={150} align="center">
        <HeaderCell>Từ vựng - Kanji</HeaderCell>
        <Cell dataKey="vocabScore" />
      </Column>

      <Column width={150} align="center">
        <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
        <Cell dataKey="grammarScore" />
      </Column>

      <Column width={120} align="center">
        <HeaderCell>Nghe hiểu</HeaderCell>
        <Cell dataKey="listeningScore" />
      </Column>

      <Column width={100} align="center">
        <HeaderCell>Tổng cộng</HeaderCell>
        <Cell dataKey="totalScore" />
      </Column>
    </Table>
  );
};

export default ScoreTable;
