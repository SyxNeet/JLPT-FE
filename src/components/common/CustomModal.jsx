import React from "react";
import { Button, Modal } from "rsuite";
import { useRouter } from 'next/router';
import { useDispatch } from "react-redux";
import { logout } from "@/redux/auth/authThunk";

function CustomModal({
  isShow = false,
  children,
  title,
  content,
  isExit = false,
  isLogout = false,
  okExit = "Rời khỏi",
  cancelExit = "Tiếp tục",
  okText = "Chắc chắn",
  cancelText = "Quay lại",
  backdrop = true,
  handleCancel = () => {},
  handleOk = () => {},
}) {
  const router = useRouter();
  const dispatch = useDispatch();

  const handleExit = () => {
    router.push('/courses');
  };

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = "/";
  }

  return (
    <Modal
      className="custom-modal d-flex align-items-center justify-content-center"
      open={isShow}
      onClose={handleCancel}
      backdrop={backdrop}
      size="xs"
      style={{ textAlign: "center" }}
    >
      {title && (
        <Modal.Title style={{ whiteSpace: "unset" }}>
          <span
            className="title-model"
          >
            {title}
          </span>
        </Modal.Title>
      )}
      <Modal.Body
        style={{
          backgroundColor: "#ccefdc",
        }}
      >
        <span
          className="content-model"
        >
          {content || children}
        </span>
      </Modal.Body>
      <Modal.Footer
        className="d-flex justify-content-between"
        style={{ backgroundColor: "#ccefdc", border: "none" }}
      >
        <Button
          onClick={isExit ? handleExit : handleCancel}
          appearance="subtle"
          className="btn-model-1"
        >
          <span
            className="text-btn-model-1"
          >
            {isExit ? okExit : cancelText}
          </span>
        </Button>
        <Button
          onClick={isExit ? handleCancel : isLogout ? handleLogout : handleOk}
          appearance="primary"
          className="btn-model-2"
        >
          <span
            className="text-btn-model-2"
          >
            {isExit ? cancelExit : okText}
          </span>
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default CustomModal;
