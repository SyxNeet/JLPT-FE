import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

const CorrectRateTable = ({ data }) => {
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
        <HeaderCell>Từ vựng - Kanji (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.vocabKanjiRate * 100).toFixed(1)}%`}
        </Cell>
      </Column>

      <Column width={150}>
        <HeaderCell>Ngữ pháp - Đọc hiểu (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.grammarReadingRate * 100).toFixed(1)}%`}
        </Cell>
      </Column>

      <Column width={120}>
        <HeaderCell>Nghe hiểu (%)</HeaderCell>
        <Cell>
          {rowData => `${(rowData.listeningRate * 100).toFixed(1)}%`}
        </Cell>
      </Column>
    </Table>
  );
};

export default CorrectRateTable;