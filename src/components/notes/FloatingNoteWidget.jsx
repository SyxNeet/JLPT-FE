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
  Textarea,
  Divider
} from 'rsuite';
import { MdAdd, MdNotes, MdEdit, MdDelete, MdClose, MdVisibility, MdArrowBack } from 'react-icons/md';
import noteService from '@/services/noteService';
import ClientOnly from '@/components/ClientOnly';
const { StringType } = Schema.Types;

const noteModel = Schema.Model({
  title: StringType().isRequired('Title is required'),
  content: StringType().isRequired('Content is required')
});

const FloatingNoteWidget = () => {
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
  const [isEditing, setIsEditing] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: window.innerHeight - 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const widgetRef = useRef(null);
  
  // Load position from localStorage on mount
  useEffect(() => {
    const savedPosition = localStorage.getItem('noteWidgetPosition');
    if (savedPosition) {
      try {
        setPosition(JSON.parse(savedPosition));
      } catch (e) {
        console.error('Failed to parse saved position', e);
      }
    }
  }, []);
  
  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target) && isOpen) {
        setIsOpen(false);
        setActivePanel('list');
        setIsEditing(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);
  
  // Load notes from API on component mount
  useEffect(() => {
    if (isOpen) {
      fetchNotes();
    }
  }, [isOpen]);
  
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
    setFormValue({ title: '', content: '' });
    setCurrentNote(null);
    setActivePanel('detail');
    setIsEditing(true);
  };
  
  const handleNoteClick = (note) => {
    setFormValue({ title: note.title || '', content: note.content || '' });
    setCurrentNote(note);
    setActivePanel('detail');
    setIsEditing(false);
  };
  
  const handleEditNote = () => {
    setIsEditing(true);
  };
  
  const handleBackToList = () => {
    setActivePanel('list');
    setIsEditing(false);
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
  
  const handleCreateNote = async () => {
    try {
      if (formValue.title && formValue.content) {
        const newNote = await noteService.createNote({
          title: formValue.title,
          content: formValue.content
        });
        
        if (newNote) {
          // Refresh the notes list
          fetchNotes();
          // Reset form and go back to list view
          setFormValue({ title: '', content: '' });
          setActivePanel('list');
          setIsEditing(false);
        }
      }
    } catch (err) {
      setError('Failed to create note. Please try again later.');
      console.error(err);
    }
  };
  
  const handleUpdateNote = async () => {
    try {
      if (currentNote && currentNote.id && formValue.title && formValue.content) {
        const updatedNote = await noteService.updateNote(currentNote.id, {
          title: formValue.title,
          content: formValue.content
        });
        
        if (updatedNote) {
          // Refresh the notes list
          fetchNotes();
          // Update current note and keep in view mode
          setCurrentNote({...currentNote, ...formValue});
          setIsEditing(false);
        }
      }
    } catch (err) {
      setError('Failed to update note. Please try again later.');
      console.error(err);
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
  
  // Drag handlers
  const handleMouseDown = (e) => {
    if (e.target.closest('.drag-handle')) {
      setIsDragging(true);
      // Calculate the offset between mouse position and widget top-left corner
      const rect = widgetRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };
  
  const handleMouseMove = (e) => {
    if (isDragging) {
      const newPosition = {
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      };
      
      // Keep widget within viewport bounds
      newPosition.x = Math.max(0, Math.min(window.innerWidth - 80, newPosition.x));
      newPosition.y = Math.max(0, Math.min(window.innerHeight - 80, newPosition.y));
      
      setPosition(newPosition);
    }
  };
  
  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      // Save position to localStorage
      localStorage.setItem('noteWidgetPosition', JSON.stringify(position));
    }
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    }
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const renderNoteList = () => (
    <Panel 
      bordered 
      style={{
        position: 'absolute',
        bottom: '60px',
        left: 0,
        width: '380px',
        height: '400px',
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column'
      }}
      header={
        <FlexboxGrid justify="space-between" align="middle" className="drag-handle">
          <FlexboxGrid.Item>My Notes</FlexboxGrid.Item>
          <FlexboxGrid.Item>
            <IconButton 
              appearance="primary" 
              color="green" 
              circle 
              icon={<MdAdd />} 
              size="xs"
              onClick={handleAddNote}
            />
          </FlexboxGrid.Item>
        </FlexboxGrid>
      }
    >
      <div style={{ 
        overflowY: 'auto', 
        flex: 1,
        padding: '0 0 10px 0'
      }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Loader content="Loading notes..." />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'red' }}>
            {error}
          </div>
        ) : notes.length > 0 ? (
          <List hover>
            {notes.map((note) => (
              <List.Item 
                key={note.id} 
                style={{padding: '10px', cursor: 'pointer'}}
                onClick={() => handleNoteClick(note)}
              >
                <FlexboxGrid align="middle">
                  <FlexboxGrid.Item colspan={20}>
                    <div style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontWeight: 'bold'
                    }}>
                      {note.title}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#666'
                    }}>
                      {formatDate(note.created_at || note.createdAt)}
                    </div>
                  </FlexboxGrid.Item>
                  <FlexboxGrid.Item colspan={4} style={{textAlign: 'right'}}>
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
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            No notes yet. Click the + button to add your first note!
          </div>
        )}
      </div>
    </Panel>
  );
  
  const renderNoteDetail = () => (
    <Panel 
      bordered 
      style={{
        position: 'absolute',
        bottom: '60px',
        left: 0,
        width: '380px',
        height: '400px',
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column'
      }}
      header={
        <FlexboxGrid justify="space-between" align="middle" className="drag-handle">
          <FlexboxGrid.Item>
            <IconButton 
              appearance="subtle" 
              icon={<MdArrowBack />} 
              size="xs"
              onClick={handleBackToList}
            />
            {currentNote ? (isEditing ? 'Edit Note' : 'View Note') : 'Create Note'}
          </FlexboxGrid.Item>
          <FlexboxGrid.Item>
            {!isEditing && currentNote && (
              <Button 
                appearance="primary" 
                size="xs"
                onClick={handleEditNote}
                style={{marginRight: '8px'}}
              >
                Edit
              </Button>
            )}
            {isEditing && (
              <Button 
                appearance="primary" 
                size="xs"
                color="green" 
                onClick={currentNote ? handleUpdateNote : handleCreateNote}
              >
                {currentNote ? 'Update' : 'Save'}
              </Button>
            )}
          </FlexboxGrid.Item>
        </FlexboxGrid>
      }
    >
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <Form 
          fluid
          model={isEditing ? noteModel : null}
          formValue={formValue}
          onChange={isEditing ? setFormValue : undefined}
          readOnly={!isEditing}
        >
          {!isEditing && currentNote && (
            <div style={{marginBottom: '10px', fontSize: '12px', color: '#666'}}>
              Created: {formatDate(currentNote.created_at || currentNote.createdAt)}
            </div>
          )}
          <Form.Group>
            <Form.ControlLabel>Title</Form.ControlLabel>
            <Form.Control name="title" value={formValue.title} />
          </Form.Group>
          <Form.Group>
            <Form.ControlLabel>Content</Form.ControlLabel>
            <Textarea
              name="content" 
              rows={10} 
              accepter={Input} 
              componentClass="textarea"
              value={formValue.content}
            />
          </Form.Group>
        </Form>
      </div>
    </Panel>
  );
  
  return (
    <ClientOnly>
      <div 
        className="floating-widget" 
        ref={widgetRef}
        onMouseDown={handleMouseDown}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          zIndex: 1000,
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
      >
        <IconButton 
          appearance="primary" 
          color="green" 
          circle 
          icon={<MdNotes />} 
          size="lg"
          onClick={handleTogglePanel}
          className="drag-handle"
        />
        
        {isOpen && activePanel === 'list' && renderNoteList()}
        {isOpen && activePanel === 'detail' && renderNoteDetail()}
      </div>
    </ClientOnly>
  );
};

export default FloatingNoteWidget;
