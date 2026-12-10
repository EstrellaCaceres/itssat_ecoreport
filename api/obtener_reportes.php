<?php
// api/obtener_reportes.php
require 'conexion.php';

$sql = "SELECT id, categoria, ubicacion, descripcion, fecha, estado, prioridad, creado_en
        FROM reportes
        ORDER BY id DESC";
$res = $conn->query($sql);

$reportes = [];
while ($row = $res->fetch_assoc()) {
    $reportes[] = $row;
}

echo json_encode(['ok' => true, 'data' => $reportes]);
$conn->close();