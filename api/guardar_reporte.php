<?php
require 'conexion.php';

$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;

$categoria   = trim($data['categoria']   ?? '');
$ubicacion   = trim($data['ubicacion']   ?? '');
$descripcion = trim($data['descripcion'] ?? '');
$fecha       = $data['fecha']     ?? date('Y-m-d');
$prioridad   = $data['prioridad'] ?? 'Media';

// El estado SIEMPRE será "Pendiente", el usuario no lo elige
$estado = 'Pendiente';

if ($categoria === '' || $ubicacion === '' || $descripcion === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Campos obligatorios incompletos']);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO reportes (categoria, ubicacion, descripcion, fecha, estado, prioridad)
     VALUES (?, ?, ?, ?, ?, ?)"
);
$stmt->bind_param('ssssss', $categoria, $ubicacion, $descripcion, $fecha, $estado, $prioridad);

if ($stmt->execute()) {
    echo json_encode(['ok' => true, 'id' => $stmt->insert_id]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $stmt->error]);
}

$stmt->close();
$conn->close();