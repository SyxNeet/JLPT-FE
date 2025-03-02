
import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ProgressChart = ({ data }) => {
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
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="totalScore" name="Tổng điểm" fill="#8884d8" barSize={20} />
        <Line 
          type="monotone" 
          dataKey="vocabKanjiScore" 
          name="Từ vựng - Kanji" 
          stroke="#ff0000" 
          strokeWidth={2} 
        />
        <Line 
          type="monotone" 
          dataKey="grammarReadingScore" 
          name="Ngữ pháp - Đọc hiểu" 
          stroke="#0000ff" 
          strokeWidth={2} 
        />
        <Line 
          type="monotone" 
          dataKey="listeningScore" 
          name="Nghe hiểu" 
          stroke="#ffcc00" 
          strokeWidth={2} 
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default ProgressChart;