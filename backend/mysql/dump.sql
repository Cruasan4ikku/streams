-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Час створення: Січ 15 2026 р., 16:59
-- Версія сервера: 10.4.32-MariaDB
-- Версія PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";

START TRANSACTION;

SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */
;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */
;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */
;
/*!40101 SET NAMES utf8mb4 */
;

--
-- База даних: `streamstats`
--

-- --------------------------------------------------------

--
-- Структура таблиці `daily_stats`
--

CREATE TABLE `daily_stats` (
    `id` int(11) NOT NULL,
    `date` date NOT NULL,
    `partner_id` varchar(36) DEFAULT NULL,
    `video_id` varchar(36) DEFAULT NULL,
    `minutes` decimal(10, 2) DEFAULT 0.00,
    `site` varchar(255) DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `daily_stats`
--

INSERT INTO
    `daily_stats` (
        `id`,
        `date`,
        `partner_id`,
        `video_id`,
        `minutes`,
        `site`
    )
VALUES (
        448,
        '2025-12-26',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        463,
        '2025-12-26',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'b7b28685-13cb-4aac-aa98-3c8ccc0d2d02',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        464,
        '2025-12-26',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '81eaeadb-ea86-4d5f-ba2b-b4fafdb9bec4',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        543,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        544,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'b7b28685-13cb-4aac-aa98-3c8ccc0d2d02',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        545,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '81eaeadb-ea86-4d5f-ba2b-b4fafdb9bec4',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        589,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'ace5b7b7-00eb-4ccb-9fc4-b3376aa118bc',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        602,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'fd0b01bf-872b-47aa-8a42-d9cf6e6d2937',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        675,
        '2025-12-27',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '81a8e83c-bd30-4009-8064-22b4eb75ba35',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        688,
        '2025-12-27',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        689,
        '2025-12-27',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1',
        '1450181a-0e8f-4c79-ae5d-6fb7590fbcf6',
        1.00,
        'https://attendance-grain-green-symbols.trycloudflare.com/'
    ),
    (
        690,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'c856ea05-9723-4988-a826-81ac0cf43736',
        2.00,
        'http://127.0.0.1:5501'
    ),
    (
        694,
        '2025-12-27',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        698,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        699,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '12536171-0b6c-4fed-af48-bf0002f70ff9',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        700,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'df14c94a-1242-4ace-a564-4affb9ac0a65',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        701,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        702,
        '2025-12-27',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '8342cded-0fc8-4cc8-8c03-85ca21af860b',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        768,
        '2025-12-19',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        3.00,
        'http://127.0.0.1:5500'
    ),
    (
        769,
        '2025-12-21',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'c856ea05-9723-4988-a826-81ac0cf43736',
        2.00,
        'http://127.0.0.1:5501'
    ),
    (
        770,
        '2025-12-20',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '12536171-0b6c-4fed-af48-bf0002f70ff9',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        771,
        '2025-12-24',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1',
        '1450181a-0e8f-4c79-ae5d-6fb7590fbcf6',
        1.00,
        'https://attendance-grain-green-symbols.trycloudflare.com/'
    ),
    (
        773,
        '2025-12-24',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'df14c94a-1242-4ace-a564-4affb9ac0a65',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        774,
        '2025-12-18',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        775,
        '2025-12-20',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        778,
        '2025-12-24',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        779,
        '2025-12-18',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        1.00,
        'http://127.0.0.1:5500'
    ),
    (
        780,
        '2025-12-21',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        844,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'be9c015d-48ae-4408-a62a-b324dadc145b',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        952,
        '2025-12-27',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        1276,
        '2025-12-28',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        1554,
        '2025-12-30',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        1.00,
        'http://127.0.0.1:5501'
    ),
    (
        1571,
        '2026-01-03',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        1.00,
        'http://127.0.0.1:5501'
    );

-- --------------------------------------------------------

--
-- Структура таблиці `stream_sessions`
--

CREATE TABLE `stream_sessions` (
    `token_id` varchar(36) NOT NULL,
    `video_id` varchar(36) DEFAULT NULL,
    `partner_id` varchar(36) DEFAULT NULL,
    `issued_at` timestamp NOT NULL DEFAULT current_timestamp(),
    `expires_at` timestamp NULL DEFAULT NULL,
    `signed_url` text DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `stream_sessions`
--

INSERT INTO
    `stream_sessions` (
        `token_id`,
        `video_id`,
        `partner_id`,
        `issued_at`,
        `expires_at`,
        `signed_url`
    )
VALUES (
        '0ce2c9e8-3974-46c2-b9d0-d6887f7fcf26',
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-22 13:39:45',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/aa933da3a4edec752565f395a0bc0319/manifest/video.m3u8'
    ),
    (
        '0fe6cfd6-cc34-4ae3-a5f6-f8aa72d11c84',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:24:33',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        '1422bc5e-1f50-4c94-b37e-4629b9c9bf84',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:35:15',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        '180db12c-b597-434d-a008-4511df9675f8',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:12:26',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dcd26791aadb1902afc59e0eedbdfe34/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJkY2QyNjc5MWFhZGIxOTAyYWZjNTllMGVlZGJkZmUzNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4Njk5NDYsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.PJMzzhmW4lQBwOGznTA2NXXFgWgHMbT74BzYEhxKx9TWq0Mfo--Mrp7oMbErFzBe-_C00x3MitRia8yWkDL9qqNbtf12x3Ihn_yHDC3iRxMSeadbdaiVdcPt-e6lHcdz-EbuAl9d6PaLMFGvTfLkJf6VCNF25b51UQHqhGivehvqFuQmiwYmRXxoDPo26DBUwJW3_4HQBCm8uINZRTBf7NTnWqwOAeEzmZzkVAF8DMbZ1lwWf_mc2hI7sxpfEiLStnV7Lw-vTW_FfOE8c4h-7BAN6cpMUtW5g4lSCuO4aDhwZk-kyl43jCpOVIXTXJy6vEIT_77MLfE6h7sG2FTm6g'
    ),
    (
        '27b7613a-2622-4c0e-8ccd-84c26ef79c91',
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-21 15:26:31',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/aa933da3a4edec752565f395a0bc0319/manifest/video.m3u8'
    ),
    (
        '374cd675-ecc5-46ac-bc19-fc74c54b6394',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-28 17:30:06',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY5NDY2MDYsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.SYPpjjcP06dYaiSy5a5hFCRaMtis6WBT1w95bDUBOTNWHww2Z2m7O5I-4PoiqtTW2wjGI9z4FpaXHjRP8ELcKzBnEXaiwMn0g_er-mPCPlceyC8TGpYb2QyXwPdVglaX0NTwm_3ToRceBpxoMG0nbZQ0vnmRCXzHiucZv20-xNHDHqRzmtL4H4TxTAHEO3HUhkIW6X-xb3MjpKz9YwBMEI5qZUG6ZpMyVEFK85fFGSgE-5yiBVr4BDFY-iS4GNgiuanCukbpPiFzirjqTYTJCdSab6BNHVRFJK8xUsvIpSTShpcJXRSzq_ERiqpt4JB00EA1MJLA11UG41Il5LdVmQ'
    ),
    (
        '3f7305c6-0706-4ae2-a7f7-134c99db8729',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-28 17:36:48',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY5NDcwMDgsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.gXC--GJk5jfFYJp7GUlmjeSG2UZ1gLZu2qfM0W4ncTEAphzkwxpmIdd_Bbp_kRmNnv6WwOR3HpI8Wg5JIyK8COjT-p-Kc51X3kHxBE1QHH-Ewy7xYL-3UIsunm3IQClPOXNopsiTgmlUnvY26PFfPYtnqxQTItqlv1O0oirMvNTFfmvxoTyELHsFAM6VitDkdzDDR4pkZ486JeYQByh7AAZlWkdaYhKXBtyRthn5A3YcxThrpAOiul-hOSq_KGHOYVDrZ_ssa4PFqllfhhQHSTigvqJXy1OnQem_1QLrg_TzVOksyvRrMuQctpc4bmbXM5Vnu0rn2XvbaZVLnNjAyA'
    ),
    (
        '42aabaf2-0f8d-4aee-955e-c37d248d7f94',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:27:12',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        '43ce9738-e88f-41e8-a35b-09f32e2af340',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:22:10',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        '49f2dc04-d964-4ca7-96b7-d3c44bf3d824',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2026-01-02 14:48:31',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImV4cCI6MTc2NzM2ODkxMX0.iSH4r2Jv5UWJJU1_c_n0O-qSpEE13WqDmRhojIzIyEo_oes-vR36VuGQgujlthpYEVOngghKOW-TGPA0FqDHrqaBJvfFt_KrbAhjIppBjfLGg3nrtRDFPftg6TE9jdjhtfNXBhYYEiFurHAYUtgqMDTkINrtLJjV7IjbdBPeolVgY80rVHxIALRaAXse2IFhyMjpEDNpTrMPcpSI-sUnl93rmxtM6RGxaAQssTvJXasThOv86DMgEs4ykmXi7NBqtfuAzx_183wP7_plVBVJtoSUf_Ub3XVkjmsLybOH2qiFgpkIbwx-ZUTF2TA8mlnJHyJdyk2rhFDMuVOEvr2Vyg'
    ),
    (
        '4c852543-44ff-41d3-bb44-d9eef9dc9152',
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-22 14:36:58',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/aa933da3a4edec752565f395a0bc0319/manifest/video.m3u8'
    ),
    (
        '53338669-91a3-49ce-abe6-a96f1c2c7d85',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:22:23',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        '592b1f07-9cd1-4db0-8294-60757ec800b9',
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2026-01-02 14:27:59',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/494835a5c8dc2c13f5a82e27ce198d7c/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiI0OTQ4MzVhNWM4ZGMyYzEzZjVhODJlMjdjZTE5OGQ3YyIsImV4cCI6MTc2NzM2NzY3OX0.arVuAJkNw9b53NcEdUCWn5klt7fcuYCHBatcQqMRW0toiixu0xIj3bh0NtZvwz1ttw0mPEXJMZbjqe6xBxXb1Wbwmo1dpieb8xgTZXHsrwB5lIKlFqhp1IVTho8vSbQ3pTTnKdLc6-lnurAtm9ufQuyp1RRCfHaM_7s2JMFgNROxD2IBBVktRpDEVFuv8GT54LQQAaHgQGYhEaP-kPSe9cybWKZWNgWTfgxZuT2tNgDUd3R7jQ0Y4TpLicYWtyU10geXlnwTMuV0VF8C71B9jPk6UATQ8m4jHDDBFNv6BEUtMctBaFsYElXEQx5QiDXstPuLuz9_9r9UHEvRMxEBDw'
    ),
    (
        '61836c49-b353-4a4a-8f6f-69738f13c09e',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2026-01-02 15:06:06',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImV4cCI6MTc2NzM2OTk2Nn0.et38ZvwDL7UThtHEeTbE0-ca7S091wz8hQ-VqKyhL72kz_By45ct53BLdtHFSjj1ApTHEuOiUnIB_a4ky4rRr8878fQ7iVwH-kanfGHK6q-LTYMTU2AsHdmFqeHmRdGSa-2N7cyy2usVnBFaV20rbDShUV3d94UX2R6iB2PHGILApwmu-Gu_pBaEithD74xO7NXId81wRsu36b0PaOCPGe_tArTUMLZi38Brzrbpz4rF1eJD0wVvo83cvAtgfgWZYaNXHQGxLuoUCBhokAHqyCnWBPjIJQBSHcKzQ9vDdlexeOoDWXE65mUdLMhU2YAznn60O_vZZVv9RSeXEK0BXw'
    ),
    (
        '62842645-5ebd-4db0-ab62-d15f6f487d54',
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 12:57:35',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/457c28d626fc61043b9890483e7ad54b/manifest/video.m3u8'
    ),
    (
        '63cfaa33-cc0f-4ef4-ba17-efd1cbfe1944',
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-22 14:36:27',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/aa933da3a4edec752565f395a0bc0319/manifest/video.m3u8'
    ),
    (
        '6a2c5fc7-a598-488d-a6ed-ba98224a7e1a',
        'efa4d938-5adb-485a-82c9-e9510c15a8a7',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:12:03',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/09b5d635aadea616e130177987c5f48c/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiIwOWI1ZDYzNWFhZGVhNjE2ZTEzMDE3Nzk4N2M1ZjQ4YyIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4Njk5MjMsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.CW507JUSJMIYMn-z80IrqFf-5IXhwd1qpoCm5hxZseJdNYjSs3CjHBB13nLQVTqpP562UWXchYc4aN1660P1PBwNoZLQIql0kAqHqUrBLvkwW3hmtBqnJC_LhCLm2nXIhP56zl41Bz-Jv01GZVlrQ78aF6VXMArR3MDO2vlGqBYj9KZ_Ny2wEOSWKsPBLALFHAVSmnCuzIossKwDlYCW9lkXsFc4hJ4b2S6L1ocspMl6wNv4Q4TPKd_mNvbtxigf3sJIIueammmwTXRG-Qn1tOEuBzaFgFwFCtLcy1-4tFzdxrGPSKRvJFed1Dd05__l8TGzawe2Y7PnotaVH9omYQ'
    ),
    (
        '7081b2ba-9214-4f91-a60d-8507f3a07011',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-28 17:41:44',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY5NDczMDQsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.PXlefonne8fLR3KoZiHsv5w4pUa5QfLRGKg7uKL3tYKaViVLlTvSfNkakXZckC7dOVTQCdrHWVMsyQhOpmsmXaGb4v1XqPUyH4SyBuRqHXzCO1R1Mc0VTiMdZ0kVRKKn2VFruicCFAyzEZvu9vphGDbZoY4u3WcNCHEK9bWOA0wzbtw3fF5T4HqPNN5bmjw_DSt5b5XDFwQrfosCIU5yF-b_oPp2jfZWtI8DJMUTkqK-EZLMx1ZQCH8Qbsr_F06PBdm8k6gyCo689e_Y8FUo5ATeIxQgAAbXcwUMTRLpoz6J96kRf_fZGyrKLDaooJtngNZX424ZWSqfK93M2fZxbA'
    ),
    (
        '789e857a-c99f-4e2d-aa6a-1962023459d2',
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:11:50',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/6c01544aff5a9799afec391faa31206f/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiI2YzAxNTQ0YWZmNWE5Nzk5YWZlYzM5MWZhYTMxMjA2ZiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4Njk5MDksImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.PF1aywavJ5C-spPyNtx-fQzkXLVRYyFjcQkE44LvXXgWeMDTkCP3vgM0lW44PdfTeXsXQhrl-XdrTmddiqpT8YQbC0UEo3qyE9eOWvHA0wIasf5TOptWpriJLRcn2Apfcj2707ROWNeBEbAPBSSOFOFZtG8mUSLZt5J7F1Y7-hk93VDac_gOzvD5vq4WwOfPO2VRRtWd1434ti-ynaOTSwsbJiwJQhWZELvEZeSsbGfiNBzqEJUxPRjaqsNuWViokc0_1Xh1lAe0-Ga8b3nJEpye2a9xYpTo9eBU64hTLr4up-gTxQd0dQjHduqjrO8TFNrehRsoMyAc1Mp6fiKDBA'
    ),
    (
        '79d92429-ca8f-47ae-afb4-11768ac36012',
        '81d158db-3bd8-4793-8bb3-849b805e8666',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 12:57:25',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/709655bc0bd6c760832d7e635a7970eb/manifest/video.m3u8'
    ),
    (
        '8269de20-ac72-4ad2-9ced-47ba7ccb1a79',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:13:39',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dcd26791aadb1902afc59e0eedbdfe34/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJkY2QyNjc5MWFhZGIxOTAyYWZjNTllMGVlZGJkZmUzNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4NzAwMTksImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.AnsM1vCJBZyFqd8YKlpY8y8j_ondReXVO7Ch1yIN4FT-Uf4fSFCYNgyzoEi4a2CJtgLc6m_4fqttfZKQ0DQFicxDqupHD_4q6Q6MaQbyQTAMmMaGwCwQOrntrOyNoOlZ_F6v32awmZKmbmJHcoRAhopVyw1wfEN5j4vCAjeoY2x6tWA0qjtBkzwWD_tk1g5CTnDErXWGFu3Wtt78uoRCy18I8ptXsNlPxqWLtxhk4qushu8RDJtgE1V49t1Up5pgpLPc-EEdqTuoSja_I2q_WUJxCTf5h0pG9k_9j_sYiZI58AKnIUYo3xFWwdD4lB44LnotUcWmPAiD_axXpWoi-w'
    ),
    (
        '848fb08a-afa2-4239-87e0-cf0237df93a9',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-26 17:24:10',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dcd26791aadb1902afc59e0eedbdfe34/manifest/video.m3u8'
    ),
    (
        '87ec7eb0-9897-4bd2-9d9b-206f5f3b99af',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-29 13:20:40',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjcwMTgwNDAsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.cyCPA1bXiL1pEB86CFcNo84iy6t-lpnnqDkHONd99S_0gg9JAZtIuB2v7nCGfESzxcGzQrseOl3T9ULwcOdHTcbFXRN7Mk99XvB7npwPNdjbMDtODFpMgNSJSJTE2Ezlp3WvM5iSm9kZ_85whHYd-d_SNq-JISqqdUVqQ1YDkVJxRpd8dprpRyxla8LPJ8YyeWzGIyXbinvQeWFZMet68QwSkWdp2nKU-QOFjD9vGfO9wVGg_DT_WSqwLCiACkmaFIji3ijH1q0LNGPT9XwISHJp-6b6HHgevtYZ3P5YH1Ys3Tk4c3BrDhxV9KoUuueEB5ieE-AnTkZcj2qEvxThEA'
    ),
    (
        '8cf56943-4a19-4100-aed7-0cb5f842c189',
        '99727cbf-3c3a-4611-9667-691a15e406dc',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 12:58:08',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/a2573ff2e68bee58d305f978cba44f6f/manifest/video.m3u8'
    ),
    (
        '91105809-8df3-4e55-87a2-814c2fa35cc4',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-29 18:03:33',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImV4cCI6MTc2NzAzNTAxM30.jrRUY4Feb78yxB6Kmh6cOZOfZVQekqn8Lw25FDL6M7kAm-kQOwvUk2HnxvHWBDtxg-UfbNXwk7J5Fcby6oxnraED-iVksM4tCB9QnRjFQUqC64u6poTu1p3jiBz9pkPZteyXnh1hWSsjCHvH29HhtrXupnc9ugZJ6ibhMMW5-iUzyYcy030fCZ_P-twQAOsULdI7xG529tCfU054oflUjCCpkRTxpD5qeLw-g7zZ4ODEAG36BVV7eHnbPFmBEUf0NgFycT9ANyM6LvX-VeaF5x049aes-5GihXTNR09BU3syB643nMIg-BnWuKgOy61jgGr7KAeNuBsrnrNw2eFhQQ'
    ),
    (
        '98067878-9db2-4294-85ad-1aecfd3d81e5',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-28 17:33:02',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY5NDY3ODIsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.dsoLtqLp_po-irS0e3icV7fguovvJwVe1AHhltYWQ3Rv4fKzBal6S-Hpb8e9qU6K4vSf7SOLMKYsaCv_gR817FEDhjsPwceHM2mpGmdxmW_gkL98secsj6VJItG-m8Yuc1dZThiBsg8GoiXjWnsCBKDrO_Ff9G6nXQdRJ71l1AiqLiSRD-XPj0GBUDxhKbta2-mw8-nxSekt8-CVwVDeuDffSHqZZNRhr7VU9-tuoQ-4DETYMMqbf4Ek6thk8SPxv92mD7a1PICplhorLnqGyO8wVg700ku9cX80jgr9rDZAhnXNaV1RmvhUwpw9RT1OHcWrUNfioZD608GYCxFhdw'
    ),
    (
        'a21e3342-71e2-4430-adba-70576f0ca9ea',
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:17:22',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/6c01544aff5a9799afec391faa31206f/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiI2YzAxNTQ0YWZmNWE5Nzk5YWZlYzM5MWZhYTMxMjA2ZiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4NzAyNDIsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.NKwOfrUxL6Dt-mSrPhwHBKS39qupCorEEBs20aMwoQJhQZmtPoaMIQBaVoKT-HFOEvvrEzSMLMXT5Q69skSG5pkLSf2tAcvkGW7-0c6fd60UgxLcv2XW69QcEdjbK2nDacGlGlpXnhBFx32IaIV-anmklZKSihv2tdTQmqwgjry-hM7XRnb-kMFAybPtwVJLcF6Y4eZ7_OvwIF6C26HOCszjdDi9udObtVwVCwpESmSAxCgCEF9JiAtedEutj0_XBrY0bumiay0QPWo041kD9KG93UjuGrWx1Kphi3lBCPEABtMbRpjEQrLXXofW80QI7PF6aPXXlJn4q6iVpwyVJw'
    ),
    (
        'a4b81902-d324-4907-8f24-eeeab20f599b',
        'ace5b7b7-00eb-4ccb-9fc4-b3376aa118bc',
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        '2025-12-29 17:12:38',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/af59c464b16f2ea6b8bf248a97debab3/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJhZjU5YzQ2NGIxNmYyZWE2YjhiZjI0OGE5N2RlYmFiMyIsImV4cCI6MTc2NzAzMTk1OH0.fXh9iBBQnr8YiSEclKUtrIQQ-9Yt_Lec9CxXPBS1GX30mveFTQUCin5_W2asARcgEfOaiFhnY-RgRBQFUs3n5QILXlhek2SGXW06HZAKshpegcTV5FmxGC3c4xhZ7wk2iGcZa4I50hFXDn7jPFEH8EK4YcLNjTaWGlfqQWQDBC9lCknqDC7ucNgw38aZMy7LfZ5oL0r-cXZ9Ch235SDLLtjlqFAjBGT22voS1r2zl2HMRPnnuVDmPQ7roo44NL5WpScf1NsfCbcl8g_OOc-WkUyu_rf_GjmM2jG4a1Oh2tYZibup-7oJs9L8ztRYBQdqSB5LLnBM3it9FgC-S8YadA'
    ),
    (
        'a88445f6-76c8-4a43-9d5a-8d6cdd5cf1e4',
        '81a8e83c-bd30-4009-8064-22b4eb75ba35',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 12:53:16',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/9eaf9d72560a021e0ee3d1813ae6e031/manifest/video.m3u8'
    ),
    (
        'ab1f4cc0-3ce4-4fe0-b4a7-e565111b40f4',
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 17:01:49',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dcd26791aadb1902afc59e0eedbdfe34/manifest/video.m3u8'
    ),
    (
        'aeecae33-575a-4ca3-b2b8-05c006dd7c1f',
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2026-01-03 14:38:21',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/494835a5c8dc2c13f5a82e27ce198d7c/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiI0OTQ4MzVhNWM4ZGMyYzEzZjVhODJlMjdjZTE5OGQ3YyIsImV4cCI6MTc2NzQ1NDcwMX0.d1JCqzm1nY3s_ramLwq_8eo1YrKfP5DMapzkOEXj_d0kvkLZImtuj139cibp-O37i-bEwY-EMOraaLtNgJ_2pWXzoHDF39cClFXWCWhoIXOGfWPnROvs6H8EUzB7MtA_Wj_LqXyIIVvveR0exSb0Lj3OwqW_-C2EIrUpdd55KEiVzpamzYwjSwjhcUOSAOZaa8xh8dzge6LtAeHxB-TQ1vvkm5BR1pHaNjDqw9XU-KPcHr60l8YhCXAXvPbxYDkLmVVkB1yebTbjqqnpaxlhxpibwve_gcymV0lNCHuwdksboBjyRFRBglPOFEOtxGaFFzFZhcmI31rzaYzf0NxNqA'
    ),
    (
        'b1f5b455-4b00-48aa-b7d4-d9b641c3e2b8',
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-28 16:40:47',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/faa187cab7898df0d6ba465fd6db7f14/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiJmYWExODdjYWI3ODk4ZGYwZDZiYTQ2NWZkNmRiN2YxNCIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY5NDM2NDcsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.KhCgRYx7PjF6wfkr1uyrFRzM3fw08-BHIHdUKuKpiNn8xVfgnzgdE3k9nxU760VCFX3GOZA3Cq_p3o37lYjkWcGfPUBJbEa5PYcXY1n9Ihajm2qNzLKAvq_pcMWah9ttBVJmWO1YZlUdcDkQeWnvgT2GkJel2ExrlzLGF16PTSgd-kVqReT73VthiS3P_2ZNQjSF8PR60UEw56bkjam1wag5sY9rm_fRzd5EB0VIUwupRFIFB7JA0fom7zoeGLFvNpBmf6_WC8eAqKxQVhRhyjYY5cdIQq53r0oT3BsG_TO-NH-gk0bwWvMjqblZlZwiVSGO3Zt86fWAwmVL9yTDTQ'
    ),
    (
        'd03f0ec3-eb8d-4135-afb8-8bee4d0d384a',
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-27 20:16:05',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/6c01544aff5a9799afec391faa31206f/manifest/video.m3u8?token=eyJhbGciOiJSUzI1NiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsifQ.eyJzdWIiOiI2YzAxNTQ0YWZmNWE5Nzk5YWZlYzM5MWZhYTMxMjA2ZiIsImtpZCI6IlwiODgyM2M1NzYzMzcxZjc2NTQzYmY4ZmIzZTdlYmExOTVcIjsiLCJleHAiOjE3NjY4NzAxNjUsImFjY2Vzc1J1bGVzIjpbeyJ0eXBlIjoiYW55IiwiYWN0aW9uIjoiYWxsb3cifV19.agvGlyoPZHbTbtKHzW8IlrDnKz6bFABF5UvWkKHmVsVJ-IOKNgweC-J9i-WSqkeOyNyBeouH9R439hhH9ncPzMBpfOJuUYrEbCBOach63y6D5v3Voe04qC9Jh7ClDqYulUufM98xT__IOpHo_UbHoRT0momEclAK74A2OrTDLF5QbUYy2cbFSYvfXbN1wDCEZ_MT4MHN3aH-7QDTUmJNki2p0t57NF3QqPRN1qWlviR6f-6HdGWnwCu3bVrwBlrU4RjiKyhUEr6PELI2EzW0BXwTcrGUgqf52qK3yyVHC8vvrWitc1MPE-8tkmAfJol5aqECQXwNRkb7GpD_6-Ou0w'
    ),
    (
        'd2e8b8fd-877f-48e9-a027-38087efc2c8f',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:36:25',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        'eb326660-358c-4c01-a66f-d011406238f5',
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-18 15:33:26',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/dca83f91f7ccf01971d24a655284b95c/manifest/video.m3u8'
    ),
    (
        'f6d7df89-85d9-4cf8-a849-b4c974ffbcf0',
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        '2025-12-26 12:57:41',
        NULL,
        'https://customer-ponh772jlaezhbud.cloudflarestream.com/98548a9bcc869383a6ee45b16b039d6d/manifest/video.m3u8'
    );

-- --------------------------------------------------------

--
-- Структура таблиці `users`
--

CREATE TABLE `users` (
    `id` varchar(36) NOT NULL,
    `email` varchar(255) NOT NULL,
    `password_hash` varchar(255) DEFAULT NULL,
    `name` varchar(255) DEFAULT NULL,
    `role` varchar(50) DEFAULT 'USER',
    `status` varchar(50) DEFAULT 'ACTIVE',
    `plan` varchar(50) DEFAULT 'FREE',
    `website_url` varchar(255) DEFAULT NULL,
    `usage_minutes` decimal(10, 2) DEFAULT 0.00,
    `provider` varchar(50) DEFAULT 'EMAIL',
    `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
    `last_active` timestamp NOT NULL DEFAULT current_timestamp(),
    `password` varchar(255) DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `users`
--

INSERT INTO
    `users` (
        `id`,
        `email`,
        `password_hash`,
        `name`,
        `role`,
        `status`,
        `plan`,
        `website_url`,
        `usage_minutes`,
        `provider`,
        `created_at`,
        `last_active`,
        `password`
    )
VALUES (
        '23203488-05b2-45c8-b47b-17a6f765f3b2',
        'partner@test.com',
        NULL,
        'Test Partner',
        'USER',
        'ACTIVE',
        'PRO',
        'https://partner.example.com',
        0.00,
        'EMAIL',
        '2025-12-09 18:56:00',
        '2025-12-09 18:56:00',
        NULL
    ),
    (
        '3fa49201-8f98-4281-aa0f-b766fca54ab2',
        'asd@gmail.com',
        NULL,
        'asd',
        'USER',
        'ACTIVE',
        'FREE',
        'http://127.0.0.1:5502',
        0.00,
        'EMAIL',
        '2025-12-23 17:07:49',
        '2025-12-25 16:12:57',
        NULL
    ),
    (
        '681adc80-db5a-4def-8c4c-fbff109e0902',
        'fb_user@facebook.com',
        NULL,
        'Facebook User',
        'USER',
        'ACTIVE',
        'PRO',
        'http://127.0.0.1:5501',
        0.00,
        'FACEBOOK',
        '2025-12-18 16:50:07',
        '2026-01-02 16:24:42',
        NULL
    ),
    (
        '6fabf243-e22e-487a-9cab-de4573cfd090',
        'google_user@gmail.com',
        NULL,
        'Google User',
        'USER',
        'ACTIVE',
        'PRO',
        'http://127.0.0.1:5500',
        0.00,
        'GOOGLE',
        '2025-12-12 17:25:26',
        '2026-01-11 16:17:05',
        NULL
    ),
    (
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1',
        'hui@gmail',
        NULL,
        'hui',
        'USER',
        'ACTIVE',
        'FREE',
        'https://attendance-grain-green-symbols.trycloudflare.com/',
        0.00,
        'EMAIL',
        '2025-12-20 15:05:44',
        '2025-12-20 15:05:44',
        NULL
    ),
    (
        '725e641e-d056-11f0-8a96-74d4ddcd27fb',
        'admin@example.com',
        'admin_hashed_password',
        'Main Admin',
        'ADMIN',
        'ACTIVE',
        'PRO',
        NULL,
        0.00,
        'EMAIL',
        '2025-12-03 14:43:35',
        '2025-12-03 14:43:35',
        NULL
    ),
    (
        '7e05c861-d056-11f0-8a96-74d4ddcd27fb',
        'user1@example.com',
        'user1_hashed_password',
        'User One',
        'USER',
        'ACTIVE',
        'FREE',
        NULL,
        0.00,
        'EMAIL',
        '2025-12-03 14:43:54',
        '2025-12-03 14:43:54',
        NULL
    ),
    (
        '7e05cbee-d056-11f0-8a96-74d4ddcd27fb',
        'user2@example.com',
        'user2_hashed_password',
        'User Two',
        'USER',
        'ACTIVE',
        'BASIC',
        NULL,
        0.00,
        'EMAIL',
        '2025-12-03 14:43:54',
        '2025-12-03 14:43:54',
        NULL
    ),
    (
        '7e05cc4d-d056-11f0-8a96-74d4ddcd27fb',
        'user3@example.com',
        'user3_hashed_password',
        'User Three',
        'USER',
        'ACTIVE',
        'FREE',
        NULL,
        0.00,
        'EMAIL',
        '2025-12-03 14:43:54',
        '2025-12-03 14:43:54',
        NULL
    );

-- --------------------------------------------------------

--
-- Структура таблиці `videos`
--

CREATE TABLE `videos` (
    `id` varchar(36) NOT NULL,
    `cf_uid` varchar(255) NOT NULL,
    `title` varchar(255) NOT NULL,
    `access_type` varchar(50) DEFAULT 'RESTRICTED',
    `upload_date` date DEFAULT(CURRENT_DATE),
    `duration` int(11) DEFAULT 0,
    `thumbnail_url` text DEFAULT NULL,
    `status` varchar(50) DEFAULT 'ready',
    `is_original` tinyint(1) DEFAULT 1,
    `original_id` varchar(64) DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `videos`
--

INSERT INTO
    `videos` (
        `id`,
        `cf_uid`,
        `title`,
        `access_type`,
        `upload_date`,
        `duration`,
        `thumbnail_url`,
        `status`,
        `is_original`,
        `original_id`
    )
VALUES (
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        'dcd26791aadb1902afc59e0eedbdfe34',
        'test 27',
        'RESTRICTED',
        '2025-12-26',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        'dca83f91f7ccf01971d24a655284b95c',
        'test2',
        'RESTRICTED',
        '2025-12-18',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '12536171-0b6c-4fed-af48-bf0002f70ff9',
        '33e4ee1b1598b43fd8c07fd43078cbc5',
        'test 14',
        'RESTRICTED',
        '2025-12-20',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '1450181a-0e8f-4c79-ae5d-6fb7590fbcf6',
        '2f3cf1977963d9040393b60f3968a698',
        'tesh15',
        'RESTRICTED',
        '2025-12-20',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        'faa187cab7898df0d6ba465fd6db7f14',
        'Total Engineering System Test Identification Number Of Our Test 36',
        'RESTRICTED',
        '2025-12-28',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '1e2c03dd-6ca6-4d9c-85c6-0e3596088e14',
        '5295bb1fcf2c8b54390677fd96607243',
        'test 29',
        'RESTRICTED',
        '2025-12-26',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        'aa933da3a4edec752565f395a0bc0319',
        'der',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        'a23ec4cc1c142fb17eae9c656f38ec79',
        'teshu16',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        '98548a9bcc869383a6ee45b16b039d6d',
        'pez',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '81a8e83c-bd30-4009-8064-22b4eb75ba35',
        '9eaf9d72560a021e0ee3d1813ae6e031',
        'test 25',
        'RESTRICTED',
        '2025-12-24',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '81d158db-3bd8-4793-8bb3-849b805e8666',
        '709655bc0bd6c760832d7e635a7970eb',
        'test 23',
        'RESTRICTED',
        '2025-12-24',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '81eaeadb-ea86-4d5f-ba2b-b4fafdb9bec4',
        'ca153774ffec781f21199251e0bb94d1',
        'test 28',
        'RESTRICTED',
        '2025-12-26',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '8342cded-0fc8-4cc8-8c03-85ca21af860b',
        '2d81a23e9a1d0e37637f7843f5be4207',
        'test 24',
        'RESTRICTED',
        '2025-12-24',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '99727cbf-3c3a-4611-9667-691a15e406dc',
        'a2573ff2e68bee58d305f978cba44f6f',
        'qwerty',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '6c01544aff5a9799afec391faa31206f',
        'test 35',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'a302dafd-2841-42c1-8263-1d094b736d4e',
        '8d5278752afdbc333e4ab660fb69f8c5',
        'a',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        '457c28d626fc61043b9890483e7ad54b',
        'test 12',
        'RESTRICTED',
        '2025-12-18',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'ace5b7b7-00eb-4ccb-9fc4-b3376aa118bc',
        'af59c464b16f2ea6b8bf248a97debab3',
        'test 31',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'b7b28685-13cb-4aac-aa98-3c8ccc0d2d02',
        'c27b9f2a99219f8194b85e4790eaed3e',
        'test 28',
        'RESTRICTED',
        '2025-12-26',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'b92affbb-0062-4b22-b73e-e0e43b2bdce9',
        '339cc271e43bb6de679af55c79092c34',
        'vu',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'bdd52bb4-ed85-4c55-afeb-5fb1f110f98a',
        '7d8d640a0506e3eafac560033f3c36a3',
        'test 26',
        'RESTRICTED',
        '2025-12-26',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'be9c015d-48ae-4408-a62a-b324dadc145b',
        '5fb3e6dfeaaf2ccb40a0b512b552c67a',
        'test 33',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'c856ea05-9723-4988-a826-81ac0cf43736',
        'd71166674b7600f6901c334de475b538',
        'rep',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'cd5dc287-51bf-4240-8c94-17015d544d44',
        '9fc9c610bec358b750b747bde4a257dc',
        'test 43',
        'RESTRICTED',
        '2026-01-06',
        0,
        NULL,
        'processing',
        1,
        NULL
    ),
    (
        'cd69f72f-5754-4b59-b63c-89ea5923acf6',
        'e28f6da2fef9a64d83ea5ff983a38fca',
        'test 20',
        'RESTRICTED',
        '2025-12-23',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'ceaebaed-29e7-4b42-8385-023f194c5294',
        '0a61ba7d349c2f3fd149316c80cf727e',
        'test 13',
        'RESTRICTED',
        '2025-12-18',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'd49020e8-9a4d-4132-9d58-a35736d727fd',
        'ded0a3e5584e278d65a353a286a16dc0',
        'asd',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'd8e3265b-2924-45d3-acff-284febe0f62a',
        'cbe39aa8aa7076f91206767cec8a41b2',
        'test 30',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'df14c94a-1242-4ace-a564-4affb9ac0a65',
        'a63087722c0c0e6f58d9a2fe69fba23e',
        'test 21',
        'RESTRICTED',
        '2025-12-24',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'efa4d938-5adb-485a-82c9-e9510c15a8a7',
        '09b5d635aadea616e130177987c5f48c',
        'test 34',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'fb0d4944-832c-4e24-a951-e8c672c7e4ec',
        'dba175145282ffba331bc444824bc1c6',
        'dsa',
        'RESTRICTED',
        '2025-12-21',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'fd0b01bf-872b-47aa-8a42-d9cf6e6d2937',
        '3cfaa937d7122f4da29efbdcbfed0762',
        'test 32',
        'RESTRICTED',
        '2025-12-27',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'feddb5f9-7998-4afd-b0b0-ff0dd8708600',
        'e49237f42cb9b5e99313fcd99fbb67f2',
        'test 22',
        'RESTRICTED',
        '2025-12-24',
        0,
        NULL,
        'ready',
        1,
        NULL
    ),
    (
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        '494835a5c8dc2c13f5a82e27ce198d7c',
        'test 40',
        'RESTRICTED',
        '2025-12-30',
        0,
        NULL,
        'ready',
        1,
        NULL
    );

-- --------------------------------------------------------

--
-- Структура таблиці `video_permissions`
--

CREATE TABLE `video_permissions` (
    `video_id` varchar(36) NOT NULL,
    `user_id` varchar(36) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `video_permissions`
--

INSERT INTO
    `video_permissions` (`video_id`, `user_id`)
VALUES (
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '0452edf5-bd60-4314-98c1-201aaa3bb209',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '0e4f4f02-2c0f-42ee-9f7d-a7043ab1e15d',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '12536171-0b6c-4fed-af48-bf0002f70ff9',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '12536171-0b6c-4fed-af48-bf0002f70ff9',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '1450181a-0e8f-4c79-ae5d-6fb7590fbcf6',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1'
    ),
    (
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '1a10048f-5d46-45d2-a1e0-a9868bbe6c67',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '1e2c03dd-6ca6-4d9c-85c6-0e3596088e14',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '1e2c03dd-6ca6-4d9c-85c6-0e3596088e14',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '31545db2-e9d5-47f6-85f4-29f1e241ce49',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '374cc518-72d7-4232-929c-85f37b78a5bf',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1'
    ),
    (
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '726e7172-8dfd-4941-8e9b-c40825c52ab3',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1'
    ),
    (
        '81a8e83c-bd30-4009-8064-22b4eb75ba35',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '81d158db-3bd8-4793-8bb3-849b805e8666',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '81eaeadb-ea86-4d5f-ba2b-b4fafdb9bec4',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '81eaeadb-ea86-4d5f-ba2b-b4fafdb9bec4',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '8342cded-0fc8-4cc8-8c03-85ca21af860b',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '99727cbf-3c3a-4611-9667-691a15e406dc',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        '9be5c8df-5504-4489-a60e-c020fcc7b78c',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'a302dafd-2841-42c1-8263-1d094b736d4e',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'abc155f4-f5f0-42fd-b229-f9ca331e0971',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'ace5b7b7-00eb-4ccb-9fc4-b3376aa118bc',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'ace5b7b7-00eb-4ccb-9fc4-b3376aa118bc',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'b7b28685-13cb-4aac-aa98-3c8ccc0d2d02',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'b7b28685-13cb-4aac-aa98-3c8ccc0d2d02',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'b92affbb-0062-4b22-b73e-e0e43b2bdce9',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'b92affbb-0062-4b22-b73e-e0e43b2bdce9',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'b92affbb-0062-4b22-b73e-e0e43b2bdce9',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1'
    ),
    (
        'bdd52bb4-ed85-4c55-afeb-5fb1f110f98a',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'be9c015d-48ae-4408-a62a-b324dadc145b',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'be9c015d-48ae-4408-a62a-b324dadc145b',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'c856ea05-9723-4988-a826-81ac0cf43736',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'c856ea05-9723-4988-a826-81ac0cf43736',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'c856ea05-9723-4988-a826-81ac0cf43736',
        '7232624e-a1a3-4e51-8a95-bdaed11fc6c1'
    ),
    (
        'cd5dc287-51bf-4240-8c94-17015d544d44',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'cd5dc287-51bf-4240-8c94-17015d544d44',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'cd69f72f-5754-4b59-b63c-89ea5923acf6',
        '3fa49201-8f98-4281-aa0f-b766fca54ab2'
    ),
    (
        'ceaebaed-29e7-4b42-8385-023f194c5294',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'd49020e8-9a4d-4132-9d58-a35736d727fd',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'd8e3265b-2924-45d3-acff-284febe0f62a',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'd8e3265b-2924-45d3-acff-284febe0f62a',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'df14c94a-1242-4ace-a564-4affb9ac0a65',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'df14c94a-1242-4ace-a564-4affb9ac0a65',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'efa4d938-5adb-485a-82c9-e9510c15a8a7',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'efa4d938-5adb-485a-82c9-e9510c15a8a7',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'fb0d4944-832c-4e24-a951-e8c672c7e4ec',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'fd0b01bf-872b-47aa-8a42-d9cf6e6d2937',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'fd0b01bf-872b-47aa-8a42-d9cf6e6d2937',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'feddb5f9-7998-4afd-b0b0-ff0dd8708600',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    ),
    (
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        '681adc80-db5a-4def-8c4c-fbff109e0902'
    ),
    (
        'ff4fa62c-9d39-45d7-8adb-e3bf6ab40de4',
        '6fabf243-e22e-487a-9cab-de4573cfd090'
    );

-- --------------------------------------------------------

--
-- Структура таблиці `views`
--

CREATE TABLE `views` (
    `id` varchar(36) NOT NULL,
    `token_id` varchar(36) DEFAULT NULL,
    `event` varchar(50) DEFAULT NULL,
    `current_sec` decimal(10, 2) DEFAULT NULL,
    `server_timestamp` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Індекси збережених таблиць
--

--
-- Індекси таблиці `daily_stats`
--
ALTER TABLE `daily_stats`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `unique_stat` (
    `date`,
    `partner_id`,
    `video_id`
),
ADD KEY `partner_id` (`partner_id`),
ADD KEY `video_id` (`video_id`),
ADD KEY `idx_stats_date` (`date`);

--
-- Індекси таблиці `stream_sessions`
--
ALTER TABLE `stream_sessions`
ADD PRIMARY KEY (`token_id`),
ADD KEY `video_id` (`video_id`),
ADD KEY `idx_sessions_partner` (`partner_id`);

--
-- Індекси таблиці `users`
--
ALTER TABLE `users`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `email` (`email`);

--
-- Індекси таблиці `videos`
--
ALTER TABLE `videos` ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `video_permissions`
--
ALTER TABLE `video_permissions`
ADD PRIMARY KEY (`video_id`, `user_id`),
ADD KEY `user_id` (`user_id`);

--
-- Індекси таблиці `views`
--
ALTER TABLE `views`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_views_token` (`token_id`);

--
-- AUTO_INCREMENT для збережених таблиць
--

--
-- AUTO_INCREMENT для таблиці `daily_stats`
--
ALTER TABLE `daily_stats`
MODIFY `id` int(11) NOT NULL AUTO_INCREMENT,
AUTO_INCREMENT = 1610;

--
-- Обмеження зовнішнього ключа збережених таблиць
--

--
-- Обмеження зовнішнього ключа таблиці `daily_stats`
--
ALTER TABLE `daily_stats`
ADD CONSTRAINT `daily_stats_ibfk_1` FOREIGN KEY (`partner_id`) REFERENCES `users` (`id`),
ADD CONSTRAINT `daily_stats_ibfk_2` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `stream_sessions`
--
ALTER TABLE `stream_sessions`
ADD CONSTRAINT `stream_sessions_ibfk_1` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`),
ADD CONSTRAINT `stream_sessions_ibfk_2` FOREIGN KEY (`partner_id`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `video_permissions`
--
ALTER TABLE `video_permissions`
ADD CONSTRAINT `video_permissions_ibfk_1` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`) ON DELETE CASCADE,
ADD CONSTRAINT `video_permissions_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `views`
--
ALTER TABLE `views`
ADD CONSTRAINT `views_ibfk_1` FOREIGN KEY (`token_id`) REFERENCES `stream_sessions` (`token_id`);

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */
;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */
;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */
;