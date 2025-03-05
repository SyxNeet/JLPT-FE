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
        layout="vertical"
        margin={{
          top: 20, right: 30, left: 0, bottom: 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          type="number" 
          domain={[0, 1]} 
          tickFormatter={(tick) => `${(tick)}%`} 
        />
        <YAxis 
          dataKey="courseTitle" 
          type="category"
          width={100}
        />
        <Tooltip formatter={(value) => `${(value).toFixed(0)}%`} />
        <Legend />
        <Bar 
          dataKey="vocabRate" 
          name="Từ vựng - Kanji" 
          fill="#0000ff" 
          barSize={20}
        />
        <Bar 
          dataKey="grammarRate" 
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