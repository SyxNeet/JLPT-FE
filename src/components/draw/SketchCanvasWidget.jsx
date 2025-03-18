import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { 
  IconButton, 
  ButtonToolbar, 
  ButtonGroup, 
  Slider,
  FlexboxGrid,
  Tooltip,
  Whisper,
  Divider,
  Input,
  Popover
} from 'rsuite';
import { 
  MdBrush, 
  MdUndo, 
  MdRedo, 
  MdDownload,
  MdDelete,
  MdFormatPaint,
  MdClose,
  MdDragHandle,
  MdOutlineGestureOutlined,
  MdCheck
} from 'react-icons/md';
import { BiRectangle, BiCircle, BiPencil, BiText, BiHighlight } from 'react-icons/bi';
import { BiEditAlt } from "react-icons/bi";
import { FaRegSquare } from 'react-icons/fa';
import { TbLine } from 'react-icons/tb';
import ClientOnly from '@/components/ClientOnly';

const SketchCanvasWidget = ({ isMobile = false }) => {
  const [active, setActive] = useState(false);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [eraserMode, setEraserMode] = useState(false);
  const [eraserWidth, setEraserWidth] = useState(8); // Dedicated width for eraser
  const [isLoading, setIsLoading] = useState(false);
  
  // Tool selection and positions - updated initial Y position
  const [selectedTool, setSelectedTool] = useState('pen'); 
  const [toolbarPosition, setToolbarPosition] = useState({ x: 20, y: 80 }); // Changed y from 20 to 80
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Shape drawing state
  const [drawingShape, setDrawingShape] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [shapes, setShapes] = useState([]);
  const [textItems, setTextItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [isPlacingText, setIsPlacingText] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [textFontSize, setTextFontSize] = useState(20);
  const [activeShapeId, setActiveShapeId] = useState(null);
  
  // Refs
  const canvasRef = useRef(null);
  const toolbarRef = useRef(null);
  const shapeCanvasRef = useRef(null);
  const textInputRef = useRef(null);
  const containerRef = useRef(null);
  const colorPickerRef = useRef(null);
  
  // Tools array
  const tools = [
    { id: 'pen', icon: <BiPencil />, tooltip: 'Pen Tool' },
    { id: 'eraser', icon: <MdFormatPaint />, tooltip: 'Eraser Tool' },
    { id: 'text', icon: <BiText />, tooltip: 'Text Tool' },
    { id: 'highlight', icon: <BiHighlight />, tooltip: 'Highlighter' },
  ];
  
  const colorOptions = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'
  ];

  // Fix: Add canvas events state to better control event handling
  const [canvasEvents, setCanvasEvents] = useState({
    canDraw: true,
    canAddShapes: false,
    canAddText: false
  });

  // Add state for color picker popup
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Add highlight mode state
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightColor, setHighlightColor] = useState('rgba(255, 255, 0, 0.5)'); // Semi-transparent yellow
  const [highlightWidth, setHighlightWidth] = useState(20);

  // Load saved toolbar position and canvas data
  useEffect(() => {
    try {
      const savedToolbarPosition = localStorage.getItem('sketchToolbarPosition');
      if (savedToolbarPosition) {
        setToolbarPosition(JSON.parse(savedToolbarPosition));
      }
      
      // Load saved shapes and text elements
      const savedShapes = localStorage.getItem('sketchShapes');
      if (savedShapes) {
        setShapes(JSON.parse(savedShapes));
      }
      
      const savedTextItems = localStorage.getItem('sketchTextItems');
      if (savedTextItems) {
        setTextItems(JSON.parse(savedTextItems));
      }
    } catch (error) {
      console.error("Error loading saved data:", error);
    }
  }, []);

  // Save shapes and text items whenever they change
  useEffect(() => {
    if (active) {
      localStorage.setItem('sketchShapes', JSON.stringify(shapes));
      localStorage.setItem('sketchTextItems', JSON.stringify(textItems));
    }
  }, [shapes, textItems, active]);

  // Function to load saved drawings from localStorage
  const loadSavedDrawing = async () => {
    try {
      setIsLoading(true);
      const savedDrawing = localStorage.getItem('sketchCanvasData');
      
      if (savedDrawing && canvasRef.current) {
        console.log("Loading saved drawing");
        await canvasRef.current.clearCanvas();
        await canvasRef.current.loadPaths(JSON.parse(savedDrawing));
      }
    } catch (error) {
      console.error("Error loading saved drawing:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle shape and text rendering
  useEffect(() => {
    if (!shapeCanvasRef.current || !active) return;
    
    const ctx = shapeCanvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, shapeCanvasRef.current.width, shapeCanvasRef.current.height);
    
    // Render all shapes
    shapes.forEach(shape => {
      drawShape(ctx, shape);
    });
    
    // Render all text items
    textItems.forEach(item => {
      ctx.font = `${item.fontSize}px Arial`;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
    });
  }, [shapes, textItems, active]);

  // Load drawing when overlay becomes active
  useEffect(() => {
    if (active && canvasRef.current) {
      loadSavedDrawing();
    }
    
    // Set up shape canvas when active
    if (active && shapeCanvasRef.current) {
      shapeCanvasRef.current.width = window.innerWidth;
      shapeCanvasRef.current.height = window.innerHeight;
    }
  }, [active]);

  // Update canvas size on window resize
  useEffect(() => {
    const handleResize = () => {
      if (active && shapeCanvasRef.current) {
        shapeCanvasRef.current.width = window.innerWidth;
        shapeCanvasRef.current.height = window.innerHeight;
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  // Focus text input when placing text
  useEffect(() => {
    if (isPlacingText && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [isPlacingText]);

  // Define handleUndo and handleRedo with useCallback at the top level before using them
  const handleUndo = useCallback(() => {
    // Handle shape/text undo
    if (history.length > 0) {
      const lastState = history[history.length - 1];
      setRedoStack(prevRedoStack => [...prevRedoStack, { shapes: [...shapes], textItems: [...textItems] }]);
      setShapes(lastState.shapes);
      setTextItems(lastState.textItems);
      setHistory(prevHistory => prevHistory.slice(0, -1));
    } 
    // Handle freehand drawing undo
    else if (canvasRef.current) {
      canvasRef.current.undo();
      // Save the updated canvas paths to localStorage
      setTimeout(() => {
        if (canvasRef.current) {
          canvasRef.current.exportPaths()
            .then(paths => {
              localStorage.setItem('sketchCanvasData', JSON.stringify(paths));
            })
            .catch(error => {
              console.error("Error saving canvas data:", error);
            });
        }
      }, 50); // Small delay to ensure canvas has updated
    }
  }, [history, shapes, textItems]);
  
  const handleRedo = useCallback(() => {
    // Handle shape/text redo
    if (redoStack.length > 0) {
      const nextState = redoStack[redoStack.length - 1];
      setHistory(prevHistory => [...prevHistory, { shapes: [...shapes], textItems: [...textItems] }]);
      setShapes(nextState.shapes);
      setTextItems(nextState.textItems);
      setRedoStack(prevRedoStack => prevRedoStack.slice(0, -1));
    } 
    // Handle freehand drawing redo
    else if (canvasRef.current) {
      canvasRef.current.redo();
      // Save the updated canvas paths to localStorage
      setTimeout(() => {
        if (canvasRef.current) {
          canvasRef.current.exportPaths()
            .then(paths => {
              localStorage.setItem('sketchCanvasData', JSON.stringify(paths));
            })
            .catch(error => {
              console.error("Error saving canvas data:", error);
            });
        }
      }, 50); // Small delay to ensure canvas has updated
    }
  }, [redoStack, shapes, textItems]);

  // Define saveCanvasData as a useCallback function too
  const saveCanvasData = useCallback(async () => {
    if (canvasRef.current) {
      try {
        const canvasData = await canvasRef.current.exportPaths();
        localStorage.setItem('sketchCanvasData', JSON.stringify(canvasData));
      } catch (error) {
        console.error("Error saving canvas data:", error);
      }
    }
  }, []);

  // Add keyboard shortcuts
  useEffect(() => {
    if (active) {
      const handleKeyDown = (e) => {
        // Undo: Ctrl+Z
        if (e.ctrlKey && e.key === 'z') {
          e.preventDefault();
          handleUndo();
        }
        
        // Redo: Ctrl+Y or Ctrl+Shift+Z
        if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
          e.preventDefault();
          handleRedo();
        }
        
        // Escape key to close color picker
        if (e.key === 'Escape' && showColorPicker) {
          setShowColorPicker(false);
        }
      };
      
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [active, handleUndo, handleRedo, showColorPicker]);

  // Click outside handler for color picker
  useEffect(() => {
    if (showColorPicker) {
      const handleClickOutside = (e) => {
        if (colorPickerRef.current && !colorPickerRef.current.contains(e.target)) {
          setShowColorPicker(false);
        }
      };
      
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showColorPicker]);

  // Draw a shape on the context
  const drawShape = (ctx, shape) => {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.width;
    ctx.beginPath();
    
    switch (shape.type) {
      case 'line':
        ctx.moveTo(shape.startX, shape.startY);
        ctx.lineTo(shape.endX, shape.endY);
        break;
      case 'rectangle':
        ctx.rect(
          shape.startX, 
          shape.startY, 
          shape.endX - shape.startX, 
          shape.endY - shape.startY
        );
        break;
      case 'square':
        const size = Math.max(
          Math.abs(shape.endX - shape.startX),
          Math.abs(shape.endY - shape.startY)
        );
        ctx.rect(
          shape.startX,
          shape.startY,
          shape.startX < shape.endX ? size : -size,
          shape.startY < shape.endY ? size : -size
        );
        break;
      case 'circle':
        const radiusX = (shape.endX - shape.startX) / 2;
        const radiusY = (shape.endY - shape.startY) / 2;
        const centerX = shape.startX + radiusX;
        const centerY = shape.startY + radiusY;
        ctx.ellipse(
          centerX,
          centerY,
          Math.abs(radiusX),
          Math.abs(radiusY),
          0,
          0,
          2 * Math.PI
        );
        break;
      default:
        break;
    }
    ctx.stroke();
  };
  // Toggle color picker visibility
  const toggleColorPicker = () => {
    setShowColorPicker(!showColorPicker);
  };
  
  // Preview shape while drawing
  const previewShape = useCallback((e) => {
    if (!drawingShape || !shapeCanvasRef.current) return;
    
    const currentX = e.clientX;
    const currentY = e.clientY;
    
    const ctx = shapeCanvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, shapeCanvasRef.current.width, shapeCanvasRef.current.height);
    
    // Redraw all existing shapes
    shapes.forEach(shape => {
      drawShape(ctx, shape);
    });
    
    // Draw all existing text
    textItems.forEach(item => {
      ctx.font = `${item.fontSize}px Arial`;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
    });
    
    // Draw the shape being created
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.beginPath();
    
    switch (selectedTool) {
      case 'line':
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(currentX, currentY);
        break;
      case 'rectangle':
        ctx.rect(
          startPoint.x, 
          startPoint.y, 
          currentX - startPoint.x, 
          currentY - startPoint.y
        );
        break;
      case 'square':
        const size = Math.max(
          Math.abs(currentX - startPoint.x),
          Math.abs(currentY - startPoint.y)
        );
        ctx.rect(
          startPoint.x,
          startPoint.y,
          startPoint.x < currentX ? size : -size,
          startPoint.y < currentY ? size : -size
        );
        break;
      case 'circle':
        const width = currentX - startPoint.x;
        const height = currentY - startPoint.y;
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;
        ctx.ellipse(
          centerX,
          centerY,
          Math.abs(width / 2),
          Math.abs(height / 2),
          0,
          0,
          2 * Math.PI
        );
        break;
      default:
        break;
    }
    ctx.stroke();
  }, [drawingShape, shapes, textItems, selectedTool, startPoint, strokeColor, strokeWidth]);

  // Handle mouse down for shape drawing
  const handleMouseDown = (e) => {
    if (!['line', 'rectangle', 'circle', 'square'].includes(selectedTool)) return;
    
    // Fix: Only handle mouse down when shape tools are active
    if (!canvasEvents.canAddShapes) return;
    
    setStartPoint({ x: e.clientX, y: e.clientY });
    setDrawingShape(true);
  };

  // Handle mouse move for shape drawing
  const handleMouseMove = useCallback((e) => {
    previewShape(e);
  }, [previewShape]);

  // Handle mouse up to finalize shape
  const handleMouseUp = (e) => {
    if (!drawingShape) return;
    
    const newShape = {
      id: Date.now().toString(),
      type: selectedTool,
      startX: startPoint.x,
      startY: startPoint.y,
      endX: e.clientX,
      endY: e.clientY,
      color: strokeColor,
      width: strokeWidth
    };
    
    // Save current state for undo
    setHistory([...history, { shapes: [...shapes], textItems: [...textItems] }]);
    setRedoStack([]);
    
    // Add the new shape
    setShapes([...shapes, newShape]);
    setDrawingShape(false);
  };

  // Handle text placement - Fix: Improve text placement detection
  const handleCanvasClick = (e) => {
    if (selectedTool === 'text' && !isPlacingText && canvasEvents.canAddText) {
      setIsPlacingText(true);
      setStartPoint({ x: e.clientX, y: e.clientY });
    }
  };

  // Add text to canvas - Fix: Ensure text is added with correct properties
  const addTextToCanvas = () => {
    if (!textInput.trim()) {
      setIsPlacingText(false);
      return;
    }
    
    const newText = {
      id: Date.now().toString(),
      text: textInput,
      x: startPoint.x,
      y: startPoint.y + (textFontSize * 0.7), // Adjust for baseline
      color: strokeColor,
      fontSize: textFontSize
    };
    
    // Save current state for undo
    setHistory([...history, { shapes: [...shapes], textItems: [...textItems] }]);
    setRedoStack([]);
    
    // Add the new text
    setTextItems([...textItems, newText]);
    setTextInput('');
    setIsPlacingText(false);
  };

  // Handle text input keydown events
  const handleTextKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      if (e.key === 'Enter') {
        addTextToCanvas();
      } else {
        setIsPlacingText(false);
        setTextInput('');
      }
    }
  };

  // Toggle drawing mode
  const toggleDrawMode = () => {
    if (!active) {
      setActive(true);
    } else {
      saveCanvasData();
      setActive(false);
    }
  };
  
  // Toolbar drag handlers
  const handleToolbarDragStart = (e) => {
    e.preventDefault();
    setIsDragging(true);
    
    if (!toolbarRef.current) return;
    
    const rect = toolbarRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };
  
  const handleToolbarDrag = (e) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Keep toolbar within the viewport
    const maxX = window.innerWidth - 120; // Toolbar width + margin
    const maxY = window.innerHeight - 400; // Approximate toolbar height
    
    const boundedX = Math.min(Math.max(0, newX), maxX);
    const boundedY = Math.min(Math.max(0, newY), maxY);
    
    setToolbarPosition({ x: boundedX, y: boundedY });
  };
  
  const handleToolbarDragEnd = () => {
    setIsDragging(false);
    localStorage.setItem('sketchToolbarPosition', JSON.stringify(toolbarPosition));
  };
  
  // Set up global mouse move and mouse up handlers when dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleToolbarDrag);
      window.addEventListener('mouseup', handleToolbarDragEnd);
      
      return () => {
        window.removeEventListener('mousemove', handleToolbarDrag);
        window.removeEventListener('mouseup', handleToolbarDragEnd);
      };
    }
  }, [isDragging, dragOffset]);

  // Set up event listeners for shape drawing and text placement - Fix: Use canvasEvents for better control
  useEffect(() => {
    if (!active || !containerRef.current) return;
    
    const container = containerRef.current;
    
    // Add event listeners based on active tools
    if (canvasEvents.canAddShapes) {
      container.addEventListener('mousedown', handleMouseDown);
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseup', handleMouseUp);
    }
    
    if (canvasEvents.canAddText) {
      container.addEventListener('click', handleCanvasClick);
    }
    
    return () => {
      // Clean up all event listeners
      container.removeEventListener('mousedown', handleMouseDown);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('click', handleCanvasClick);
    };
  }, [active, canvasEvents, handleMouseMove]);

  // Tool selection handler - Fix: Update to better handle tool switching
  const selectTool = (toolId) => {
    setSelectedTool(toolId);
    
    // Cancel any ongoing operations
    setDrawingShape(false);
    setIsPlacingText(false);
    
    // Update canvas events based on selected tool
    switch (toolId) {
      case 'pen':
        // Turn off eraser mode
        if (eraserMode && canvasRef.current) {
          canvasRef.current.eraseMode(false);
        }
        setEraserMode(false);
        setHighlightMode(false);
        setCanvasEvents({
          canDraw: true,
          canAddShapes: false,
          canAddText: false
        });
        break;
      
      case 'eraser':
        // Explicitly turn on eraser mode
        setEraserMode(true);
        setHighlightMode(false);
        setCanvasEvents({
          canDraw: true,
          canAddShapes: false,
          canAddText: false
        });
        // Ensure we activate eraser mode on the canvas
        if (canvasRef.current) {
          canvasRef.current.eraseMode(true);
        }
        break;
        
      case 'highlight':
        if (eraserMode && canvasRef.current) {
          canvasRef.current.eraseMode(false);
        }
        setEraserMode(false);
        setHighlightMode(true);
        setCanvasEvents({
          canDraw: true,
          canAddShapes: false,
          canAddText: false
        });
        break;
      
      case 'text':
      case 'line':
      case 'rectangle':
      case 'circle':
      case 'square':
        // Turn off eraser mode when switching to any other tool
        if (eraserMode && canvasRef.current) {
          canvasRef.current.eraseMode(false);
        }
        setEraserMode(false);
        setHighlightMode(false);
        setCanvasEvents({
          canDraw: toolId === 'text' ? false : false,
          canAddShapes: ['line', 'rectangle', 'circle', 'square'].includes(toolId),
          canAddText: toolId === 'text'
        });
        break;
        
      default:
        break;
    }
  };
  
  // Apply eraser mode when the active state changes or when canvasRef changes
  useEffect(() => {
    if (canvasRef.current && eraserMode) {
      // Ensure eraser mode is activated whenever the ref or mode changes
      canvasRef.current.eraseMode(true);
    }
  }, [canvasRef.current, eraserMode, active]);
  
  // Fix: Modify handleColorChange to better handle eraser mode
  const handleColorChange = (color) => {
    setStrokeColor(color);
    setShowColorPicker(false);
    
    // If in eraser mode, switch back to pen mode
    if (eraserMode) {
      setEraserMode(false);
      selectTool('pen'); // This will properly reset the canvas states
    }
  };

  const handleClear = () => {
    // Save current state for undo
    setHistory([...history, { shapes: [...shapes], textItems: [...textItems] }]);
    setRedoStack([]);
    
    // Clear shapes and text
    setShapes([]);
    setTextItems([]);
    
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
      saveCanvasData();
    }
  };
  
  const handleDownload = async () => {
    if (!shapeCanvasRef.current || !canvasRef.current) return;
    
    try {
      // Create a composite canvas for download
      const compositeCanvas = document.createElement('canvas');
      compositeCanvas.width = window.innerWidth;
      compositeCanvas.height = window.innerHeight;
      const ctx = compositeCanvas.getContext('2d');
      
      // Get the freehand drawing
      const freehandImage = await canvasRef.current.exportImage('png');
      const freehandImg = new Image();
      
      freehandImg.onload = () => {
        // Draw freehand drawing first
        ctx.drawImage(freehandImg, 0, 0);
        
        // Draw shapes and text
        shapes.forEach(shape => {
          drawShape(ctx, shape);
        });
        
        textItems.forEach(item => {
          ctx.font = `${item.fontSize}px Arial`;
          ctx.fillStyle = item.color;
          ctx.fillText(item.text, item.x, item.y);
        });
        
        // Download the composite image
        const link = document.createElement('a');
        link.download = `sketch-${new Date().toISOString()}.png`;
        link.href = compositeCanvas.toDataURL();
        link.click();
      };
      
      freehandImg.src = freehandImage;
    } catch (e) {
      console.error('Error exporting canvas:', e);
    }
  };

  return (
    <ClientOnly>
      <div className="floating-widget" style={{ 
        marginBottom: isMobile ? 0 : '20px' // Add some spacing for desktop mode
      }}>
        <Whisper placement="right" trigger="hover" speaker={<Tooltip>Toggle Drawing Mode</Tooltip>}>
          {isMobile ? (
      
              <div 
                        style={{ 
                          display: 'flex', 
                          justifyContent: 'center', 
                          alignItems: 'center',
                          flexDirection: 'row', /* Changed from column to row */
                          width: '100%',
                          cursor: 'pointer',
                          gap: '5px' /* Added gap between icon and text */
                        }}
                        onClick={toggleDrawMode}
                        className="mobile-memo-button"
                      >
                        <BiEditAlt size={18} color="#fff" /> {/* Reduced size from 30 to 18 */}
                        <span className='item-nav-bottom'>Draw</span>
                      </div>
          ) : (
            <IconButton 
              appearance="primary" 
              circle={false}
              icon={<MdBrush />} 
              onClick={toggleDrawMode}
              className='button-tool draw'
            >
            Paint
            </IconButton>
          )}
        </Whisper>
        
        {active && (
          <div ref={containerRef}>
            {/* Overlay for free drawing - Fix: Use canvasEvents to control pointer events */}
            <div className="sketch-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1000,
              pointerEvents: canvasEvents.canDraw ? 'all' : 'none'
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
                strokeWidth={
                  eraserMode ? eraserWidth : 
                  highlightMode ? highlightWidth : 
                  strokeWidth
                }
                strokeColor={
                  highlightMode ? highlightColor : 
                  strokeColor
                }
                backgroundImage=""
                exportWithBackgroundImage={false}
                canvasColor="transparent"
                style={{
                  width: '100%',
                  height: '100%',
                }}
                onChange={saveCanvasData}
              />
            </div>
            
            {/* Overlay for shapes and text - Fix: Use canvasEvents to control pointer events */}
            <canvas
              ref={shapeCanvasRef}
              className="shape-canvas-overlay"
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 1001,
                pointerEvents: canvasEvents.canAddShapes || canvasEvents.canAddText ? 'all' : 'none',
                cursor: selectedTool === 'text' ? 'text' : 'crosshair'
              }}
            />
            
            {/* Text input overlay - Fix: Add keyboard event handling */}
            {isPlacingText && (
              <div
                style={{
                  position: 'fixed',
                  top: startPoint.y - 30,
                  left: startPoint.x,
                  zIndex: 1002,
                  display: 'flex',
                  alignItems: 'center',
                  background: 'white',
                  padding: '5px',
                  borderRadius: '4px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                }}
              >
                <Input
                  ref={textInputRef}
                  value={textInput}
                  onChange={setTextInput}
                  style={{ width: '150px' }}
                  size="sm"
                  onKeyDown={handleTextKeyDown}
                  placeholder="Enter text here"
                />
                <IconButton
                  icon={<MdCheck />}
                  size="xs"
                  onClick={addTextToCanvas}
                  style={{ marginLeft: '5px' }}
                />
              </div>
            )}
            
            {/* Updated toolbar with drag handle and 100px width */}
            <div 
              ref={toolbarRef}
              className="sketch-toolbar" 
              style={{
                position: 'fixed',
                top: `${toolbarPosition.y}px`,
                left: `${toolbarPosition.x}px`,
                zIndex: 1010,
                backgroundColor: 'white',
                padding: '8px',
                borderRadius: '8px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                width: '100px'
              }}
            >
              {/* Drag handle */}
              <div 
                className="toolbar-drag-handle" 
                style={{
                  padding: '2px 0',
                  textAlign: 'center',
                  cursor: 'move',
                  marginBottom: '8px',
                  backgroundColor: '#f7f7f7',
                  borderRadius: '4px'
                }}
                onMouseDown={handleToolbarDragStart}
              >
                <MdDragHandle />
              </div>
                
              {/* Close button */}
              <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                <IconButton 
                  icon={<MdClose />} 
                  color="red" 
                  circle
                  size="xs"
                  appearance="primary" 
                  onClick={toggleDrawMode}
                />
              </div>
              
              <Divider style={{ margin: '5px 0' }} />
              
              {/* Tools section - arranged in pairs */}
              <div className="tools-grid">
                {tools.map((tool, index) => (
                  index % 2 === 0 && (
                    <div key={tools[index].id} className="tool-row">
                      <Whisper placement="right" trigger="hover" speaker={<Tooltip>{tools[index].tooltip}</Tooltip>}>
                        <IconButton
                          icon={tools[index].icon}
                          active={selectedTool === tools[index].id}
                          onClick={() => selectTool(tools[index].id)}
                          size="xs"
                          style={{ 
                            width: '40px',
                            background: selectedTool === tools[index].id ? '#e9f7ff' : 'white' 
                          }}
                        />
                      </Whisper>
                      
                      {/* Render second tool in pair if it exists */}
                      {tools[index + 1] && (
                        <Whisper placement="right" trigger="hover" speaker={<Tooltip>{tools[index + 1].tooltip}</Tooltip>}>
                          <IconButton
                            icon={tools[index + 1].icon}
                            active={selectedTool === tools[index + 1].id}
                            onClick={() => selectTool(tools[index + 1].id)}
                            size="xs"
                            style={{ 
                              width: '40px',
                              background: selectedTool === tools[index + 1].id ? '#e9f7ff' : 'white' 
                            }}
                          />
                        </Whisper>
                      )}
                    </div>
                  )
                ))}
              </div>
              
              <Divider style={{ margin: '5px 0' }} />
              
              {/* History actions with shortcut tooltips */}
              <div className="tool-row">
                <Whisper placement="right" trigger="hover" speaker={<Tooltip>Undo (Ctrl+Z)</Tooltip>}>
                  <IconButton icon={<MdUndo />} onClick={handleUndo} size="xs" style={{ width: '40px' }} />
                </Whisper>
                <Whisper placement="right" trigger="hover" speaker={<Tooltip>Redo (Ctrl+Y)</Tooltip>}>
                  <IconButton icon={<MdRedo />} onClick={handleRedo} size="xs" style={{ width: '40px' }} />
                </Whisper>
              </div>
              
              {/* File actions */}
              <div className="tool-row">
                <Whisper placement="right" trigger="hover" speaker={<Tooltip>Clear</Tooltip>}>
                  <IconButton icon={<MdDelete />} onClick={handleClear} size="xs" style={{ width: '40px' }} />
                </Whisper>
                <Whisper placement="right" trigger="hover" speaker={<Tooltip>Download</Tooltip>}>
                  <IconButton icon={<MdDownload />} onClick={handleDownload} size="xs" style={{ width: '40px' }} />
                </Whisper>
              </div>
              
              {selectedTool === 'text' && (
                <>
                  <Divider style={{ margin: '5px 0' }} />
                  <div style={{ width: '100%' }}>
                    <p style={{ fontSize: '10px', textAlign: 'center', margin: '0 0 2px 0' }}>
                      Font Size: {textFontSize}
                    </p>
                    <Slider
                      value={textFontSize}
                      onChange={value => setTextFontSize(value)}
                      min={10}
                      max={72}
                      step={1}
                      vertical={false}
                      style={{ width: '100%' }}
                    />
                  </div>
                </>
              )}
              
              {/* Highlighter width slider - Show when highlight is active */}
              {highlightMode && (
                <>
                  <Divider style={{ margin: '5px 0' }} />
                  <div style={{ width: '100%' }}>
                    <p style={{ fontSize: '10px', textAlign: 'center', margin: '0 0 2px 0' }}>
                      Highlight: {highlightWidth}
                    </p>
                    <Slider
                      value={highlightWidth}
                      onChange={value => setHighlightWidth(value)}
                      min={5}
                      max={50}
                      step={1}
                      vertical={false}
                      style={{ width: '100%' }}
                    />
                  </div>
                </>
              )}
              
              <Divider style={{ margin: '5px 0' }} />
              
              {/* New color picker with popup */}
              <div style={{ position: 'relative', textAlign: 'center', marginBottom: '8px' }}>
                <Whisper placement="top" trigger="hover" speaker={<Tooltip>Current Color</Tooltip>}>
                  <div
                    ref={colorPickerRef}
                    onClick={toggleColorPicker}
                    style={{
                      width: '20px',
                      height: '20px',
                      backgroundColor: strokeColor,
                      borderRadius: '50%',
                      cursor: 'pointer',
                      boxShadow: '0 0 3px rgba(0,0,0,0.5)',
                      margin: '0 auto',
                      position: 'relative'
                    }}
                  >
                  </div>
                </Whisper>
                
                {/* Color picker popup */}
                {showColorPicker && (
                  <div 
                    style={{
                      position: 'absolute',
                      top: '40px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: 'white',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      padding: '8px',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                      zIndex: 1011
                    }}
                  >
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '6px',
                    }}>
                      {colorOptions.map(color => (
                        <div
                          key={color}
                          onClick={() => handleColorChange(color)}
                          style={{
                            width: '22px',
                            height: '22px',
                            backgroundColor: color,
                            borderRadius: '50%',
                            cursor: 'pointer',
                            border: color === strokeColor ? '2px solid #333' : '1px solid #ddd',
                            boxShadow: color === strokeColor ? '0 0 3px rgba(0,0,0,0.5)' : 'none'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Stroke width slider - hide when eraser or highlighter is active */}
              {!eraserMode && !highlightMode && (
                <div style={{ width: '100%' }}>
                  <p style={{ fontSize: '10px', textAlign: 'center', margin: '0 0 2px 0' }}>
                    Width: {strokeWidth}
                  </p>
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
              )}
            </div>
          </div>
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
        
        .tool-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        
        .tools-grid {
          margin-bottom: 8px;
        }
        
        .mobile-drawing-button {
          padding: 5px;
          transition: all 0.2s ease;
          font-size: 12px; /* Added smaller font size */
        }
        
        .mobile-drawing-button:active {
          opacity: 0.7;
        }
      `}</style>
    </ClientOnly>
  );
};

export default SketchCanvasWidget;
