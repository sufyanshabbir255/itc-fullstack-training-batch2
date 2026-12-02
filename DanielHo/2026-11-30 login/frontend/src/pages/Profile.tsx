import {
  useEffect,
  useState,
} from "react";

export default function Profile() {
  const [user, setUser] =
    useState<any>(null);

  useEffect(() => {
    async function getProfile() {
      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await fetch(
          "http://localhost:8000/auth/me",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      const data =
        await response.json();

      setUser(data);
    }

    getProfile();
  }, []);

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <h1>Profile</h1>

      <p>
        Username:
        {" "}
        {user.username}
      </p>

      <p>
        Email:
        {" "}
        {user.email}
      </p>
    </div>
  );
}