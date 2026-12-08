"use client";

export default function ProfileError({ error, reset }) {
  return (
    <div className="container" style={{ padding: "40px 0" }}>
      <p>Ошибка загрузки профиля: {error?.message}</p>
      <button type="button" onClick={reset}>Повторить</button>
    </div>
  );
}
