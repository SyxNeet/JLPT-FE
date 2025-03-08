import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// Format time function to display in hh:mm:ss format
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
};

const TimeSpentChart = ({ data, selectedLevel }) => {
  // Determine if we're showing N1 (advanced) or N3 (basic)
  const isAdvancedLevel = selectedLevel === 'N1';
  
  return (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart
        data={data}
        margin={{
          top: 20, right: 30, left: 20, bottom: 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="courseTitle" />
        <YAxis 
          tickFormatter={(tick) => formatTime(tick)}
          label={{ value: 'phút', position: 'top' }} 
        />
        <Tooltip formatter={(value) => formatTime(value)} />
        <Legend />
        
        {/* Render areas based on level */}
        {isAdvancedLevel ? (
          // For N1,N2: Combined area for vocabulary and grammar
          <Area 
            type="monotone" 
            dataKey="vocabGrammarTime" 
            name="Từ vựng - Kanji Ngữ pháp - Đọc hiểu" 
            stroke="#8884d8" 
            fill="#8884d8"
            stackId="1"
            fillOpacity={0.6}
          />
        ) : (
          // For N3,N4,N5: Separate areas
          <>
            <Area 
              type="monotone" 
              dataKey="vocabTime" 
              name="Từ vựng - Kanji" 
              stroke="#0000ff" 
              fill="#0000ff"
              stackId="1"
              fillOpacity={0.6}
            />
            <Area 
              type="monotone" 
              dataKey="grammarTime" 
              name="Ngữ pháp - Đọc hiểu" 
              stroke="#ff0000" 
              fill="#ff0000"
              stackId="1"
              fillOpacity={0.6}
            />
          </>
        )}
        
        <Area 
          type="monotone" 
          dataKey="listeningTime" 
          name="Nghe hiểu" 
          stroke="#ffcc00" 
          fill="#ffcc00"
          stackId="1"
          fillOpacity={0.6}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default TimeSpentChart;