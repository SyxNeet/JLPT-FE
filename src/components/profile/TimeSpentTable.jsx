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
  let dataTable = data.map((i, idx)=> ({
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


      <Column width={150}>
        <HeaderCell>Từ vựng - Kanji</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.vocabTime)}
        </Cell>
      </Column>

      <Column width={150}>
        <HeaderCell>Ngữ pháp - Đọc hiểu</HeaderCell>
        <Cell>
          {rowData => formatTime(rowData.grammarTime)}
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