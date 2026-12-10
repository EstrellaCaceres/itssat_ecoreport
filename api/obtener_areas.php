<?php
require 'conexion.php';

$res = $conn->query("SELECT id, nombre, estado, actualizado_en FROM areas ORDER BY nombre ASC");

$areas = [];
while ($row = $res->fetch_assoc()) $areas[] = $row;

echo json_encode(['ok' => true, 'data' => $areas]);
$conn->close();