import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

const CorrectRateTable = ({ data, selectedLevel }) => {
  // Determine if we're showing N1 (advanced) or N3 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  const dataTable = data.map((i, idx)=> ({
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
      <Column>
        <HeaderCell width={50}>STT</HeaderCell>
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
        // For N1: Combined column for vocabulary and grammar
        <Column width={150}>
          <HeaderCell>Từ vựng - Kanji Ngữ pháp - Đọc hiểu (%)</HeaderCell>
          <Cell>
            {rowData => `${(rowData.vocabGrammarRate || 0).toFixed(0)}%`}
          </Cell>
        </Column>
      ) : (
        // For N3: Separate columns
        <>
          <Column width={120}>
            <HeaderCell>Từ vựng - Kanji (%)</HeaderCell>
            <Cell>
              {rowData => `${(rowData.vocabRate || 0).toFixed(0)}%`}
            </Cell>
          </Column>

          <Column width={120}>
            <HeaderCell>Ngữ pháp - Đọc hiểu (%)</HeaderCell>
            <Cell>
              {rowData => `${(rowData.grammarRate || 0).toFixed(0)}%`}
            </Cell>
          </Column>
        </>
      )}

      <Column width={120}>
        <HeaderCell>Nghe hiểu (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.listeningRate || 0).toFixed(0)}%`}
        </Cell>
      </Column>
    </Table>
  );
};

export default CorrectRateTable;