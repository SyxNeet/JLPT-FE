import React from "react";
import { Button, Modal } from "rsuite";

function CustomModal({
  isShow = false,
  children,
  title,
  content,
  okText = "Chắc chắn",
  cancelText = "Quay lại",
  backdrop = true,
  handleCancel = () => {},
  handleOk = () => {},
}) {
  return (
    <Modal 
      className="custom-modal"
      open={isShow} 
      onClose={handleCancel} 
      backdrop={backdrop} 
      size="xs"
      style={{ textAlign: 'center' }}
    >
      {title && (

          <Modal.Title><b>{title}</b></Modal.Title>
      )}
      <Modal.Body style={{ backgroundColor: '#ccefdc' }}>
        {content || children}
      </Modal.Body>
      <Modal.Footer 
        className="d-flex justify-content-between" 
        style={{ backgroundColor: '#ccefdc', border: 'none' }}
      >
        <Button 
          onClick={handleCancel} 
          appearance="subtle"
          style={{
            backgroundColor: '#ccefdc',
            border: '2px solid #02B150',
            color: '#02B150',
            fontWeight: 'bold',
            borderRadius: "20px"
          }}
        >
          {cancelText}
        </Button>
        <Button 
          onClick={handleOk} 
          appearance="primary"
          color="red"
          style={{
            backgroundColor: '#d32f2f',
            color: 'white',
            fontWeight: 'bold',
            borderRadius: "20px"
          }}
        >
          {okText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default CustomModal;
