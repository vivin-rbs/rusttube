mod db;
mod routes;

use axum::{
    extract::DefaultBodyLimit,
    routing::{get, post},
    Router,
};
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() {
    tokio::fs::create_dir_all("storage/videos").await.unwrap();
    let pool = db::init_db().await;

    let app = Router::new()
        .route("/api/videos", get(routes::list_videos))
        .route(
            "/api/videos/upload",
            post(routes::upload_video).layer(DefaultBodyLimit::max(500 * 1024 * 1024)), // 500 MB
        )
        .nest_service("/media", ServeDir::new("storage/videos"))
        .fallback_service(ServeDir::new("static"))
        .with_state(pool);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000")
        .await
        .unwrap();
    println!("Listening on http://localhost:3000");
    axum::serve(listener, app).await.unwrap();
}