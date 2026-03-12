<?php
// Enqueue parent and child theme styles
add_action('wp_enqueue_scripts', function() {
    wp_enqueue_style('hestia-parent-style', get_template_directory_uri() . '/style.css');
    wp_enqueue_style('hestia-child-style', get_stylesheet_uri());
    
    // Enqueue header logo styles
    wp_enqueue_style('header-logo', get_stylesheet_directory_uri() . '/assets/css/header-logo.css', array(), '1.0');
    
    // Enqueue footer script
    wp_enqueue_style('footer-customizer', get_stylesheet_directory_uri() . '/assets/css/footer.css', array(), '1.0');
    wp_enqueue_script('footer-customizer', get_stylesheet_directory_uri() . '/assets/js/footer.js', array('jquery'), '1.0', true);
    wp_localize_script('footer-customizer', 'footerData', array(
        'copyright' => '© ' . date('Y') . ' Ваша компания. Все права защищены. | Разработано <a href="https://max.ru/u/f9LHodD0cOJkSCj8hD9uBRCOAnwx-vPCTmn_5qIAxoK4AkaGUY9PtP-dH68" target="_blank">Худайбердиевым Э.Б. <img src="https://logo-teka.com/wp-content/uploads/2025/07/max-messenger-sign-logo.svg" alt="Max" /></a>'
    ));
    
    // Enqueue custom CSS and JS only for composite products
    if (is_product()) {
        global $post;
        $product = wc_get_product($post->ID);
        if ($product && $product->get_type() === 'composite') {
            wp_enqueue_style('product-customizer', get_stylesheet_directory_uri() . '/assets/css/product-customizer.css', array(), '1.0');
            wp_enqueue_script('product-customizer', get_stylesheet_directory_uri() . '/assets/js/product-customizer.js', array('jquery'), '1.0', true);
            
            wp_enqueue_style('order-modal', get_stylesheet_directory_uri() . '/assets/css/order-modal.css', array(), '1.2');
            wp_enqueue_script('order-modal', get_stylesheet_directory_uri() . '/assets/js/order-modal.js', array('jquery'), '1.2', true);
            
            wp_enqueue_script('xlsx', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', array(), '0.18.5', true);
            wp_enqueue_script('order-export', get_stylesheet_directory_uri() . '/assets/js/order-export.js', array('jquery', 'xlsx'), '1.0', true);
        }
    }
}, 20);

// AJAX handler for custom order
add_action('wp_ajax_send_custom_order', 'handle_custom_order');
add_action('wp_ajax_nopriv_send_custom_order', 'handle_custom_order');

function handle_custom_order() {
    $customer_name = sanitize_text_field($_POST['customer_name']);
    $customer_phone = sanitize_text_field($_POST['customer_phone']);
    $customer_email = sanitize_email($_POST['customer_email']);
    $order_html = $_POST['order_html'];
    
    $admin_email = get_option('admin_email');
    $subject = 'Новый заказ от ' . $customer_name;
    
    // Загружаем шаблон письма
    $template = file_get_contents(get_stylesheet_directory() . '/email-template.html');
    
    // Заменяем плейсхолдеры
    $message = str_replace(
        array('{{customer_name}}', '{{customer_phone}}', '{{customer_email}}', '{{order_html}}', '{{year}}'),
        array($customer_name, $customer_phone, $customer_email, $order_html, date('Y')),
        $template
    );
    
    $headers = array(
        'Content-Type: text/html; charset=UTF-8',
        'Reply-To: ' . $customer_name . ' <' . $customer_email . '>'
    );
    
    if (wp_mail($admin_email, $subject, $message, $headers)) {
        wp_send_json_success();
    } else {
        wp_send_json_error('Не удалось отправить email');
    }
}