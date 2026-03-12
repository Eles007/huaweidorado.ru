jQuery(document).ready(function($) {
    var $component = $('.wooco-wrap');
    var $form = $('form.cart');
    var $meta = $('.product_meta');
    var $tabs = $('.woocommerce-tabs');
    var $imageWrap = $('.hestia-product-image-wrap');
    var $summary = $('.summary.entry-summary');
    var $shortDesc = $('.woocommerce-product-details__short-description');
    
    // Move elements
    if ($imageWrap.length) {
        if ($component.length) $component.appendTo($imageWrap);
        if ($form.length) $form.appendTo($imageWrap);
        if ($meta.length) $meta.appendTo($imageWrap);
    }
    
    if ($tabs.length && $summary.length) {
        $tabs.appendTo($summary);
    }
    
    // Add order summary table and buttons
    if ($shortDesc.length && $summary.length) {
        $summary.find('.woocommerce-product-details__short-description').after(
            '<div id="orderSummary" class="order-summary"></div>' +
            '<div class="order-buttons">' +
                '<button type="button" class="custom-order-button">Оформить заказ</button>' +
                '<button type="button" class="download-order-button">' +
                    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                        '<polyline points="7 10 12 15 17 10"></polyline>' +
                        '<line x1="12" y1="15" x2="12" y2="3"></line>' +
                    '</svg>' +
                '</button>' +
            '</div>'
        );
    }
    
    // Update order summary table
    function updateOrderSummary() {
        var mainProduct = $('.product_title.entry-title').text().trim();
        var totalPriceText = $('.wooco-total .woocommerce-Price-amount').text().trim();
        
        // Получаем общую цену
        var totalPrice = parseFloat(totalPriceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
        
        var orderItems = [];
        var componentsTotal = 0;
        
        // Собираем составные товары
        $('.wooco_item_selected').each(function() {
            var $item = $(this);
            var name = $item.find('.wooco_component_product_selection_list_item_name').text().trim();
            var priceText = $item.find('.wooco_component_product_selection_list_item_desc').text().trim();
            var $qtyInput = $item.find('.wooco_component_product_qty_input');
            var qty = parseInt($qtyInput.val()) || 1;
            
            if (name && priceText) {
                // Извлекаем числовую цену
                var priceNum = parseFloat(priceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
                // Умножаем на количество
                var totalPrice = priceNum * qty;
                componentsTotal += totalPrice;
                // Форматируем
                var totalPriceFormatted = totalPrice.toLocaleString('ru-RU', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ₽';
                
                orderItems.push({
                    name: name,
                    qty: qty,
                    price: totalPriceFormatted
                });
            }
        });
        
        // Вычисляем базовую цену родительского товара
        var basePrice = totalPrice - componentsTotal;
        var basePriceText = basePrice.toLocaleString('ru-RU', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ₽';
        
        // Строим таблицу
        var html = '<table class="order-table">';
        html += '<thead><tr><th>Товар</th><th>Кол-во</th><th>Цена</th></tr></thead>';
        html += '<tbody>';
        html += '<tr class="main-product"><td>' + mainProduct + '</td><td>1</td><td>' + basePriceText + '</td></tr>';
        
        orderItems.forEach(function(item) {
            html += '<tr><td>' + item.name + '</td><td>' + item.qty + '</td><td>' + item.price + '</td></tr>';
        });
        
        html += '</tbody>';
        html += '<tfoot><tr><td colspan="2"><strong>Итого:</strong></td><td><strong>' + totalPriceText + '</strong></td></tr></tfoot>';
        html += '</table>';
        
        $('#orderSummary').html(html);
    }
    
    // Event listeners for table updates
    $(document).on('wooco_selected wooco_calc_price', updateOrderSummary);
    $(document).on('change input keyup', '.wooco_component_product_qty_input', updateOrderSummary);
    $(document).on('click', '.wooco_component_product_qty_btn', function() {
        setTimeout(updateOrderSummary, 50);
    });
    setInterval(updateOrderSummary, 500);
    setTimeout(updateOrderSummary, 500);
    
    // Mobile layout
    if ($(window).width() <= 768 && $imageWrap.length) {
        if ($shortDesc.length) $shortDesc.prependTo($imageWrap);
        if ($('p.price').length) $('p.price').prependTo($imageWrap);
        if ($('.product_title.entry-title').length) $('.product_title.entry-title').prependTo($imageWrap);
    }
    
    // Remove tabs navigation
    $('.tabs.wc-tabs').remove();
    $('.woocommerce-Tabs-panel').show().css('display', 'block');
    
    // Remove default add to cart for composite products
    if ($component.length) {
        $('.wooco-wrap ~ form.cart button.single_add_to_cart_button, .wooco-wrap ~ form.cart div.quantity').remove();
    }
});
