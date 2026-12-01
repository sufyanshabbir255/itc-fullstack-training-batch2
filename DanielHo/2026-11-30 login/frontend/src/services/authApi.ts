const API =
  "http://localhost:8000";

export async function loginUser(
  email: string,
  password: string
) {
  const response = await fetch(
    `${API}/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Invalid credentials"
    );
  }

  return response.json();
}