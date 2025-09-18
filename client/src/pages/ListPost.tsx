import axios from "axios";
import { useEffect, useState } from "react";
import { Button, Form, Modal, Table, Badge } from "react-bootstrap";

interface Post {
  id: number;
  title: string;
  image: string;
  date: string;
  status: boolean; // true = đã chặn, false = đang hoạt động
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState<Omit<Post, "id">>({
    title: "",
    image: "",
    date: "",
    status: false,
    content: "",
  });

  const [keyword, setKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");

  const getAllPost = async () => {
    const result = await axios.get<Post[]>("http://localhost:8080/posts");
    setPosts(result.data);
  };

  useEffect(() => {
    getAllPost();
  }, []);

  const handleClose = () => {
    setShow(false);
    setEditId(null);
    setForm({ title: "", image: "", date: "", status: false, content: "" });
  };

  const handleShow = () => setShow(true);

  const handleSave = async () => {
    if (editId === null) {
      const newPost = { ...form, date: new Date().toLocaleDateString() };
      await axios.post("http://localhost:8080/posts", newPost);
    } else {
      await axios.put(`http://localhost:8080/posts/${editId}`, {
        ...form,
        date: new Date().toLocaleDateString(),
      });
    }
    await getAllPost();
    handleClose();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Bạn có chắc muốn xóa?")) {
      await axios.delete(`http://localhost:8080/posts/${id}`);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleEdit = (post: Post) => {
    setEditId(post.id);
    setForm({
      title: post.title,
      image: post.image,
      date: post.date,
      status: post.status,
      content: post.content,
    });
    setShow(true);
  };

  const handleToggleStatus = async (post: Post) => {
    const updated = { ...post, status: !post.status };
    await axios.put(`http://localhost:8080/posts/${post.id}`, updated);
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, status: !p.status } : p))
    );
  };

  const filteredPosts = posts.filter((p) => {
    const matchKeyword = p.title.toLowerCase().includes(keyword.toLowerCase());
    const matchStatus =
      filterStatus === "all"
        ? true
        : filterStatus === "active"
        ? !p.status
        : p.status;
    return matchKeyword && matchStatus;
  });

  return (
    <div className="container mt-4">
      <h1 className="mb-4 text-center">Danh sách bài viết</h1>

      <div className="d-flex gap-3 mb-3">
        <Form.Control
          placeholder="Tìm kiếm theo tiêu đề"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ maxWidth: 250 }}
        />

        <Form.Select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as "all" | "active" | "inactive")
          }
          style={{ maxWidth: 200 }}
        >
          <option value="all">Tất cả</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Đã chặn</option>
        </Form.Select>

        <Button variant="primary" onClick={handleShow}>
          Thêm Bài Viết
        </Button>
      </div>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editId ? "Sửa bài viết" : "Thêm bài viết"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tiêu đề</Form.Label>
              <Form.Control
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Hình ảnh</Form.Label>
              <Form.Control
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </Form.Group>
            <Form.Check
              type="checkbox"
              label="Đã chặn"
              checked={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.checked })}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editId ? "Cập nhật" : "Thêm"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover className="text-center align-middle">
        <thead className="table-dark">
          <tr>
            <th>STT</th>
            <th>Tiêu đề</th>
            <th>Hình Ảnh</th>
            <th>Ngày Viết</th>
            <th>Trạng Thái</th>
            <th>Nội Dung</th>
            <th>Chức Năng</th>
          </tr>
        </thead>
        <tbody>
          {filteredPosts.map((p, i) => (
            <tr key={p.id}>
              <td>{i + 1}</td>
              <td>{p.title}</td>
              <td>
                <img
                  src={p.image}
                  alt={p.title}
                  style={{ width: 80, height: 60, objectFit: "cover" }}
                />
              </td>
              <td>{p.date}</td>
              <td>
                {p.status ? (
                  <Badge bg="danger" className="p-2">
                    Đã chặn
                  </Badge>
                ) : (
                  <Badge bg="success" className="p-2">
                    Đang hoạt động
                  </Badge>
                )}
              </td>
              <td>{p.content}</td>
              <td>
                <Button
                  size="sm"
                  variant={p.status ? "success" : "warning"}
                  onClick={() => handleToggleStatus(p)}
                >
                  {p.status ? "Bỏ chặn" : "Chặn"}
                </Button>{" "}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleEdit(p)}
                >
                  Sửa
                </Button>{" "}
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(p.id)}
                >
                  Xóa
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
