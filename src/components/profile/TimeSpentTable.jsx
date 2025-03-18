import React, { useState, useEffect } from 'react';
import { Table, IconButton } from 'rsuite';
import { MdDelete } from 'react-icons/md';
import { courseService } from '@/services';
const { Column, HeaderCell, Cell } = Table;
import useMessage from '@/hooks/useMessage';

// Format time function to display in hh:mm:ss format
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
};

const TimeSpentTable = ({ data, selectedLevel, onDataUpdated }) => {
  const { showToast } = useMessage();
  // Initialize local state with props data
  const [localData, setLocalData] = useState(data);
  
  // Update local data when props change
  useEffect(() => {
    setLocalData(data);
  }, [data]);
  
  // Determine if we're showing N1 (advanced) or N3 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  // Create table data from local state, not from props directly
  const dataTable = localData.map((i, idx) => ({
    stt: idx + 1,
    ...i,
  }));
  
  // Handle deletion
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
  
  return (
    <Table
      autoHeight
      data={dataTable} // Use dataTable derived from localData
      bordered
      cellBordered
      hover
      autoRowHeight={false}
      showHeader={true}
      style={{ marginTop: '10px' }}
    >
      <Column width={50}>
        <HeaderCell>STT</HeaderCell>
        <Cell>
          {rowData => rowData.stt}
        </Cell>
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
      
      {/* Add delete column */}
      <Column width={80} align="center">
        <HeaderCell>Xóa</HeaderCell>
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

export default TimeSpentTable;