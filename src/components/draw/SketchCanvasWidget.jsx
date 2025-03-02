import React, { useState, useRef, useEffect } from 'react';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { 
  IconButton, 
  ButtonToolbar, 
  ButtonGroup, 
  Slider,
  FlexboxGrid,
  Tooltip,
  Whisper
} from 'rsuite';
import { 
  MdBrush, 
  MdUndo, 
  MdRedo, 
  MdDownload,
  MdDelete,
  MdFormatPaint,
  MdClose,
  MdPrint
} from 'react-icons/md';
import ClientOnly from '@/components/ClientOnly';

const SketchCanvasWidget = () => {
  const [active, setActive] = useState(false);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [eraserMode, setEraserMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef(null);
  
  const colorOptions = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'
  ];

  // Function to load saved drawings from localStorage
  const loadSavedDrawing = async () => {
    try {
      setIsLoading(true);
      const savedDrawing = localStorage.getItem('sketchCanvasData');
      
      if (savedDrawing && canvasRef.current) {
        console.log("Loading saved drawing");
        // Clear the canvas first to avoid any conflicts
        await canvasRef.current.clearCanvas();
        // Load the saved paths
        await canvasRef.current.loadPaths(JSON.parse(savedDrawing));
      }
    } catch (error) {
      console.error("Error loading saved drawing:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load drawing when overlay becomes active
  useEffect(() => {
    if (active && canvasRef.current) {
      loadSavedDrawing();
    }
  }, [active]);

  const toggleDrawMode = () => {
    if (!active) {
      setActive(true);
      // No need to call loadSavedDrawing() here as the useEffect will handle it
    } else {
      // Save one last time before deactivating
      saveCanvasData();
      setActive(false);
    }
  };

  const handleUndo = () => {
    if (canvasRef.current) {
      canvasRef.current.undo();
      saveCanvasData();
    }
  };
  
  const handleRedo = () => {
    if (canvasRef.current) {
      canvasRef.current.redo();
      saveCanvasData();
    }
  };
  
  const handleClear = () => {
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
      saveCanvasData();
    }
  };
  
  const handleDownload = async () => {
    if (canvasRef.current) {
      try {
        const dataUrl = await canvasRef.current.exportImage('png');
        const link = document.createElement('a');
        link.download = `sketch-${new Date().toISOString()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (e) {
        console.error('Error exporting canvas:', e);
      }
    }
  };

  const handlePrint = async () => {
    if (canvasRef.current) {
      try {
        // Save the current canvas state temporarily
        const originalDisplay = document.querySelector('.sketch-toolbar').style.display;
        document.querySelector('.sketch-toolbar').style.display = 'none';
        
        window.print();
        
        // Restore toolbar visibility
        setTimeout(() => {
          document.querySelector('.sketch-toolbar').style.display = originalDisplay;
        }, 500);
      } catch (e) {
        console.error('Error printing page:', e);
      }
    }
  };

  const toggleEraser = () => {
    setEraserMode(!eraserMode);
    if (canvasRef.current) {
      if (!eraserMode) {
        // Switch to eraser
        canvasRef.current.eraseMode(true);
      } else {
        // Switch back to pen
        canvasRef.current.eraseMode(false);
      }
    }
  };

  const handleColorChange = (color) => {
    setStrokeColor(color);
    // If we were in eraser mode, switch back to pen mode
    if (eraserMode) {
      setEraserMode(false);
      if (canvasRef.current) {
        canvasRef.current.eraseMode(false);
      }
    }
  };

  const saveCanvasData = async () => {
    if (canvasRef.current) {
      try {
        const canvasData = await canvasRef.current.exportPaths();
        localStorage.setItem('sketchCanvasData', JSON.stringify(canvasData));
      } catch (error) {
        console.error("Error saving canvas data:", error);
      }
    }
  };

  return (
    <ClientOnly>
      <div className="floating-widget">
        <Whisper placement="left" trigger="hover" speaker={<Tooltip>Toggle Drawing Mode</Tooltip>}>
          <IconButton 
            appearance="primary" 
            color={active ? "red" : "green"} 
            circle 
            icon={<MdBrush />} 
            size="lg"
            onClick={toggleDrawMode}
          />
        </Whisper>
        
        {active && (
          <>
            <div className="sketch-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1000,
              pointerEvents: 'none'
            }}>
              {isLoading && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  zIndex: 10,
                  pointerEvents: 'all'
                }}>
                  <div>Loading your drawing...</div>
                </div>
              )}
              
              <ReactSketchCanvas
                ref={canvasRef}
                strokeWidth={strokeWidth}
                strokeColor={strokeColor}
                backgroundImage=""
                exportWithBackgroundImage={false}
                canvasColor="transparent"
                style={{
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'all'
                }}
                onChange={saveCanvasData}
              />
            </div>
            
            <div className="sketch-toolbar" style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              zIndex: 1001,
              backgroundColor: 'white',
              padding: '10px',
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
            }}>
              <ButtonToolbar vertical>
                <IconButton 
                  icon={<MdClose />} 
                  color="red" 
                  appearance="primary" 
                  onClick={toggleDrawMode}
                />
                <div style={{ margin: '8px 0' }}></div>
                <ButtonGroup vertical>
                  <IconButton 
                    icon={<MdBrush />}
                    active={!eraserMode} 
                    onClick={() => {
                      setEraserMode(false);
                      canvasRef.current?.eraseMode(false);
                    }}
                  />
                  <IconButton 
                    icon={<MdFormatPaint />} 
                    active={eraserMode}
                    onClick={toggleEraser}
                  />
                </ButtonGroup>
                <ButtonGroup vertical>
                  <IconButton icon={<MdUndo />} onClick={handleUndo} />
                  <IconButton icon={<MdRedo />} onClick={handleRedo} />
                </ButtonGroup>
                <ButtonGroup vertical>
                  <IconButton icon={<MdDelete />} onClick={handleClear} />
                  <IconButton icon={<MdDownload />} onClick={handleDownload} />
                  <IconButton icon={<MdPrint />} onClick={handlePrint} />
                </ButtonGroup>
                
                <div style={{ margin: '10px 0' }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '5px',
                    marginBottom: '10px'
                  }}>
                    {colorOptions.map(color => (
                      <div
                        key={color}
                        onClick={() => handleColorChange(color)}
                        style={{
                          width: '20px',
                          height: '20px',
                          backgroundColor: color,
                          borderRadius: '50%',
                          cursor: 'pointer',
                          border: color === strokeColor ? '2px solid #333' : '2px solid transparent',
                          margin: '0 auto'
                        }}
                      />
                    ))}
                  </div>
                  
                  <div style={{ width: '100%' }}>
                    {/* <label style={{ display: 'block', textAlign: 'center', fontSize: '12px' }}>
                      Width: {strokeWidth}px
                    </label> */}
                    <Slider
                      value={strokeWidth}
                      onChange={value => setStrokeWidth(value)}
                      min={1}
                      max={20}
                      step={1}
                      vertical={false}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              </ButtonToolbar>
            </div>
          </>
        )}
      </div>
      
      <style jsx global>{`
        @media print {
          .floating-widget, .sketch-toolbar {
            display: none !important;
          }
          .sketch-overlay {
            position: absolute !important;
            z-index: 10000 !important;
          }
        }
      `}</style>
    </ClientOnly>
  );
};

export default SketchCanvasWidget;
