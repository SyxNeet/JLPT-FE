import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

const CorrectRateTable = ({ data }) => {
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
      <Column width={150}>
        <HeaderCell>Từ vựng - Kanji (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.vocabRate).toFixed(0)}%`}
        </Cell>
      </Column>

      <Column width={150}>
        <HeaderCell>Ngữ pháp - Đọc hiểu (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.grammarRate ).toFixed(0)}%`}
        </Cell>
      </Column>

      <Column width={120}>
        <HeaderCell>Nghe hiểu (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.listeningRate ).toFixed(0)}%`}
        </Cell>
      </Column>
    </Table>
  );
};

export default CorrectRateTable;