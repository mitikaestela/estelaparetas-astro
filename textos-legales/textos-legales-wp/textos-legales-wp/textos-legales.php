<?php
/**
 * Plugin Name: ilatina - Textos Legales Automatizados
 * Description: Crea automáticamente las páginas legales usando HTML externo y shortcodes,
 *              Crea menú: Ajustes → Datos Legales, en donde se pueden modificar los datos.
 * Version: 1.0
 * Author: ilatina
 * License: GPL2
 */

if (!defined('ABSPATH')) exit; // Seguridad: evita acceso directo

// ============================================
// 1. Crear páginas legales al activar plugin
// ============================================
function tl_crear_paginas_legales() {

    // Mapear slugs de páginas con archivos HTML
    $paginas = [
        'aviso-legal'          => 'aviso-legal.html',
        'politica-privacidad'  => 'politica-privacidad.html',
        'politica-cookies'     => 'politica-cookies.html',
        'accesibilidad'        => 'accesibilidad.html',
    ];

    $paginas_ids = [];

    foreach ($paginas as $slug => $archivo) {

        // Ruta absoluta al archivo HTML dentro de la carpeta del plugin
        $ruta = plugin_dir_path(__FILE__) . 'paginas/' . $archivo;

        // Leer contenido del archivo HTML si existe
        if (file_exists($ruta)) {
            $contenido = file_get_contents($ruta);
            // Convertir a UTF-8 para evitar problemas con acentos y símbolos
            $contenido = mb_convert_encoding($contenido, 'UTF-8', 'UTF-8');
        }

        // Solo crear la página si no existe ya
        $pagina = get_page_by_path($slug);
        if (!$pagina) {
            $pagina_id = wp_insert_post([
                'post_title'   => ucwords(str_replace('-', ' ', $slug)), // Título basado en slug
                'post_name'    => $slug,
                'post_content' => $contenido,
                'post_status'  => 'publish',
                'post_type'    => 'page',
            ]);
        } else {
            $pagina_id = $pagina->ID;
        }

        if (!is_wp_error($pagina_id)) {
            $paginas_ids[] = $pagina_id;
        }
    }

    // Crear el menú y añadir las páginas legales y el enlace de configuración de cookies.
    $menu = wp_get_nav_menu_object('textos_leagles');
    $menu_id = $menu ? $menu->term_id : wp_create_nav_menu('textos_leagles');

    if (!is_wp_error($menu_id)) {
        $items = wp_get_nav_menu_items($menu_id);
        $items = $items ?: [];

        foreach ($paginas_ids as $pagina_id) {
            $ya_existe = false;
            foreach ($items as $item) {
                if ($item->object === 'page' && (int) $item->object_id === (int) $pagina_id) {
                    $ya_existe = true;
                    break;
                }
            }

            if (!$ya_existe) {
                wp_update_nav_menu_item($menu_id, 0, [
                    'menu-item-object'    => 'page',
                    'menu-item-object-id' => $pagina_id,
                    'menu-item-type'      => 'post_type',
                    'menu-item-status'    => 'publish',
                ]);
            }
        }

        $configuracion_cookie = false;
        foreach ($items as $item) {
            if ($item->type === 'custom' && $item->url === '#configcookie') {
                $configuracion_cookie = true;
                break;
            }
        }

        if (!$configuracion_cookie) {
            wp_update_nav_menu_item($menu_id, 0, [
                'menu-item-title'  => 'Configurar cookies',
                'menu-item-url'    => '#configcookie',
                'menu-item-type'   => 'custom',
                'menu-item-status' => 'publish',
            ]);
        }
    }
}
register_activation_hook(__FILE__, 'tl_crear_paginas_legales');

