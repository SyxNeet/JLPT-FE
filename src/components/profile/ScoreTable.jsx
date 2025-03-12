import { Table, Column, HeaderCell, Cell } from 'rsuite-table';

const ScoreTable = ({ data = [], selectedLevel }) => {
  // Determine if we're showing N1,N2 (advanced) or N3,N4,N5 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  // Ensure data is mapped correctly and does not include extra properties
  const dataTable = data.map((i, idx) => ({
    id: idx+1,
    courseTitle: i.courseTitle || '',
    // For N1,N2, use vocab_grammar_score if available
    vocabGrammarScore: i.vocabGrammarScore || 0,
    vocabScore: i.vocabScore || 0,
    grammarScore: i.grammarScore || 0,
    listeningScore: i.listeningScore || 0,
    totalScore: i.totalScore || 0,
    createdAt: new Date(i.createdAt).toLocaleDateString('vi-VN') || '',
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
      <Column width={50} align="center">
        <HeaderCell>STT</HeaderCell>
        <Cell dataKey="id" />
      </Column>
      
      <Column flexGrow={1} align="center">
        <HeaderCell>Kỳ thi</HeaderCell>
        <Cell dataKey="courseTitle" />
      </Column>
      
      <Column width={200} align="center">
        <HeaderCell>Thời gian</HeaderCell>
        <Cell dataKey="createdAt" />
      </Column>

      {/* Render columns based on level */}
      {isAdvancedLevel ? (
        // For N1,N2: Combined column for vocabulary and grammar
        <Column width={100} align="center">
          <HeaderCell>Từ vựng - Kanji Ngữ pháp - Đọc hiểu</HeaderCell>
          <Cell dataKey="vocabGrammarScore" />
        </Column>
      ) : (
        // For N3,N4,N5: Separate columns
        <>
          <Column width={100} align="center">
            <HeaderCell>Từ vựng - Kanji</HeaderCell>
            <Cell dataKey="vocabScore" />
          </Column>
          <Column width={100} align="center">
            <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
            <Cell dataKey="grammarScore" />
          </Column>
        </>
      )}

      <Column width={100} align="center">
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
