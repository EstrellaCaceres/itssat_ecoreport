<?php
require 'conexion.php';

$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;

$id     = (int)($data['id']     ?? 0);
$estado = $data['estado'] ?? '';

$validos = ['Pendiente', 'En proceso', 'Atendido'];
if ($id <= 0 || !in_array($estado, $validos, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Datos inválidos']);
    exit;
}

$stmt = $conn->prepare("UPDATE reportes SET estado = ? WHERE id = ?");
$stmt->bind_param('si', $estado, $id);

if ($stmt->execute()) {
    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $stmt->error]);
}

$stmt->close();
$conn->close();