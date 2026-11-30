import React, { useState } from 'react';
import './RGB.css'
import icon from '../imgs/search.png'

const RGB = ({ onSearch }) => {
  const [red, setRed] = useState(69);
  const [green, setGreen] = useState(130);
  const [blue, setBlue] = useState(96);

  const handleSearch = () => {
    onSearch?.();
  };

  return (
    <div className="rgb-search-box"> {/* 应用样式类名 */}
      <input
        type="number"
        placeholder="R"
        value={red}
        onChange={(e) => setRed(e.target.value)}
        min="0"
        max="255"
      />
      <input
        type="number"
        placeholder="G"
        value={green}
        onChange={(e) => setGreen(e.target.value)}
        min="0"
        max="255"
      />
      <input
        type="number"
        placeholder="B"
        value={blue}
        onChange={(e) => setBlue(e.target.value)}
        min="0"
        max="255"
      />
      <button onClick={handleSearch}>
        <img src={icon} alt="Search" /> {/* 使用图片 */}
      </button>
    </div>
  );
};

export default RGB;
