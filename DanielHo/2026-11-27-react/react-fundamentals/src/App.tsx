import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/* =========================
   TYPES
========================= */

type User = {
  id: number;
  name: string;
};

type CardProps = {
  title: string;
  children: ReactNode;
};

type UserListProps = {
  users: User[];
  onDelete: (id: number) => void;
};

/* =========================
   CHILDREN EXAMPLE
========================= */

function Card({
  title,
  children,
}: CardProps) {
  return (
    <div
      style={{
        border: "1px solid gray",
        padding: "1rem",
        marginBottom: "1rem",
        borderRadius: "8px",
      }}
    >
      <h2>{title}</h2>

      {children}
    </div>
  );
}

/* =========================
   DATA FLOW EXAMPLE
========================= */

function UserList({
  users,
  onDelete,
}: UserListProps) {
  console.log("UserList rendered");

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          {user.name}

          <button
            onClick={() => onDelete(user.id)}
            style={{ marginLeft: "10px" }}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

/* =========================
   MAIN PAGE
========================= */

export default function ReactConceptsPage() {
  /* =========================
     useState
     State Management
  ========================= */

  const [name, setName] =
    useState<string>("");

  const [count, setCount] =
    useState<number>(0);

  const [users, setUsers] =
    useState<User[]>([
      { id: 1, name: "John" },
      { id: 2, name: "Jane" },
      { id: 3, name: "Mike" },
    ]);

  /* =========================
     useRef
  ========================= */

  const inputRef =
    useRef<HTMLInputElement>(null);

  /* =========================
     useEffect
     Dependency Array
  ========================= */

  useEffect(() => {
    console.log(
      "Component Mounted"
    );

    const timer = setInterval(() => {
      console.log("Timer running");
    }, 1000);

    /* =========================
       Cleanup Function
    ========================= */

    return () => {
      clearInterval(timer);
      console.log(
        "Cleanup Executed"
      );
    };
  }, []);

  /* =========================
     useEffect Dependency
  ========================= */

  useEffect(() => {
    console.log(
      "Count changed:",
      count
    );
  }, [count]);

  /* =========================
     useCallback
  ========================= */

  const deleteUser =
    useCallback((id: number) => {
      setUsers((prev) =>
        prev.filter(
          (user) => user.id !== id
        )
      );
    }, []);

  /* =========================
     useMemo
  ========================= */

  const totalUsers = useMemo(() => {
    console.log(
      "Calculating total users..."
    );

    return users.length;
  }, [users]);

  /* =========================
     FUNCTIONS
  ========================= */

  const addUser = () => {
    if (!name.trim()) return;

    const newUser: User = {
      id: Date.now(),
      name,
    };

    setUsers((prev) => [
      ...prev,
      newUser,
    ]);

    setName("");

    inputRef.current?.focus();
  };

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "0 auto",
        padding: "20px",
        fontFamily: "Arial",
      }}
    >
      <h1>
        React + TypeScript Concepts
      </h1>

      {/* =========================
          1. Children
      ========================= */}

      <Card title="Children">
        <p>
          All these cards are children props.<br />
          They are all using the Card prop.
        </p>
      </Card>

      {/* =========================
          2. Inputs
      ========================= */}

      <Card title="Inputs">
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter user name"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        <button
          onClick={addUser}
          style={{ marginLeft: "10px" }}
        >
          Add User
        </button>

        <p>Current Input: {name}</p>
      </Card>

      {/* =========================
          3. useState
      ========================= */}

      <Card title="useState">
        <p>Count: {count}</p>

        <button
          onClick={() =>
            setCount((c) => c + 1)
          }
        >
          Increment
        </button>
      </Card>

      {/* =========================
          4. Data Flow
          5. Keys
      ========================= */}

      <Card title="Data Flow + Keys">
        <p>
          Parent component owns the
          users state.
        </p>

        <p>
          Parent passes users to child
          via props.
        </p>

        <p>
          Child renders list items using
          keys.
        </p>

        <UserList
          users={users}
          onDelete={deleteUser}
        />
      </Card>

      {/* =========================
          6. useMemo
      ========================= */}

      <Card title="useMemo">
        <p>Total Users: {totalUsers}</p>
      </Card>

      {/* =========================
          7. useRef
      ========================= */}

      <Card title="useRef">
        <button
          onClick={() =>
            inputRef.current?.focus()
          }
        >
          Focus Input
        </button>
      </Card>

      {/* =========================
          Explanation
      ========================= */}

      <Card title="What is Happening?">
        <ul>
          <li>
            <b>Data Flow:</b> Parent →
            Child via props.
          </li>

          <li>
            <b>State Management:</b>
            users, count, and name are
            stored in state.
          </li>

          <li>
            <b>Inputs:</b> Controlled
            using value and onChange.
          </li>

          <li>
            <b>Children:</b> Content
            passed between component
            tags.
          </li>

          <li>
            <b>Keys:</b> Each user uses
            key={"{user.id}"}.
          </li>

          <li>
            <b>useState:</b> Stores
            reactive data.
          </li>

          <li>
            <b>useEffect:</b> Runs side
            effects after rendering.
          </li>

          <li>
            <b>Cleanup:</b> Clears the
            timer when component
            unmounts.
          </li>

          <li>
            <b>useRef:</b> Maintains
            mutable values without
            re-rendering.
          </li>

          <li>
            <b>useCallback:</b> Memoizes
            functions.
          </li>

          <li>
            <b>useMemo:</b> Memoizes
            calculated values.
          </li>
        </ul>
      </Card>
    </div>
  );
}