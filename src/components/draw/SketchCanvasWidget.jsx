import React, { useState, useRef, useEffect } from 'react';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { 
  Modal, 
  IconButton, 
  ButtonToolbar, 
  ButtonGroup, 
  Slider,
  FlexboxGrid
} from 'rsuite';
import { 
  MdBrush, 
  MdUndo, 
  MdRedo, 
  MdDownload,
  MdDelete,
  MdFormatPaint
} from 'react-icons/md';
import ClientOnly from '@/components/ClientOnly';

const SketchCanvasWidget = () => {
  const [open, setOpen] = useState(false);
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

  // Load drawing when modal opens
  useEffect(() => {
    if (open && canvasRef.current) {
      loadSavedDrawing();
    }
  }, [open]);

  const handleOpen = () => {
    setOpen(true);
    // Note: We don't need to call loadSavedDrawing() here as the useEffect will handle it
  };
  
  const handleClose = () => {
    // Save one last time before closing
    saveCanvasData();
    setOpen(false);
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
        <IconButton 
          appearance="primary" 
          color="green" 
          circle 
          icon={<MdBrush />} 
          size="lg"
          onClick={handleOpen}
        />
        
        <Modal open={open} onClose={handleClose} size="lg">
          <Modal.Header>
            <Modal.Title>Sketch Canvas</Modal.Title>
          </Modal.Header>
          
          <Modal.Body>
            <div style={{ marginBottom: '15px' }}>
              <ButtonToolbar>
                <ButtonGroup>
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
                <ButtonGroup>
                  <IconButton icon={<MdUndo />} onClick={handleUndo} />
                  <IconButton icon={<MdRedo />} onClick={handleRedo} />
                </ButtonGroup>
                <ButtonGroup>
                  <IconButton icon={<MdDelete />} onClick={handleClear} />
                  <IconButton icon={<MdDownload />} onClick={handleDownload} />
                </ButtonGroup>
              </ButtonToolbar>
              
              <div style={{ margin: '15px 0' }}>
                <div>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginTop: '8px',
                    marginBottom: '15px',
                    justifyContent: 'center'
                  }}>
                    {colorOptions.map(color => (
                      <div
                        key={color}
                        onClick={() => handleColorChange(color)}
                        style={{
                          width: '24px',
                          height: '24px',
                          backgroundColor: color,
                          borderRadius: '50%',
                          cursor: 'pointer',
                          border: color === strokeColor ? '2px solid #333' : '2px solid transparent'
                        }}
                      />
                    ))}
                  </div>
                  
                  <FlexboxGrid align="middle">
                    <FlexboxGrid.Item colspan={6}>
                      <label>Stroke Width: {strokeWidth}px</label>
                    </FlexboxGrid.Item>
                    <FlexboxGrid.Item colspan={18}>
                      <Slider
                        value={strokeWidth}
                        onChange={value => setStrokeWidth(value)}
                        min={1}
                        max={20}
                        step={1}
                      />
                    </FlexboxGrid.Item>
                  </FlexboxGrid>
                </div>
              </div>
            </div>
            
            <div style={{ 
              width: '100%', 
              height: '500px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              position: 'relative'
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
                  backgroundColor: 'rgba(255, 255, 255, 0.7)',
                  zIndex: 10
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
                style={{
                  width: '100%',
                  height: '100%'
                }}
                onChange={saveCanvasData} // Save the drawing whenever it changes
              />
            </div>
          </Modal.Body>
        </Modal>
      </div>
    </ClientOnly>
  );
};

export default SketchCanvasWidget;
