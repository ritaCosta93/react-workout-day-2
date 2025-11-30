import { useEffect, useState } from 'react';
import './App.css';
import axios from 'axios';
import { createPortal } from 'react-dom';

type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
};

const App = () => {
  const apiURL = 'https://jsonplaceholder.typicode.com/users';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [userName, setName] = useState('');
  const [userUsername, setUsername] = useState('');
  const [userEmail, setEmail] = useState('');
  const [userPhone, setPhone] = useState('');

  const inputsClass = 'border border-blue rounded-sm';

  useEffect(() => {
    setLoading(true);

    axios
      .get<User[]>(apiURL)
      .then(({ data }) => {
        setUsers(data);
        setError(null);
      })
      .catch(() => {
        setError('Erro ao carregar utilizadores');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const isFormValid =
    userName.trim() &&
    userUsername.trim() &&
    userEmail.trim() &&
    userPhone.trim();

  const cleanForm = () => {
    setName('');
    setUsername('');
    setEmail('');
    setPhone('');
  };

  const addUser = () => {
    if (!isFormValid) return;

    const newUser: User = {
      id: crypto.randomUUID(),
      name: userName,
      username: userUsername,
      email: userEmail,
      phone: userPhone,
    };

    setUsers((prev) => [...prev, newUser]);
    cleanForm();
  };

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setPhone(user.phone);
  };

  const saveEdit = () => {
    if (!editingId || !isFormValid) return;

    setUsers((prev) =>
      prev.map((user) =>
        user.id === editingId
          ? {
              ...user,
              name: userName,
              username: userUsername,
              email: userEmail,
              phone: userPhone,
            }
          : user,
      ),
    );

    setEditingId(null);
    cleanForm();
  };

  const deleteUser = (userId: string) => {
    if (!window.confirm('Tem a certeza que deseja remover?')) return;
    setUsers((prev) => prev.filter((user) => user.id !== userId));
  };

  return (
    <div className="flex flex-col gap-2 p-4">
      <h1 className="text-2xl">Users List</h1>

      {error && <div className="text-red-700">{error}</div>}

      {users.map((user) => (
        <div key={user.id} className="flex flex-row gap-2 items-center">
          <span>{user.name}</span>

          <button
            type="button"
            className="bg-amber-400 p-1 rounded-lg"
            onClick={() => startEdit(user)}
          >
            Edit
          </button>

          <button
            type="button"
            className="bg-red-700 p-1 rounded-lg"
            onClick={() => deleteUser(user.id)}
          >
            Delete
          </button>
        </div>
      ))}

      <h2 className="mt-4">{editingId ? 'Edit user' : 'Add user'}</h2>

      <form className="flex flex-col gap-2 w-1/2">
        <input
          className={inputsClass}
          placeholder="Name"
          value={userName}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className={inputsClass}
          placeholder="Username"
          value={userUsername}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className={inputsClass}
          placeholder="Email"
          value={userEmail}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={inputsClass}
          placeholder="Phone"
          value={userPhone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <button
          type="button"
          disabled={!isFormValid}
          className="p-2 bg-blue-800 rounded-sm text-white"
          onClick={editingId ? saveEdit : addUser}
        >
          {editingId ? 'Save' : 'Add user'}
        </button>
      </form>

      {loading &&
        createPortal(
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center text-white text-xl">
            Loading...
          </div>,
          document.body,
        )}
    </div>
  );
};

export default App;
