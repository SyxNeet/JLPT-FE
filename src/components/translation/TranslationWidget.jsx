import React, { useRef, useEffect, useState } from 'react';
import { Input, Loader, IconButton, Button } from 'rsuite';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MdBrush, 
    MdHistory, 
    MdArrowForward, 
    MdVolumeUp,
    MdTranslate,
    MdClose
  } from 'react-icons/md';
import toast from 'react-hot-toast';
import translationService from '@/services/translationService';

// If SpeakerIcon isn't available in @rsuite/icons, we'll create a custom one
const SoundIcon = () => (
  <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11.536 14.01A8.47 8.47 0 0 0 14.026 8a8.47 8.47 0 0 0-2.49-6.01l-.708.707A7.48 7.48 0 0 1 13.025 8c0 2.071-.84 3.946-2.197 5.303l.708.707z"/>
    <path d="M10.121 12.596A6.48 6.48 0 0 0 12.025 8a6.48 6.48 0 0 0-1.904-4.596l-.707.707A5.48 5.48 0 0 1 11.025 8a5.48 5.48 0 0 1-1.61 3.89l.706.706z"/>
    <path d="M8.707 11.182A4.5 4.5 0 0 0 10.025 8a4.5 4.5 0 0 0-1.318-3.182l-.707.707A3.5 3.5 0 0 1 9.025 8a3.5 3.5 0 0 1-1.025 2.475l.707.707z"/>
    <path fillRule="evenodd" d="M6.717 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.812.39L3.825 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.325l2.363-1.89a.5.5 0 0 1 .529-.06z"/>
  </svg>
);

// Translation history type
// { japanese: string, vietnamese: string, timestamp: Date }

