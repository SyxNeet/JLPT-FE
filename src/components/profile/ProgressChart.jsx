import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ProgressChart = ({ data, selectedLevel }) => {
  // Determine if we're showing N1,N2 (advanced) or N3,N4,N5 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ComposedChart
        data={data}
        margin={{
          top: 20, right: 30, left: 20, bottom: 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="courseTitle" />
        <YAxis label={{ value: 'Điểm', position: 'top' }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="totalScore" name="Tổng" fill="#4185F4" barSize={60} />
        
        {/* Render lines based on level */}
        {isAdvancedLevel ? (
          // For N1,N2: Combined line for vocabulary and grammar
          <Line 
            type="monotone" 
            dataKey="vocabGrammarScore" 
            name="Từ vựng - Kanji Ngữ pháp - Đọc hiểu" 
            stroke="#ff7f00" 
            strokeWidth={2} 
          />
        ) : (
          // For N3,N4,N5: Separate lines
          <>
            <Line 
              type="monotone" 
              dataKey="vocabScore" 
              name="Từ vựng - Kanji" 
              stroke="#ff0000" 
              strokeWidth={2} 
            />
            <Line 
              type="monotone" 
              dataKey="grammarScore" 
              name="Ngữ pháp - Đọc hiểu" 
              stroke="orange" 
              strokeWidth={2} 
            />
          </>
        )}
        
        <Line 
          type="monotone" 
          dataKey="listeningScore" 
          name="Nghe hiểu" 
          stroke="green" 
          strokeWidth={2} 
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default ProgressChart;