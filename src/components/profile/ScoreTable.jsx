import React, { useState, useEffect } from 'react';
import { Table, IconButton, Message } from 'rsuite';
import { MdDelete } from 'react-icons/md';
import { courseService } from '@/services';
import useMessage from '@/hooks/useMessage';

const { Column, HeaderCell, Cell } = Table;

const ScoreTable = ({ data = [], selectedLevel, onDataUpdated }) => {
  const { showToast } = useMessage();
  // Initialize local state with props data
  const [localData, setLocalData] = useState(data);
  
  // Update local data when props change
  useEffect(() => {
    setLocalData(data);
  }, [data]);
  
  // Determine if we're showing N1,N2 (advanced) or N3,N4,N5 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  // Handle exam history deletion
  const handleDelete = async (recordId) => {
    if (!recordId) return;
    
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch sử thi này?')) {
      try {
        const response = await courseService.deleteExamHistory(recordId);
        
        if (response.success) {
          showToast('Xóa lịch sử thi thành công!');
          
          // Immediately update local state to remove the deleted row
          setLocalData(prevData => prevData.filter(item => item.id !== recordId));
          
          // Notify parent component to refresh data if needed
          if (typeof onDataUpdated === 'function') {
            onDataUpdated();
          }
        } else {
          showToast(response.message || 'Không thể xóa lịch sử thi này.', { type: 'error' });
        }
      } catch (error) {
        console.error("Error deleting exam history:", error);
        showToast('Đã xảy ra lỗi khi xóa lịch sử thi.', { type: 'error' });
      }
    }
  };
  
  // Create table data from local state, not from props directly
  const dataTable = localData.map((i, idx) => ({
    id: i.id,  // Make sure we have the record ID for deletion
    index: idx+1,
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
      data={dataTable} // Use dataTable derived from localData
      hover
      bordered
      cellBordered
      wordWrap
      style={{ marginTop: '10px' }}
    >
      <Column width={50} align="center">
        <HeaderCell>STT</HeaderCell>
        <Cell dataKey="index" />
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

      {/* New column for delete button */}
      <Column width={80} align="center">
        <HeaderCell>Thao tác</HeaderCell>
        <Cell>
          {rowData => (
            <IconButton
              appearance="subtle"
              color="red"
              icon={<MdDelete />}
              size="sm"
              title="Xóa lịch sử thi"
              onClick={() => handleDelete(rowData.id)}
            />
          )}
        </Cell>
      </Column>
    </Table>
  );
};

export default ScoreTable;
