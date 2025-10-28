import './styles.css'
import {useState} from 'react';

function App(){
  const [currentValue,setCurrentValue]=useState("");


  function handleNumbers(e){
  const value=e.target.innerText;
  if(!value)return;
  if (value==="AC"){
    setCurrentValue("");
    return;
  }
  if (value==="DEL"){
    setCurrentValue(currentValue.slice(0,-1));
    return;
  }
  if(value==="="){
    try{
      const result = eval(currentValue);
      setCurrentValue(result.toString());
      return;
    } catch(error) {
      console.error(error);
      setCurrentValue("Error");
      return;
    }
  }

  else{
    setCurrentValue(currentValue + value);
  }
  }

  


  

  return (
    <>
      <div className="grandparent">
        <div className="parent">
          <div className="main-row">{currentValue}</div>
          <div className='button-grid' >
            <button onClick={handleNumbers} className='btn-ac'>AC</button>
            <button onClick={handleNumbers}>DEL</button>
            <button onClick={handleNumbers}>/</button>
            <button onClick={handleNumbers} >1</button>
            <button onClick={handleNumbers}>2</button>
            <button onClick={handleNumbers}>3</button>
            <button onClick={handleNumbers}>*</button>
            <button onClick={handleNumbers}>4</button>
            <button onClick={handleNumbers}>5</button>
            <button onClick={handleNumbers}>6</button>
            <button onClick={handleNumbers}>+</button>
            <button onClick={handleNumbers}>7</button>
            <button onClick={handleNumbers}>8</button>
            <button onClick={handleNumbers}>9</button>
            <button onClick={handleNumbers}>-</button>
            <button onClick={handleNumbers}>.</button>
            <button onClick={handleNumbers}>0</button>
            <button onClick={handleNumbers} className='btn-equal'>=</button>

          </div>
        </div>

      </div>
    </>
  )

}

export default App
