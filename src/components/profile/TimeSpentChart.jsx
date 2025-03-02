
import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// Format time function to display in hh:mm:ss format
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
};

const TimeSpentChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart
        data={data}
        margin={{
          top: 20, right: 30, left: 20, bottom: 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="courseTitle" />
        <YAxis 
          tickFormatter={(tick) => formatTime(tick)}
          label={{ value: 'Thời gian (phút)', angle: -90, position: 'insideLeft' }} 
        />
        <Tooltip formatter={(value) => formatTime(value)} />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="vocabKanjiTime" 
          name="Từ vựng - Kanji" 
          stroke="#0000ff" 
          strokeWidth={2}
          activeDot={{ r: 8 }}
        />
        <Line 
          type="monotone" 
          dataKey="grammarReadingTime" 
          name="Ngữ pháp - Đọc hiểu" 
          stroke="#ff0000" 
          strokeWidth={2}
          activeDot={{ r: 8 }}
        />
        <Line 
          type="monotone" 
          dataKey="listeningTime" 
          name="Nghe hiểu" 
          stroke="#ffcc00" 
          strokeWidth={2}
          activeDot={{ r: 8 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TimeSpentChart;