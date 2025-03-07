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
  InputGroup
} from 'rsuite';
import { MdAdd, MdEditNote, MdEdit, MdDelete, MdClose, MdVisibility, MdArrowBack, MdSearch } from 'react-icons/md';
import noteService from '@/services/noteService';
import ClientOnly from '@/components/ClientOnly';
const { StringType } = Schema.Types;
const Textarea = React.forwardRef((props, ref) => <Input {...props} as="textarea" ref={ref} />);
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
  const [searchTerm, setSearchTerm] = useState('');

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
          setCurrentNote({ ...currentNote, ...formValue });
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

  const renderNoteList = () => (
    <Panel
      bordered
      style={{
        
        position: 'absolute',
        bottom: '60px',
        left: 0,
        width: '380px',
        height: '400px',
        backgroundColor: '#ccefdc',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column'
      }}
      header={
        <FlexboxGrid justify="space-between" align="middle" className="drag-handle">
          
          <FlexboxGrid.Item colspan={16}>
            {/* search note here*/}
            <InputGroup inside style={{ width: '100%', color: "#02B150"}}>
              <InputGroup.Addon>
                <MdSearch />
              </InputGroup.Addon>
              <Input 
                placeholder="Tìm kiếm ghi chú"
                color= "#02B150"
                background-color= "#02B150"
                style={{ color: "#02B150"}}
                value={searchTerm}
                onChange={handleSearchChange}
                size="sm"
              />
              {searchTerm && (
                <InputGroup.Button onClick={handleClearSearch}>
                  <MdClose />
                </InputGroup.Button>
              )}
            </InputGroup>
          </FlexboxGrid.Item>
          <FlexboxGrid.Item colspan={8} style={{ textAlign: 'right' }}>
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
        ) : filteredNotes.length > 0 ? (
          <List hover>
            {filteredNotes.map((note) => (
              <List.Item
                key={note.id}
                style={{ marginBottom: "10px", padding: '10px', cursor: 'pointer' , backgroundColor: "#ccefdc", borderRadius: "10px", border: "2px solid #02B150"}}
                onClick={() => handleNoteClick(note)}
              >
                <FlexboxGrid align="middle">
                  <FlexboxGrid.Item colspan={20}>
                    <div style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontWeight: 'bold',
                      color: "#02B150"
                    }}>
                      {note.title}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#02B150',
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
      bordered
      style={{
        position: 'absolute',
        bottom: '60px',
        left: 0,
        width: '380px',
        height: '400px',
        backgroundColor: '#ccefdc',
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
            <span style={{color: "#02B150"}}>{currentNote ? (isEditing ? 'Sửa ghi chú' : currentNote.title) : 'Tạo ghi chú'}</span>
          </FlexboxGrid.Item>
          <FlexboxGrid.Item>
            {!isEditing && currentNote && (

              <IconButton
              appearance="primary"
              color="green"
              circle
              icon={<MdEdit />}
              size="xs"
              onClick={handleEditNote}
              />
            )}
            {isEditing && (
              <Button
                appearance="primary"
                size="xs"
                color="green"
                onClick={currentNote ? handleUpdateNote : handleCreateNote}
              >
                {currentNote ? 'Lưu' : 'Lưu'}
              </Button>
            )}
          </FlexboxGrid.Item>
        </FlexboxGrid>
      }
    >
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {/*  VIEW */}
        {!isEditing && currentNote && (
          <div style={{ marginBottom: '10px', fontSize: '12px', color: '#666' }}>
              {currentNote.content}
          </div>
        )}


        {/* EDITING */}
        {isEditing && (
          <Form
            fluid
            model={isEditing ? noteModel : null}
            formValue={formValue}
            onChange={isEditing ? setFormValue : undefined}
            readOnly={!isEditing}
          >
            <Form.Group>
              <Form.ControlLabel style={{color: "#02B150"}}>Tiêu đề</Form.ControlLabel>
              <Form.Control name="title" value={formValue.title} />
            </Form.Group>
            <Form.Group>
              <Form.ControlLabel style={{color: "#02B150"}}>Nội dung</Form.ControlLabel>
              <Form.Control rows={8} name="content" accepter={Textarea} value={formValue.content} />
            </Form.Group>
          </Form>
        )}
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
          color="yellow"
          circle
          icon={<MdEditNote />}
          style={{width: "50px", height: "50px"}}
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
