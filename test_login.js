

async function testLogin() {
  try {
    const res = await fetch("https://online-quiz-app-mern.vercel.app/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "faculty@example.com", password: "password123" }) // Dummy data
    });
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Data:", data);
  } catch (err) {
    console.error("Fetch Error:", err);
  }
}

testLogin();
