<?php
// api/conexion.php
header('Content-Type: application/json; charset=utf-8');

$host = 'localhost';
$user = 'root';
$pass = '';
$db   = 'ecoreport_db';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Conexión fallida: ' . $conn->connect_error]);
    exit;
}

$conn->set_charset('utf8mb4');