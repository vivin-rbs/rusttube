use axum::{
    extract::{Multipart, State},
    http::StatusCode,
    Json,
};
use sqlx::SqlitePool;
use tokio::{fs::File, io::AsyncWriteExt};
use uuid::Uuid;

use crate::db::Video;

pub async fn list_videos(
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Video>>, StatusCode> {
    let videos = sqlx::query_as::<_, Video>(
        "SELECT id, title, description, filename, created_at FROM videos ORDER BY created_at DESC",
    )
    .fetch_all(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(videos))
}

pub async fn upload_video(
    State(pool): State<SqlitePool>,
    mut multipart: Multipart,
) -> Result<Json<Video>, (StatusCode, String)> {
    let id = Uuid::new_v4().to_string();
    let mut title = String::new();
    let mut description = String::new();
    let mut filename = String::new();

    while let Some(mut field) = multipart
        .next_field()
        .await
        .map_err(|e| (StatusCode::BAD_REQUEST, e.to_string()))?
    {
        let name = field.name().unwrap_or("").to_string();

        match name.as_str() {
            "title" => {
                title = field
                    .text()
                    .await
                    .map_err(|e| (StatusCode::BAD_REQUEST, e.to_string()))?;
            }
            "description" => {
                description = field
                    .text()
                    .await
                    .map_err(|e| (StatusCode::BAD_REQUEST, e.to_string()))?;
            }
            "video" => {
                let ext = field
                    .file_name()
                    .and_then(|f| f.rsplit('.').next())
                    .unwrap_or("mp4");
                filename = format!("{id}.{ext}");
                let path = format!("storage/videos/{filename}");

                let mut file = File::create(&path)
                    .await
                    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

                while let Some(chunk) = field
                    .chunk()
                    .await
                    .map_err(|e| (StatusCode::BAD_REQUEST, e.to_string()))?
                {
                    file.write_all(&chunk)
                        .await
                        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
                }
            }
            _ => {}
        }
    }

    if filename.is_empty() || title.trim().is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            "Both title and video file are required.".into(),
        ));
    }

    let video = sqlx::query_as::<_, Video>(
        "INSERT INTO videos (id, title, description, filename) VALUES (?, ?, ?, ?) RETURNING id, title, description, filename, created_at",
    )
    .bind(&id)
    .bind(title.trim())
    .bind(description.trim())
    .bind(&filename)
    .fetch_one(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(video))
}