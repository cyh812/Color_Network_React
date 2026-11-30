import React from 'react';
import './toolbar.css'

function Toolbar({ setSelectedOption }) {

    let selectedOption = '';

    const handleOptionChange = (event) => {
        selectedOption = event.target.value;
    };

    const handleButtonClick = (event) => {
        setSelectedOption(selectedOption); // 通过 props 调用父组件的 setSelectedOption 更新函数
    };

    return (
        <div className="toolbar">
            <input type="text" placeholder="Search" className="search-input" disabled />
            <div className="restriction">
                <div className="custom-select">
                    <select >
                        <option>题材 Theme　　▼</option>
                        <option>山水</option>
                        <option>人物</option>
                        <option>花鸟</option>
                    </select>
                    <select>
                        <option>设色 Rendering method　▼</option>
                        <option>大青绿</option>
                        <option>小青绿</option>
                        <option>浅设色</option>
                        <option>重设色</option>
                        <option>水墨</option>
                        <option>水墨浅绛</option>
                        <option>线描</option>
                    </select>
                    <select>
                        <option>材质 Material　　▼</option>
                        <option>纸本</option>
                        <option>绢本</option>
                    </select>
                    <select value={selectedOption}>
                        <option>形制 Shape　　▼</option>
                        <option>立轴</option>
                        <option>团扇</option>
                        <option>册页</option>
                        <option>手卷</option>
                    </select>
                    <select onChange={handleOptionChange}>
                        <option>ΔE　　▼</option>
                        <option>1</option>
                        <option>3</option>
                        <option>5</option>
                        <option>7</option>
                        <option>9</option>
                    </select>
                </div>
                <button onClick={handleButtonClick} disabled>Search</button>
            </div>
        </div>
    );
}


export default Toolbar;
