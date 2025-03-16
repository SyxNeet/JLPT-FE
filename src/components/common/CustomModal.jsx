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
      style={{ textAlign: "center"}}
    >
      {title && (
        <Modal.Title style={{whiteSpace: "unset"}}>
          <span style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "rgba(0, 0, 0, 1)"
        }}>{title}</span>
        </Modal.Title>
      )}
      <Modal.Body
        style={{
          backgroundColor: "#ccefdc",
        }}
      >
        <span style={{
          fontSize: "24px",
          fontWeight: "400",
          color: "rgba(0, 0, 0, 1)"
        }}>{content || children}</span>
      </Modal.Body>
      <Modal.Footer
        className="d-flex justify-content-between"
        style={{ backgroundColor: "#ccefdc", border: "none" }}
      >
        <Button
          onClick={handleCancel}
          appearance="subtle"
          style={{
            backgroundColor: "#ccefdc",
            border: "2px solid #02B150",
            color: "rgba(0, 177, 79, 1)",
            borderRadius: "15px",
            width: "200px",
            height: "50px",
          }}
        >
          <span
            style={{
              fontSize: "24px",
              fontWeight: "700",
            }}
          >
            {cancelText}
          </span>
        </Button>
        <Button
          onClick={handleOk}
          appearance="primary"
          style={{
            background: "rgba(255, 57, 57, 1)",
            color: "white",
            borderRadius: "15px",
            width: "200px",
            height: "50px",
          }}
        >
          <span
            style={{
              fontSize: "24px",
              fontWeight: "700",
            }}
          >
            {okText}
          </span>
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default CustomModal;