const TranslationWidget = ({ isMobile = false }) => {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [translation, setTranslation] = useState("");
  const [romanji, setRomanji] = useState("");
  const [examples, setExamples] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    // Load history from localStorage
    const savedHistory = localStorage.getItem("translationHistory");
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        const historyWithDates = parsedHistory.map(item => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }));
        setHistory(historyWithDates);
      } catch (e) {
        console.error("Error loading history from localStorage:", e);
      }
    }
  }, []);

  // Save history to localStorage when it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem("translationHistory", JSON.stringify(history));
    }
  }, [history]);

  const toggleOpen = () => {
    setOpen(!open);
    if (!open) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 300); // After animation
    }
  };

  const parseTranslation = (data) => {
    // Add console log to debug the data structure
    console.log("Translation data received:", data);
    
    if (!data) {
      console.log("No valid translation data found");
      return "";
    }
    
    // First check for top-level Google translation
    if (data[0] && data[0].googleTranslation) {
      return data[0].googleTranslation; // Direct Google translation result
    }
    
    // Find the most relevant result (usually the first match or one with highest weight)
    const bestMatch = data.reduce((best, current) => {
      return (!best || current.weight > best.weight) ? current : best;
    }, null);
    
    console.log("Best match found:", bestMatch);
    
    // Fall back to the regular dictionary translation
    if (bestMatch?.means && bestMatch.means.length > 0) {
      return bestMatch.means[0].mean || "";
    }
    
    return "";
  };

  const getExampleSentences = async (data, searchText) => {
    console.log("Example sentences data:", data);
    
    if (!data || !searchText) return [];
    
    // Normalize search text for comparison
    const normalizedSearchText = searchText.trim().toLowerCase();
    
    // First collect all potential example sentences that contain search text
    const relevantJapaneseSentences = [];
    
    // Collect examples from all results
    for (const item of data) {
      if (item.means && item.means.length > 0) {
        for (const meaning of item.means) {
          if (meaning.examples && meaning.examples.length > 0) {
            for (const example of meaning.examples) {
              if (example.content && 
                  example.content.toLowerCase().includes(normalizedSearchText)) {
                relevantJapaneseSentences.push(example.content);
              }
            }
          }
        }
      }
    }
    
    // Limit to maximum 3 relevant examples that will be displayed
    const limitedJapaneseSentences = relevantJapaneseSentences.slice(0, 3);
    
    // If no relevant examples were found, return empty array
    if (limitedJapaneseSentences.length === 0) {
      return [];
    }
    
    // Translate these relevant examples with Google Translate
    const translatedExamples = [];
    for (const japaneseSentence of limitedJapaneseSentences) {
      try {
        // Always use Google Translate for Vietnamese translation
        const vietnameseSentence = await translationService.googleTranslate(japaneseSentence);
        console.log(`Translated "${japaneseSentence}" to "${vietnameseSentence}"`);
        
        translatedExamples.push({
          japanese: japaneseSentence,
          vietnamese: vietnameseSentence || "" // Fallback to empty string if translation fails
        });
      } catch (err) {
        console.error("Error translating example:", err);
        // Skip this example if translation fails
        continue;
      }
    }
    
    console.log("Final translated relevant examples:", translatedExamples);
    return translatedExamples;
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      toast.warning("Please enter some text to translate");
      return;
    }

    try {
      setIsLoading(true);
      
      const result = await translationService.translateText(inputText);
      if (!result) {
        toast.error("Failed to translate. Please try again.");
        return;
      }
      
      const translatedText = parseTranslation(result);
      setTranslation(translatedText);
      
      // Get example sentences that contain the search text
      const exampleSentences = await getExampleSentences(result, inputText);
      setExamples(exampleSentences);
      
      // For now, we'll leave romanji empty
      setRomanji("");
      
      // Add to history
      if (translatedText) {
        const newTranslation = {
          japanese: inputText,
          vietnamese: translatedText,
          timestamp: new Date()
        };
        
        setHistory(prev => [newTranslation, ...prev.slice(0, 9)]); // Keep last 10 items
      }
      
    } catch (error) {
      console.error("Translation error:", error);
      toast.error("Failed to translate. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFromHistory = (item) => {
    setInputText(item.japanese);
    setTranslation(item.vietnamese);
    translationService.translateText(item.japanese).then(result => {
      // Pass the selected text to ensure examples are relevant
      getExampleSentences(result, item.japanese).then(examples => {
        setExamples(examples);
      });
    });
    setShowHistory(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTranslate();
    }
  };

  // Play audio using browser's speech synthesis
  const playAudio = (text, lang) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ja' ? 'ja-JP' : 'vi-VN';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target) && open) {
        setOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  // Translation history component - updated for full height
  const TranslationHistory = ({ history, onSelect }) => {
    if (history.length === 0) {
      return <div className="text-center p-3">No translation history</div>;
    }
    
    return (
      <div className="history-container" style={{ 
        height: '100%', // Full height
        overflowY: 'auto',
        padding: '5px'
      }}>
        {history.map((item, index) => (
          <div 
            key={index} 
            style={{
              padding: '8px',
              cursor: 'pointer',
              borderBottom: '1px solid #eee',
              transition: 'background-color 0.2s'
            }}
            onClick={() => onSelect(item)}
          >
            <div style={{ fontWeight: 'bold' }}>{item.japanese}</div>
            <div style={{ fontSize: '14px', color: '#666' }}>{item.vietnamese}</div>
            <div style={{ fontSize: '12px', color: '#999', textAlign: 'right' }}>
              {new Date(item.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Example sentences component - simplified to only show Japanese and Vietnamese
  const ExampleSentences = ({ examples }) => {
    if (!examples || examples.length === 0) return null;
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h5 style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Example Sentences</h5>
        <div>
          {examples.map((example, index) => (
            <div key={index} style={{ padding: '8px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '4px', marginBottom: '8px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{example.japanese}</div>
              <div style={{ 
                fontSize: '14px',
                color: '#006400',
                fontWeight: '500',
                borderTop: '1px solid rgba(0,100,0,0.2)',
                paddingTop: '4px'
              }}>
                {example.vietnamese}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Sidebar panel animation variants
  const sidebarVariants = {
    open: { x: 0, opacity: 1, transition: { duration: 0.3 } },
    closed: { x: "-100%", opacity: 0.5, transition: { duration: 0.3 } }
  };

  // Instead of having the button move with the panel, it stays in place
  // as part of a vertical widget stack
  return (
    <div className="translation-widget-container">
      {/* Static button as part of vertical widget stack - removed marginBottom */}
      {isMobile ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' , border: "5px solid #fff", borderRadius: "12px" }} onClick={toggleOpen}>
          {/* <BiEdit size={24} color="#fff" onClick={handleTogglePanel} /> */}
          <span className='item-nav-bottom d-flex align-items-center gap-1' style={{padding: "5px"}}>文 <span style={{fontSize: "22px"}}>あ</span> <span style={{fontSize: "24px"}}>A</span></span>
        </div>
      ) : (
        <Button 
          appearance="primary"
          color="red"
          style={{
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative', // Use relative position instead of fixed
            zIndex: 999
          }}
          onClick={toggleOpen}
        >
          {open ? <MdClose size={24} /> : <MdTranslate size={24} />}
        </Button>
      )}
      
      {/* Translation sidebar panel */}
      <AnimatePresence>
        {open && (
          <motion.div 
            ref={containerRef}
            initial="closed"
            animate="open"
            exit="closed"
            variants={sidebarVariants}
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              width: '300px',
              height: '100vh',
              backgroundColor: '#ccefdc', // Updated background color
              boxShadow: '0 0 15px rgba(0,0,0,0.2)',
              zIndex: 1000, // Increased z-index to prevent being covered
              paddingTop: '60px', // Space for top menu
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            <div 
              className="translator-container" 
              style={{ 
                padding: '15px', 
                display: 'flex', 
                flexDirection: 'column',
                height: '100%',
                overflow: 'auto',
                backgroundColor: '#ccefdc' // Also set background color here
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <h5>Japanese → Vietnamese</h5>
                </div>
                <IconButton
                  icon={<MdHistory />}
                  appearance="subtle"
                  circle
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                />
              </div>

              <div style={{ position: 'relative', marginBottom: '15px' }}>
                <Input
                  ref={inputRef}
                  style={{ 
                    width: '100%', 
                    padding: '10px',
                    backgroundColor: '#ccefdc', // Match container background
                    border: '1px solid #4CAF50', // Green border
                    borderRadius: '4px'
                  }}
                  placeholder="日本語を入力"
                  value={inputText}
                  onChange={setInputText}
                  onKeyPress={handleKeyPress}
                />
                
                <IconButton 
                  icon={isLoading ? <Loader /> : <MdArrowForward />}
                  appearance="primary"
                  circle
                  size="sm"
                  style={{
                    position: 'absolute',
                    right: '5px',
                    top: '50%',
                    transform: 'translateY(-50%)'
                  }}
                  onClick={handleTranslate}
                  disabled={isLoading}
                />
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {showHistory ? (
                  <TranslationHistory 
                    history={history} 
                    onSelect={handleSelectFromHistory} 
                  />
                ) : translation && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                        {inputText}
                      </div>
                      <IconButton
                        icon={<MdVolumeUp />}
                        appearance="subtle"
                        circle
                        size="xs"
                        style={{ marginLeft: '5px' }}
                        onClick={() => playAudio(inputText, 'ja')}
                      />
                    </div>
                    
                    {romanji && (
                      <div style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>
                        {romanji}
                      </div>
                    )}
                    
                    <div style={{ 
                      marginTop: '15px',
                      padding: '10px',
                      backgroundColor: 'rgba(255,255,255,0.7)',
                      borderRadius: '4px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                          {translation}
                        </div>
                        <IconButton
                          icon={<MdVolumeUp />}
                          appearance="subtle"
                          circle
                          size="xs"
                          style={{ marginLeft: '5px' }}
                          onClick={() => playAudio(translation, 'vi')}
                        />
                      </div>
                    </div>
                    
                    <ExampleSentences examples={examples} />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TranslationWidget;
