use serde::Serialize;
use sqlx::SqlitePool;

#[derive(Serialize, sqlx::FromRow)]
pub struct Video {
    pub id: String,
    pub title: String,
    pub description: String,
    pub filename: String,
    pub created_at: String,
}

pub async fn init_db() -> SqlitePool {
    let pool = SqlitePool::connect("sqlite:rusttube.db?mode=rwc")
        .await
        .expect("Failed to connect to SQLite");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS videos (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            filename TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
        "#,
    )
    .execute(&pool)
    .await
    .expect("Failed to create videos table");

    pool
}