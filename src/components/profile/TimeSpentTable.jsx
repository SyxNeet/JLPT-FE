import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

// Format time function to display in hh:mm:ss format
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
};

const TimeSpentTable = ({ data, selectedLevel }) => {
  // Determine if we're showing N1 (advanced) or N3 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  let dataTable = data.map((i, idx) => ({
    id: idx+1,
    ...i,
  }));
  
  return (
    <Table
      autoHeight
      data={dataTable}
      bordered
      cellBordered
      hover
      autoRowHeight={false}
      showHeader={true}
      style={{ marginTop: '10px' }}
    >
      <Column width={150}>
        <HeaderCell>STT</HeaderCell>
        <Cell>
          {rowData => rowData.id}
        </Cell>
      </Column>

      <Column flexGrow={1} align="center">
        <HeaderCell>Kỳ thi</HeaderCell>
        <Cell dataKey="courseTitle" />
      </Column>

      <Column width={300} align="center">
        <HeaderCell>Thời gian</HeaderCell>
        <Cell dataKey="createdAt" />
      </Column>

      {/* Render columns based on level */}
      {isAdvancedLevel ? (
        // For N1,N2: Combined column for vocabulary and grammar time
        <Column width={200}>
          <HeaderCell>Từ vựng - Kanji Ngữ pháp - Đọc hiểu</HeaderCell>
          <Cell>
            {rowData => formatTime(rowData.vocabGrammarTime || 0)}
          </Cell>
        </Column>
      ) : (
        // For N3,N4,N5: Separate columns
        <>
          <Column width={150}>
            <HeaderCell>Từ vựng - Kanji</HeaderCell>
            <Cell>
              {rowData => formatTime(rowData.vocabTime || 0)}
            </Cell>
          </Column>

          <Column width={150}>
            <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
            <Cell>
              {rowData => formatTime(rowData.grammarTime || 0)}
            </Cell>
          </Column>
        </>
      )}

      <Column width={120}>
        <HeaderCell>Nghe hiểu</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.listeningTime || 0)}
        </Cell>
      </Column>
    </Table>
  );
};

export default TimeSpentTable;