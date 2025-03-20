import React, { useState, useEffect, useRef } from 'react';
import {
  Button,
  Panel,
  IconButton,
  FlexboxGrid,
  List,
  Form,
  Schema,
  Input,
  Loader,
  Whisper,
  Tooltip,
  Divider,
  InputGroup,
  Message,
  ButtonGroup
} from 'rsuite';
import { 
  MdAdd, 
  MdEditNote, 
  MdDelete, 
  MdClose, 
  MdArrowBack, 
  MdSearch, 
  MdCheck, 
  MdDragHandle,
  MdNoteAlt 
} from 'react-icons/md';
import { BiEdit } from "react-icons/bi";
import noteService from '@/services/noteService';
import ClientOnly from '@/components/ClientOnly';
const { StringType } = Schema.Types;
const Textarea = React.forwardRef((props, ref) => <Input {...props} as="textarea" ref={ref} />);
const noteModel = Schema.Model({
  title: StringType().isRequired('Title is required'),
  content: StringType().isRequired('Content is required')
});

const FloatingNoteWidget = ({ isMobile = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activePanel, setActivePanel] = useState('list'); // 'list', 'detail'
  const [currentNote, setCurrentNote] = useState(null);
  const [formValue, setFormValue] = useState({
    title: '',
    content: ''
  });
  const [editField, setEditField] = useState(null); // 'title', 'content', or null
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Panel position states for drag and drop functionality
  const [listPanelPosition, setListPanelPosition] = useState({ x: 0, y: 60 });
  const [detailPanelPosition, setDetailPanelPosition] = useState({ x: 0, y: 60 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // For the actual panel being dragged
  const listPanelRef = useRef(null);
  const detailPanelRef = useRef(null);

  const widgetRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const titleInputRef = useRef(null);
  const contentInputRef = useRef(null);

  // Load saved panel positions from localStorage on component mount
  useEffect(() => {
    // Only load positions for desktop view
    if (!isMobile) {
      try {
        const savedListPosition = localStorage.getItem('noteListPanelPosition');
        const savedDetailPosition = localStorage.getItem('noteDetailPanelPosition');
        
        if (savedListPosition) {
          setListPanelPosition(JSON.parse(savedListPosition));
        }
        
        if (savedDetailPosition) {
          setDetailPanelPosition(JSON.parse(savedDetailPosition));
        }
      } catch (error) {
        console.error("Error loading panel positions:", error);
      }
    }
  }, [isMobile]);

  // Add click outside handler

  // Drag event handlers
  const handlePanelDragStart = (e, panelType) => {
    e.preventDefault();
    setIsDragging(true);
    
    const currentPanel = panelType === 'list' ? listPanelRef.current : detailPanelRef.current;
    if (!currentPanel) return;
    
    const rect = currentPanel.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };
  
  const handlePanelDrag = (e, panelType) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Keep panels within the viewport
    const maxX = window.innerWidth - 380; // Assuming panel width is 380px
    const maxY = window.innerHeight - 400; // Assuming panel height is 400px
    
    const boundedX = Math.min(Math.max(0, newX), maxX);
    const boundedY = Math.min(Math.max(0, newY), maxY);
    
    if (panelType === 'list') {
      setListPanelPosition({ x: boundedX, y: boundedY });
    } else {
      setDetailPanelPosition({ x: boundedX, y: boundedY });
    }
  };
  
  const handlePanelDragEnd = (panelType) => {
    setIsDragging(false);
    
    // Save position to localStorage
    if (panelType === 'list') {
      localStorage.setItem('noteListPanelPosition', JSON.stringify(listPanelPosition));
    } else {
      localStorage.setItem('noteDetailPanelPosition', JSON.stringify(detailPanelPosition));
    }
  };
  
  // Set up global mouse move and mouse up handlers when dragging
  useEffect(() => {
    if (isDragging) {
      const handleMouseMove = (e) => {
        if (activePanel === 'list') {
          handlePanelDrag(e, 'list');
        } else {
          handlePanelDrag(e, 'detail');
        }
      };
      
      const handleMouseUp = () => {
        handlePanelDragEnd(activePanel);
      };
      
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, activePanel, dragOffset]);

  // Load notes from API on component mount
  useEffect(() => {
    if (isOpen) {
      fetchNotes();
    }
  }, [isOpen]);

  // Focus on input when editing starts
  useEffect(() => {
    if (editField === 'title' && titleInputRef.current) {
      titleInputRef.current.focus();
    } else if (editField === 'content' && contentInputRef.current) {
      contentInputRef.current.focus();
    }
  }, [editField]);

  const fetchNotes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await noteService.getNotes();
      if (data) {
        setNotes(data.data);
      }
    } catch (err) {
      setError('Failed to load notes. Please try again later.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePanel = () => {
    setIsOpen(!isOpen);
  };

  const handleAddNote = () => {
    // Set the detail panel position to match the current list panel position
    // This ensures the panel doesn't jump when switching views
    setDetailPanelPosition({ ...listPanelPosition });
    
    // Save the position to localStorage for persistence
    localStorage.setItem('noteDetailPanelPosition', JSON.stringify(listPanelPosition));
    
    // Original functionality
    setFormValue({ title: '', content: '' });
    setCurrentNote(null);
    setActivePanel('detail');
    setIsEditing(true);
  };

  const handleNoteClick = (note) => {
    // Similarly, update position when clicking on a note to view details
    setDetailPanelPosition({ ...listPanelPosition });
    localStorage.setItem('noteDetailPanelPosition', JSON.stringify(listPanelPosition));
    
    // Original functionality
    setFormValue({ title: note.title || '', content: note.content || '' });
    setCurrentNote(note);
    setActivePanel('detail');
    setIsEditing(false);
    setEditField(null);
  };

  const handleBackToList = () => {
    // When going back to list, set list panel position to match detail panel
    setListPanelPosition({ ...detailPanelPosition });
    localStorage.setItem('noteListPanelPosition', JSON.stringify(detailPanelPosition));
    
    // Original functionality
    if (editField) {
      handleSaveNote();
    }
    setActivePanel('list');
    setEditField(null);
  };

  const handleDeleteNote = async (noteToDelete, e) => {
    e.stopPropagation(); // Prevent note click event

    if (!noteToDelete || !noteToDelete.id) {
      setError('Cannot delete note: Invalid note ID');
      return;
    }

    try {
      const success = await noteService.deleteNote(noteToDelete.id);
      if (success) {
        setNotes(notes.filter(note => note.id !== noteToDelete.id));
        // If we're viewing/editing this note, go back to list
        if (currentNote && currentNote.id === noteToDelete.id) {
          setActivePanel('list');
        }
      }
    } catch (err) {
      setError('Failed to delete note. Please try again later.');
      console.error(err);
    }
  };

  // Add a new state to track if note is being created
  const [isCreatingNote, setIsCreatingNote] = useState(false);

  const handleCreateNote = async () => {
    if (isCreatingNote) return; // Prevent duplicate creation
    
    try {
      setIsCreatingNote(true); // Set flag when starting creation
      if (formValue.title && formValue.content) {
        const newNote = await noteService.createNote({
          title: formValue.title,
          content: formValue.content
        });

        if (newNote) {
          // Refresh the notes list
          await fetchNotes();
          // Reset form and go back to list view
          setFormValue({ title: '', content: '' });
          setActivePanel('list');
          setIsEditing(false);
        }
      }
    } catch (err) {
      setError('Failed to create note. Please try again later.');
      console.error(err);
    } finally {
      setIsCreatingNote(false); // Reset flag after creation attempt
    }
  };

  // Remove the handleCreateNoteBlur function as it's causing duplicate creations
  // Instead, update the Form to use onSubmit
  const handleFormSubmit = () => {
    if (formValue.title && formValue.content) {
      handleCreateNote();
    }
  };

  const handleFieldEdit = (field) => {
    if (currentNote) {
      setEditField(field);
    }
  };

  const handleFieldChange = (value, field) => {
    setFormValue({
      ...formValue,
      [field]: value
    });
    
    // Auto-save with debounce
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      handleSaveNote();
    }, 1000); // 1 second debounce
  };

  const handleSaveNote = async () => {
    if (!currentNote || !currentNote.id) return;
    
    setIsSaving(true);
    setSaveMessage('Đang lưu...');
    
    try {
      const updatedNote = await noteService.updateNote(currentNote.id, {
        title: formValue.title,
        content: formValue.content
      });

      if (updatedNote) {
        // Update current note
        setCurrentNote({ ...currentNote, ...formValue });
        setSaveMessage('Đã lưu');
        
        // Clear save message after 2 seconds
        setTimeout(() => {
          setSaveMessage(null);
        }, 2000);
        
        // Refresh the notes list in the background
        fetchNotes();
      }
    } catch (err) {
      setSaveMessage('Lỗi khi lưu');
      setError('Failed to update note. Please try again later.');
      console.error(err);
      
      // Clear error message after 2 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 2000);
    } finally {
      setIsSaving(false);
      setEditField(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  // Filter notes based on search term
  const filteredNotes = searchTerm.trim() === '' 
    ? notes 
    : notes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase())
      );

  // Get panel styles based on mobile or desktop mode
  const getPanelStyles = (panelType) => {
    const baseStyles = {
      width: isMobile ? '100%' : '380px',
      border: '8px solid #00B14F',
      backgroundColor: '#ccefdc',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      zIndex: isMobile ? 1000 : 1500, // Higher z-index for desktop
      display: 'flex',
      borderRadius: isMobile ? '20px 20px 0 0' : '20px',
      flexDirection: 'column'
    };
    
    // Calculate bottom nav height (60px) for proper positioning
    const bottomNavHeight = 60;
    
    // Add positioning for desktop or mobile
    if (isMobile) {
      return {
        ...baseStyles,
        position: 'fixed',
        top: 'auto',
        left: 0,
        right: 0,
        bottom: bottomNavHeight + 'px', // Position above the bottom nav
        zIndex: 1005,
        height: (panelType== 'list')? '' : '40vh',
        minHeight: '40vh',
        animation: 'slideUp 0.3s ease-out',
      };
    } else {
      return {
        ...baseStyles,
        position: 'fixed',
        height: '400px',
        top: panelType === 'list' 
          ? `${listPanelPosition.y}px` 
          : `${detailPanelPosition.y}px`,
        left: panelType === 'list' 
          ? `${listPanelPosition.x}px` 
          : `${detailPanelPosition.x}px`,
      };
    }
  };

  // Adjust drag handle visibility for mobile
  const renderDragHandle = (panelType) => {
    if (isMobile) return null; // Don't show drag handles on mobile
    
    return (
      <div 
        className="note-panel-drag-handle"
        style={{
          cursor: 'move',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          padding: '4px 0',
          backgroundColor: '#02B15015',
          borderBottom: '1px solid #02B15080'
        }}
        onMouseDown={(e) => handlePanelDragStart(e, panelType)}
      >
        <MdDragHandle size={18} style={{ color: '#02B150' }} />
      </div>
    );
  };

  const renderNoteList = () => (
    <Panel
      ref={listPanelRef}
      bordered
      style={getPanelStyles('list')}
      bodyFill
    >
      {renderDragHandle('list')}
      
      <div style={{ padding: '10px 20px' }}>
        <FlexboxGrid justify="space-between" align="middle">
          <FlexboxGrid.Item colspan={isMobile ? 16 : 16}>
            {/* search note here - enlarged */}
            <InputGroup inside style={{ width: '100%', color: "#02B150" }}>
              <Input 
                placeholder="Tìm kiếm ghi chú"
                color= "#02B150"
                background-color= "#02B150"
                style={{ 
                  width: '100%', 
                  display: 'inline-block', 
                  backgroundColor: '#ccefdc',
                  border: '1px solid #02B150',
                  height: '36px',
                  fontSize: '16px',
                  paddingLeft: '10px'
                }}
                value={searchTerm}
                onChange={handleSearchChange}
                size="md"
              />
              {searchTerm && (
                <InputGroup.Button 
                  onClick={handleClearSearch}
                  style={{ height: '36px' }}
                >
                  <MdClose size={18} />
                </InputGroup.Button>
              )}
            </InputGroup>
          </FlexboxGrid.Item>
          <FlexboxGrid.Item colspan={isMobile ? 8 : 8} style={{ textAlign: 'right' }}>
            <ButtonGroup>
              <IconButton
                appearance="primary"
                color="green"
                circle
                icon={<MdAdd />}
                size="sm"
                onClick={handleAddNote}
              />
              <IconButton
                appearance="subtle"
                circle
                icon={<MdClose />}
                size="sm"
                onClick={handleTogglePanel}
                style={{ marginLeft: '5px', border: '1px solid #02B150', color: '#02B150' }}
              />
            </ButtonGroup>
          </FlexboxGrid.Item>
        </FlexboxGrid>
      </div>
      
      <div style={{
        overflowY: 'auto',
        overflowX: 'hidden',
        flex: 1,
        padding: '0 10px 10px 10px',
        height: isMobile ? "60%" : 'calc(100% - 90px)', // Adjusted for header and drag handle
        maxHeight: isMobile ? '30vh' : '300px', // Adjust to match the new panel height
        msOverflowStyle: 'scrollbar',
        scrollbarWidth: 'thin',
        display: 'block'
      }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Loader content="Loading notes..." />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'red' }}>
            {error}
          </div>
        ) : filteredNotes.length > 0 ? (
          <List hover style={{ overflow: 'visible' }}>
            {filteredNotes.map((note) => (
              <List.Item
                key={note.id}
                style={{ 
                  marginBottom: "10px", 
                  padding: '10px', 
                  cursor: 'pointer', 
                  backgroundColor: "#ccefdc", 
                  borderRadius: "10px", 
                  border: "2px solid #02B150", 
                  textAlign: 'left' // Align content to the left
                }}
                onClick={() => handleNoteClick(note)}
              >
                <FlexboxGrid align="middle">
                  <FlexboxGrid.Item colspan={20}>
                    <div style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontWeight: 'bold',
                      color: "#02B150",
                      textAlign: 'left' // Align title to the left
                    }}>
                      {note.title}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#02B150',
                      textAlign: 'left' // Align date to the left
                    }}>
                      {formatDate(note.created_at || note.createdAt)}
                    </div>
                  </FlexboxGrid.Item>
                  <FlexboxGrid.Item colspan={4} style={{ textAlign: 'right' }}>
                    <Whisper placement="top" trigger="hover" speaker={<Tooltip>Delete</Tooltip>}>
                      <IconButton
                        icon={<MdDelete />}
                        size="xs"
                        color="red"
                        onClick={(e) => handleDeleteNote(note, e)}
                      />
                    </Whisper>
                  </FlexboxGrid.Item>
                </FlexboxGrid>
              </List.Item>
            ))}
          </List>
        ) : notes.length > 0 ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            Không tìm thấy ghi chú
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            Chưa có ghi chú. Hãy tạo ghi chú mới!
          </div>
        )}
      </div>
    </Panel>
  );

  const renderNoteDetail = () => (
    <Panel
      ref={detailPanelRef}
      bordered
      style={getPanelStyles('detail')}
      bodyFill
    >
      {renderDragHandle('detail')}
      
      <div style={{ padding: '10px 20px'}}>
        <FlexboxGrid justify="space-between" align="middle">
          <FlexboxGrid.Item>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                appearance="subtle"
                icon={<MdArrowBack />}
                size="xs"
                onClick={handleBackToList}
              />
              {!isEditing && currentNote ? (
                editField === 'title' ? (
                  <Input
                    ref={titleInputRef}
                    value={formValue.title}
                    onChange={(value) => handleFieldChange(value, 'title')}
                    onBlur={handleSaveNote}
                    onPressEnter={handleSaveNote}
                    style={{ 
                      width: isMobile ? '100%' : '200px', 
                      display: 'inline-block', 
                      marginLeft: '8px',
                      backgroundColor: '#ccefdc',
                      height: '32px',
                      fontSize: '15px'
                    }}
                    size="sm"
                  />
                ) : (
                  <span 
                    style={{color: "#02B150", fontWeight: 'bold', marginLeft: '8px', cursor: 'pointer', fontSize: '16px'}}
                    onClick={() => handleFieldEdit('title')}
                  >
                    {currentNote.title}
                  </span>
                )
              ) : (
                <span style={{color: "#02B150", marginLeft: '8px', fontSize: '16px'}}>Tạo ghi chú</span>
              )}
            </div>
          </FlexboxGrid.Item>
          <FlexboxGrid.Item>
            {isEditing ? (
              <Button
                appearance="primary"
                size="sm"
                color="green"
                onClick={handleCreateNote}
                disabled={isCreatingNote}
              >
                {isCreatingNote ? 'Đang lưu...' : 'Lưu'}
              </Button>
            ) : (
              <IconButton
                appearance="subtle"
                circle
                icon={<MdClose />}
                size="sm"
                onClick={handleTogglePanel}
                style={{ border: '1px solid #02B150', color: '#02B150' }}
              />
            )}
          </FlexboxGrid.Item>
        </FlexboxGrid>
      </div>
      
      {/* Improved content area that always fits modal height */}
      <div style={{ 
        overflowY: 'auto', 
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '8px 10px',
        height: isMobile ? 'calc(60vh - 70px)' : 'calc(100% - 70px)' // Update to match new height
      }}>
        {/* Creating a new note */}
        {isEditing && !currentNote && (
          <Form
            fluid
            model={noteModel}
            formValue={formValue}
            onChange={setFormValue}
            onSubmit={handleFormSubmit}
            style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
          >
            <Form.Group style={{ marginBottom: '10px' }}>
              <Form.Control 
                name="title" 
                value={formValue.title} 
                placeholder="Tiêu đề"
                style={{
                  backgroundColor: '#ccefdc',
                  border: '1px solid #02B150',
                  height: '36px',
                  fontSize: '16px'
                }}
              />
            </Form.Group>
            <Form.Group style={{ flex: 1, display: 'flex', flexDirection: 'column', marginBottom: '0' }}>
              <Form.Control 
                style={{
                  backgroundColor: '#ccefdc',
                  border: '1px solid #02B150',
                  flex: 1,
                  minHeight: '200px',
                  height: '100%',
                  fontSize: '15px'
                }}
                name="content" 
                accepter={Textarea} 
                value={formValue.content}
                placeholder="Nội dung"
              />
            </Form.Group>
          </Form>
        )}

        {/* Viewing/Editing an existing note */}
        {!isEditing && currentNote && (
          <div style={{ padding: '0', height: '100%' }}>
            {editField === 'content' ? (
              <Form style={{ height: '100%' }}>
                <Form.Control
                  accepter={Textarea}
                  componentClass="textarea"
                  ref={contentInputRef}
                  value={formValue.content}
                  onChange={(value) => handleFieldChange(value, 'content')}
                  onBlur={handleSaveNote}
                  style={{ 
                    width: '100%',
                    backgroundColor: '#ccefdc',
                    border: '1px solid #02B150',
                    height: '100%',
                    minHeight: '250px',
                    fontSize: '15px'
                  }}
                />
              </Form>
            ) : (
              <div 
                onClick={() => handleFieldEdit('content')}
                style={{ 
                  fontSize: '15px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  cursor: 'pointer',
                  padding: '10px',
                  border: '1px dashed #02B15080',
                  borderRadius: '4px',
                  height: '100%',
                  overflowY: 'auto',
                  textAlign: 'left', // Align content to the left
                  color: '#000' // Set text color to black
                }}
              >
                {currentNote.content}
                <div style={{ 
                  position: 'absolute', 
                  bottom: '15px', 
                  right: '15px',
                  fontSize: '11px',
                  color: '#888',
                  backgroundColor: '#ccefdc80',
                  padding: '2px 6px',
                  borderRadius: '10px'
                }}>
                  Nhấp để chỉnh sửa
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Panel>
  );

  return (
    <ClientOnly>
      <div
        className="floating-widget"
        ref={widgetRef}
        style={{
          position: isMobile ? 'static' : 'fixed',
          left: isMobile ? 'auto' : '20px',
          bottom: isMobile ? 'auto' : '112px',
          zIndex: isMobile ? 1000 : 1500, // Higher z-index for desktop
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: isMobile ? '100%' : 'auto',
          height: isMobile ? '100%' : 'auto',
        }}
      >
        {/* Adjust icon button for mobile display */}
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
            onClick={handleTogglePanel}
            className="mobile-memo-button"
          >
            <BiEdit size={18} color="#fff" /> {/* Reduced size from 30 to 18 */}
            <span className='item-nav-bottom'>Memo</span>
          </div>
        ) : (
          <IconButton
            appearance="primary"
            circle={false}
            icon={<MdEditNote />}
            onClick={handleTogglePanel}
            className='button-tool notes'
          >
          Memo
          </IconButton>
        )}

        {isOpen && activePanel === 'list' && renderNoteList()}
        {isOpen && activePanel === 'detail' && renderNoteDetail()}
      </div>

      <style jsx global>{`
        .note-panel-drag-handle {
          cursor: grab;
          user-select: none;
        }
        
        .note-panel-drag-handle:active {
          cursor: grabbing;
        }
        
        /* Custom scrollbar styles */
        div::-webkit-scrollbar {
          width: 8px;
          background-color: rgba(2, 177, 80, 0.05);
        }
        
        div::-webkit-scrollbar-thumb {
          background-color: rgba(2, 177, 80, 0.3);
          border-radius: 4px;
        }
        
        div::-webkit-scrollbar-thumb:hover {
          background-color: rgba(2, 177, 80, 0.5);
        }

        .mobile-memo-button {
          padding: 5px;
          transition: all 0.2s ease;
          width: 100%;
          height: 100%;
          font-size: 12px; /* Added smaller font size */
        }
        
        .mobile-memo-button:active {
          opacity: 0.7;
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        @media (max-width: 768px) {
          .rs-panel {
            animation: slideUp 0.3s ease-out;
          }
          
          /* Force panel to stay above bottom nav */
          .rs-panel {
            z-index: 1100 !important;
          }
        }
      `}</style>
    </ClientOnly>
  );
};

export default FloatingNoteWidget;
