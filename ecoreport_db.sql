-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 10-12-2026 a las 16:06:54
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `ecoreport_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `areas`
--

CREATE TABLE `areas` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `estado` enum('Cumplimiento','Preventivo','Incumplimiento') NOT NULL DEFAULT 'Cumplimiento',
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `areas`
--

INSERT INTO `areas` (`id`, `nombre`, `estado`, `actualizado_en`) VALUES
(1, 'Ciencias Básicas', 'Preventivo', '2026-11-05 21:10:20'),
(2, 'Cubículo de Ing. en Sistemas', 'Cumplimiento', '2026-11-05 22:00:55'),
(3, 'Cafetería', 'Preventivo', '2026-11-05 21:28:14'),
(4, 'Biblioteca', 'Cumplimiento', '2026-11-18 20:11:19'),
(5, 'Coordinación Académica', 'Preventivo', '2026-11-05 21:14:25'),
(6, 'Estacionamiento', 'Preventivo', '2026-11-18 20:11:13'),
(7, 'Área Verde Norte', 'Incumplimiento', '2026-11-05 03:36:57'),
(8, 'Sala de Maestros', 'Cumplimiento', '2026-11-05 03:36:57'),
(9, 'Laboratorio de Cómputo', 'Cumplimiento', '2026-11-05 03:36:57'),
(10, 'Dirección', 'Cumplimiento', '2026-11-05 03:36:57');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reportes`
--

CREATE TABLE `reportes` (
  `id` int(11) NOT NULL,
  `categoria` varchar(80) NOT NULL,
  `ubicacion` varchar(150) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha` date NOT NULL,
  `estado` enum('Pendiente','En proceso','Atendido') NOT NULL DEFAULT 'Pendiente',
  `prioridad` enum('Baja','Media','Alta','Crítica') NOT NULL DEFAULT 'Media',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `reportes`
--

INSERT INTO `reportes` (`id`, `categoria`, `ubicacion`, `descripcion`, `fecha`, `estado`, `prioridad`, `creado_en`) VALUES
(1, 'Residuos sólidos', 'Edificio A - Pasillo 1', 'Basura acumulada fuera del contenedor', '2026-02-10', 'Pendiente', 'Alta', '2026-11-05 01:08:27'),
(2, 'Fuga de agua', 'Baños Edificio B', 'Llave del lavabo goteando', '2026-02-11', 'En proceso', 'Media', '2026-11-05 01:08:27'),
(3, 'Deforestación', 'Área verde norte', 'Poda excesiva de árboles', '2026-02-12', 'Atendido', 'Alta', '2026-11-05 01:08:27'),
(4, 'Residuos sólidos', 'Cafetería', 'Plásticos mezclados con orgánicos', '2026-02-13', 'Pendiente', 'Crítica', '2026-11-05 01:08:27'),
(5, 'Contaminación', 'Estacionamiento', 'Derrame de aceite', '2026-02-14', 'Atendido', 'Alta', '2026-11-05 01:08:27'),
(6, 'Fuga de agua', 'En el edificio A', 'El agua se chorreo', '2026-11-05', 'Atendido', 'Baja', '2026-11-05 01:10:17'),
(7, 'Residuos sólidos', 'En el campo de futbol cerca del Edificio D', 'Hay mucha basura', '2026-11-05', 'Atendido', 'Media', '2026-11-05 01:23:33'),
(8, 'Fuga de agua', 'En la cancha de Basquetbol', 'Se rompio una tuberia', '2026-11-05', 'En proceso', 'Media', '2026-11-05 03:22:13'),
(9, 'Contaminación', 'Edificio A, A6', 'Hay mucha basura', '2026-11-05', 'Pendiente', 'Baja', '2026-11-05 20:05:04'),
(10, 'Fuga de agua', 'Cafetería', 'Porque sale mucha agua', '2026-11-05', 'Atendido', 'Crítica', '2026-11-05 21:09:04'),
(11, 'Ruido', 'Edificio A, A6', 'no dejan prestar atención', '2026-11-05', 'En proceso', 'Media', '2026-11-05 21:11:56'),
(12, 'Contaminación', 'en el campo de fut', 'Hay demasiada basura', '2026-11-05', 'Atendido', 'Media', '2026-11-05 21:26:47'),
(13, 'Deforestación', 'Por la cancha de basquet', 'Se esta quemando', '2026-11-05', 'Atendido', 'Crítica', '2026-11-05 21:59:43'),
(14, 'Fuga de agua', 'En el edificio A', 'Necesitamos ayuda', '2026-11-30', 'Pendiente', 'Media', '2026-11-30 20:41:16'),
(15, 'Residuos sólidos', 'En el edificio A', 'Mucha basura almacenada', '2026-12-03', 'Pendiente', 'Crítica', '2026-12-03 21:15:22');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `areas`
--
ALTER TABLE `areas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `areas`
--
ALTER TABLE `areas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `reportes`
--
ALTER TABLE `reportes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
