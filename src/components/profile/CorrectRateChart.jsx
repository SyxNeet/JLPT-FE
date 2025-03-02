
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const CorrectRateChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart
        data={data}
        margin={{
          top: 20, right: 30, left: 20, bottom: 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="courseTitle" />
        <YAxis domain={[0, 1]} tickFormatter={(tick) => `${(tick * 100)}%`} />
        <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
        <Legend />
        <Bar 
          dataKey="vocabKanjiRate" 
          name="Từ vựng - Kanji" 
          fill="#0000ff" 
          barSize={20}
        />
        <Bar 
          dataKey="grammarReadingRate" 
          name="Ngữ pháp - Đọc hiểu" 
          fill="#ff0000" 
          barSize={20}
        />
        <Bar 
          dataKey="listeningRate" 
          name="Nghe hiểu" 
          fill="#ffcc00" 
          barSize={20}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CorrectRateChart;