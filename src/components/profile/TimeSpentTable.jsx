import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

// Format time function to display in hh:mm:ss format
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
};

const TimeSpentTable = ({ data }) => {
  return (
    <Table
      autoHeight
      data={data}
      bordered
      cellBordered
      hover
      autoRowHeight={false}
      showHeader={true}
      style={{ marginTop: '10px' }}
    >
      <Column width={120} align="center">
        <HeaderCell>Kỳ thi</HeaderCell>
        <Cell dataKey="courseTitle" />
      </Column>

      <Column width={150}>
        <HeaderCell>Từ vựng - Kanji</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.vocabKanjiTime)}
        </Cell>
      </Column>

      <Column width={150}>
        <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.grammarReadingTime)}
        </Cell>
      </Column>

      <Column width={120}>
        <HeaderCell>Nghe hiểu</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.listeningTime)}
        </Cell>
      </Column>
    </Table>
  );
};

export default TimeSpentTable;