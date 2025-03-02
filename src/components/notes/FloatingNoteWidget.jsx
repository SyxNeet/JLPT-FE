import React, { useState, useEffect } from 'react';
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
  const [activePanel, setActivePanel] = useState('list'); // 'list', 'view', 'edit', 'create'
  const [currentNote, setCurrentNote] = useState(null);
  const [formValue, setFormValue] = useState({
    title: '',
    content: ''
  });
  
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
    setActivePanel('create');
  };
  
  const handleEditNote = (note) => {
    setFormValue({ title: note.title, content: note.content });
    setCurrentNote(note);
    setActivePanel('edit');
  };
  
  const handleViewNote = (note) => {
    setFormValue({ 
      title: note.title || '', 
      content: note.content || '' 
    });
    setCurrentNote(note);
    setActivePanel('view');
  };
  
  const handleBackToList = () => {
    setActivePanel('list');
  };
  
  const handleDeleteNote = async (noteToDelete) => {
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
          // Reset form and go back to list view
          setFormValue({ title: '', content: '' });
          setActivePanel('list');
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

  const renderNoteList = () => (
    <Panel 
      bordered 
      style={{
        position: 'absolute',
        bottom: '60px',
        left: 0,
        width: '380px',
        height: '400px',  // Set fixed height
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column'  // Use flexbox layout
      }}
      header={
        <FlexboxGrid justify="space-between" align="middle">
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
        padding: '0 0 10px 0' // Add padding to bottom for better scrolling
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
              <List.Item key={note.id} style={{padding: '10px'}}>
                <FlexboxGrid align="middle">
                  <FlexboxGrid.Item colspan={16}>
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
                  <FlexboxGrid.Item colspan={8} style={{textAlign: 'right'}}>
                    <Whisper placement="top" trigger="hover" speaker={<Tooltip>View</Tooltip>}>
                      <IconButton 
                        icon={<MdVisibility />} 
                        size="xs" 
                        style={{marginRight: '4px'}}
                        onClick={() => handleViewNote(note)}
                      />
                    </Whisper>
                    <Whisper placement="top" trigger="hover" speaker={<Tooltip>Edit</Tooltip>}>
                      <IconButton 
                        icon={<MdEdit />} 
                        size="xs" 
                        style={{marginRight: '4px'}}
                        onClick={() => handleEditNote(note)}
                      />
                    </Whisper>
                    <Whisper placement="top" trigger="hover" speaker={<Tooltip>Delete</Tooltip>}>
                      <IconButton 
                        icon={<MdDelete />} 
                        size="xs" 
                        color="red" 
                        onClick={() => handleDeleteNote(note)}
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
  
  const renderNoteForm = (isReadOnly = false) => (
    <Panel 
      bordered 
      style={{
        position: 'absolute',
        bottom: '60px',
        left: '400px',
        width: '350px',
        height: '400px',  // Set fixed height
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 999,
        display: 'flex',
        flexDirection: 'column'  // Use flexbox layout
      }}
      header={
        <FlexboxGrid justify="space-between" align="middle">
          <FlexboxGrid.Item>
            <IconButton 
              appearance="subtle" 
              icon={<MdArrowBack />} 
              size="xs"
              onClick={handleBackToList}
            />
            {isReadOnly ? 'View Note' : activePanel === 'create' ? 'Create Note' : 'Edit Note'}
          </FlexboxGrid.Item>
          {!isReadOnly && (
            <FlexboxGrid.Item>
              <Button 
                appearance="primary" 
                size="xs"
                color="green" 
                onClick={activePanel === 'create' ? handleCreateNote : handleUpdateNote}
              >
                {activePanel === 'create' ? 'Save' : 'Update'}
              </Button>
            </FlexboxGrid.Item>
          )}
        </FlexboxGrid>
      }
    >
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <Form 
          fluid
          model={!isReadOnly ? noteModel : null}
          formValue={formValue}
          onChange={!isReadOnly ? setFormValue : undefined}
          readOnly={isReadOnly}
        >
          {isReadOnly && currentNote && (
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
            <Form.Control 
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
      <div className="floating-widget">
        <IconButton 
          appearance="primary" 
          color="green" 
          circle 
          icon={<MdNotes />} 
          size="lg"
          onClick={handleTogglePanel}
        />
        
        {isOpen && renderNoteList()}
        
        {isOpen && activePanel === 'view' && renderNoteForm(true)}
        {isOpen && (activePanel === 'edit' || activePanel === 'create') && renderNoteForm(false)}
      </div>
    </ClientOnly>
  );
};

export default FloatingNoteWidget;
