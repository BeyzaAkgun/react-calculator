import './styles.css'
import { useState, useEffect } from 'react';
import { Mic } from 'lucide-react';

function App() {
  const [currentValue, setCurrentValue] = useState("");
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(true);
  
  // Speech Recognition Setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const SpeechRecognitionEvent = window.SpeechRecognitionEvent || window.webkitSpeechRecognitionEvent;
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  // Keyboard Event Handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      const allowedKeys = "0123456789/+-.*";
      
      if (allowedKeys.includes(e.key)) {
        handleInput(e.key);
      } else if (e.key === "Enter") {
        handleInput("=");
      } else if (e.key === "Backspace") {
        handleInput("DEL");
      } else if (e.key.toLowerCase() === "c") {
        handleInput("AC");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentValue]);

  // Number and Operator Handler
  function handleNumbers(e) {
    if (e.target.tagName !== "BUTTON") return;
    const value = e.target.innerText;
    if (!value) return;

    // Reset if screen shows "Error"
    if (currentValue === "Error") {
      if (value !== "=" && value !== "DEL") {
        setCurrentValue(value);
        return;
      } else if (value === "DEL") {
        setCurrentValue("");
        return;
      }
    }

    if (value === "AC") {
      setCurrentValue("");
      return;
    }

    if (value === "DEL") {
      setCurrentValue(prev => prev.slice(0, -1));
      return;
    }

    if (value === "=") {
      try {
        const result = eval(currentValue);
        if (result === undefined || Number.isNaN(result)) {
          setCurrentValue("Error");
        } else {
          setCurrentValue(result.toString());
          setHistory(history => [...history, `${currentValue} = ${result}`]);
        }
      } catch {
        setCurrentValue("Error");
      }
      return;
    }

    // Normal number/operator input
    setCurrentValue(prev => prev + value);
  }

  // History Functions
  function clearHistory() {
    setHistory([]);
  }

  function displayHistory(index) {
    const entry = history[index];
    const calculation = entry.split('=')[0].trim();
    setCurrentValue(calculation);
  }

  // Input Handler
  function handleInput(value) {
    if (!value) return;

    if (currentValue === "Error") {
      if (value !== "=" && value !== "Del") {
        setCurrentValue(value);
        return;
      } else if (value === "DEL") {
        setCurrentValue("");
        return;
      }
    }

    if (value === "AC") {
      setCurrentValue("");
      return;
    }

    if (value === "DEL") {
      setCurrentValue(prev => prev.slice(0, -1));
      return;
    }

    if (value === "=") {
      try {
        const result = eval(currentValue);
        if (result === undefined || Number.isNaN(result)) {
          setCurrentValue("Error");
        } else {
          setCurrentValue(result.toString());
          setHistory(history => [...history, `${currentValue} = ${result}`]);
        }
      } catch {
        setCurrentValue("Error");
      }
      return;
    }

    setCurrentValue(prev => prev + value);
  }

  // Voice Recognition Functions
  const wordsToNumbers = {
    'zero': '0',
    'one': '1',
    'two': '2',
    'three': '3',
    'four': '4',
    'five': '5',
    'six': '6',
    'seven': '7',
    'eight': '8',
    'nine': '9',
    'ten': '10'
  };

  const wordsToOperators = {
    'plus': '+',
    'minus': '-',
    'times': '*',
    'multiplied by': '*',
    'divided by': '/'
  };

  function convertSpeechToMath(speech) {
    let result = handleSpeech(speech);
    if (typeof result !== "string") result = "";
    
    let leftoverCheck = (typeof speech === 'string') ? speech.toLowerCase() : '';
    
    // Remove known number/operator words
    Object.keys(wordsToNumbers).forEach(word => {
      const re = new RegExp(`\\b${word}\\b`, 'g');
      leftoverCheck = leftoverCheck.replace(re, '');
    });
    
    Object.keys(wordsToOperators).forEach(word => {
      const re = new RegExp(`\\b${word}\\b`, 'g');
      leftoverCheck = leftoverCheck.replace(re, '');
    });
    
    // Check for remaining alphabetic characters
    if (/[a-z]/.test(leftoverCheck)) {
      console.log('Ignored speech — contains non-math words:', speech);
      return '';
    }
    
    // Convert word numbers to digits
    Object.keys(wordsToNumbers).forEach(word => {
      const value = wordsToNumbers[word];
      if (value !== undefined) {
        const re = new RegExp(`\\b${word}\\b`, 'g');
        result = result.replace(re, value);
      }
    });
    
    // Convert word operators to symbols
    Object.keys(wordsToOperators).forEach(word => {
      const op = wordsToOperators[word];
      if (op !== undefined) {
        const re = new RegExp(`\\b${word}\\b`, 'g');
        result = result.replace(re, op);
      }
    });
    
    // Clean up non-math characters
    result = result.replace(/[^0-9+\-*/().\s]/g, '');
    result = result.replace(/\s+/g, ' ').trim();

    // Return empty if no useful content
    if (!/[0-9]/.test(result)) return '';

    return result;
  }

  function handleSpeech(speech) {
    if (!speech) return "";
    const lower = speech.toLowerCase();

    // Check for word-based numbers/operators
    const hasWordNumberOrOperator = Object.keys(wordsToOperators).some(op => lower.includes(op)) ||
      Object.keys(wordsToNumbers).some(num => lower.includes(num));

    // Check for digit/operator characters
    const hasDigitOrSymbol = /[0-9]|[+\-*/]/.test(lower);
    const hasNumberOrOperator = hasWordNumberOrOperator || hasDigitOrSymbol;

    if (!hasNumberOrOperator) {
      console.log("Not a math expression, ignoring");
      return "";
    }

    return lower;
  }

  function voice() {
    recognition.start();
    console.log("it is running");
    
    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript.toLowerCase();
      const mathExpression = convertSpeechToMath(speechResult);
      console.log('User said:', speechResult);
      setCurrentValue(mathExpression);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
    };
  }

  return (
    <>
      <div className={`grandparent ${darkMode ? "dark" : "light"}`}>
        <div className="grandparent">
          <div className="parent">
            {/* Display Section */}
            <div className="main-row">{currentValue}</div>
            
            {/* Control Buttons */}
            <button className='theme-toggle' onClick={() => setDarkMode(prev => !prev)}>
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            
            <button className="speech-button" onClick={() => voice()}>
              <Mic />
            </button>
            
            {/* Main Panel */}
            <div className='panel'>
              {/* Button Grid */}
              <div className='button-grid' onClick={handleNumbers}>
                <button className='btn-ac'>AC</button>
                <button>DEL</button>
                <button>/</button>
                <button>1</button>
                <button>2</button>
                <button>3</button>
                <button>*</button>
                <button>4</button>
                <button>5</button>
                <button>6</button>
                <button>+</button>
                <button>7</button>
                <button>8</button>
                <button>9</button>
                <button>-</button>
                <button>.</button>
                <button>0</button>
                <button className='btn-equal'>=</button>
              </div>
              
              {/* History Section */}
              <div className='history'>
                <div className='history-header'>
                  <h1>Calculation History</h1>
                </div>
                
                {history.map((entry, index) => (
                  <div 
                    key={index} 
                    className='history-entry' 
                    onClick={() => displayHistory(index)}
                  >
                    {entry}
                  </div>
                ))}
                
                <button 
                  className='clear-history-btn' 
                  onClick={() => clearHistory()}
                >
                  Clear History
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;

