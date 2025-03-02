import React from 'react';
import { Table } from 'rsuite';

const { Column, HeaderCell, Cell } = Table;

const ScoreTable = ({ data }) => {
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
  );
};

export default ScoreTable;
