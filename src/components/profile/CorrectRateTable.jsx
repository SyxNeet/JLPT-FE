import React, { useState, useEffect } from 'react';
import { Table, IconButton } from 'rsuite';
import { MdDelete } from 'react-icons/md';
import { courseService } from '@/services';
import useMessage from '@/hooks/useMessage';

const { Column, HeaderCell, Cell } = Table;

const CorrectRateTable = ({ data, selectedLevel, onDataUpdated }) => {
  const { showToast } = useMessage();
  // Add local state to manage the table data
  const [localData, setLocalData] = useState([]);
  
  // Update local data when props change
  useEffect(() => {
    setLocalData(data);
  }, [data]);
  
  // Determine if we're showing N1 (advanced) or N3 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  // Handle exam history deletion
  const handleDelete = async (recordId) => {
    if (!recordId) return;
    
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch sử thi này?')) {
      try {
        const response = await courseService.deleteExamHistory(recordId);
        
        if (response.success) {
          showToast('Xóa lịch sử thi thành công!');
          
          // Immediately remove the deleted item from the local data
          setLocalData(prevData => prevData.filter(item => item.id !== recordId));
          
          // Notify parent component to refresh data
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
  
  const dataTable = localData.map((i, idx) => ({
    id: i.id,
    index: idx+1,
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

export default CorrectRateTable;