// ============================================
// 2. Crear menú de Ajustes → Datos Legales
// ============================================
function tl_datos_legales_menu() {
    add_options_page(
        'Datos Legales',                // Título de la página
        'Datos Legales',                // Título del menú
        'manage_options',               // Capacidad requerida
        'datos_legales',                // Slug de la página
        'tl_datos_legales_page_html'    // Función que genera el HTML del admin
    );
}
add_action('admin_menu', 'tl_datos_legales_menu');

// ============================================
// 3. Función para mostrar formulario en admin
// ============================================
function tl_datos_legales_page_html() {

    // Seguridad: verificar permisos
    if (!current_user_can('manage_options')) return;

    // Guardar datos si se envía el formulario
    if (isset($_POST['tl_datos_nonce']) && wp_verify_nonce($_POST['tl_datos_nonce'], 'tl_guardar_datos')) {
        $campos = [
            'dominio_web',
            'nombre_empresa',
            'direccion_empresa',
            'cif_empresa',
            'telefono_empresa',
            'fecha_accesibilidad'
        ];
        foreach ($campos as $campo) {
            if (isset($_POST[$campo])) {
                update_option($campo, sanitize_text_field($_POST[$campo]));
            }
        }
        echo '<div class="updated"><p>Datos guardados correctamente.</p></div>';
    }

    // Obtener valores por defecto
    $valores = [
        'dominio_web'         => get_option('dominio_web', 'www.ejemplo.com'),
        'nombre_empresa'      => get_option('nombre_empresa', 'Nombre de la Empresa S.L.'),
        'direccion_empresa'   => get_option('direccion_empresa', 'Calle Ficticia 000, Ciudad, País'),
        'cif_empresa'         => get_option('cif_empresa', 'A12345678'),
        'telefono_empresa'    => get_option('telefono_empresa', '+34 000 000 000'),
        'fecha_accesibilidad' => get_option('fecha_accesibilidad', '00/00/000'),
    ];

    // Formulario HTML
    ?>
    <div class="wrap">
        <h1>Datos Legales</h1>
        <form method="post">
            <?php wp_nonce_field('tl_guardar_datos', 'tl_datos_nonce'); ?>
            <table class="form-table">
                <?php foreach ($valores as $key => $valor): ?>
                    <tr>
                        <th>
                            <label for="<?php echo esc_attr($key); ?>">
                                <?php echo esc_html(ucwords(str_replace('_',' ',$key))); ?>
                            </label>
                        </th>
                        <td>
                            <input type="text" name="<?php echo esc_attr($key); ?>" value="<?php echo esc_attr($valor); ?>" class="regular-text" />
                        </td>
                    </tr>
                <?php endforeach; ?>
            </table>
            <?php submit_button('Guardar'); ?>
        </form>
    </div>
    <?php
}

// ============================================
// 4. Registrar shortcodes dinámicos
// ============================================
function tl_shortcode_datos_legales($atts, $content=null, $tag='') {

    // Array de datos que se pueden reemplazar con shortcodes
    $datos = [
        'dominio_web'         => get_option('dominio_web', 'www.ejemplo.com'),
        'nombre_empresa'      => get_option('nombre_empresa', 'Nombre de la Empresa S.L.'),
        'direccion_empresa'   => get_option('direccion_empresa', 'Calle Ficticia 000, Ciudad, País'),
        'cif_empresa'         => get_option('cif_empresa', 'A12345678'),
        'telefono_empresa'    => get_option('telefono_empresa', '+34 000 000 000'),
        'fecha_accesibilidad' => get_option('fecha_accesibilidad', '00/00/000'),
    ];

    // Retornar valor si existe
    if(array_key_exists($tag,$datos)){
        return esc_html($datos[$tag]);
    }
}

// Registrar todos los shortcodes
foreach([
    'dominio_web',
    'nombre_empresa',
    'direccion_empresa',
    'cif_empresa',
    'telefono_empresa',
    'fecha_accesibilidad'
] as $shortcode){
    add_shortcode($shortcode,'tl_shortcode_datos_legales');
}