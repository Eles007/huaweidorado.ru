jQuery(document).ready(function($) {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var $modal, $form, $message;
    
    // Add modal HTML
    $('body').append(`
        <div id="orderModal" class="order-modal">
            <div class="order-modal-content">
                <span class="order-modal-close">&times;</span>
                <h2>Отправить заказ</h2>
                <form id="orderForm">
                    <div class="form-field">
                        <input type="text" name="customer_name" placeholder="Ваше имя" required>
                        <span class="error-msg"></span>
                    </div>
                    <div class="form-field">
                        <input type="tel" name="customer_phone" placeholder="Ваш телефон" required>
                        <span class="error-msg"></span>
                    </div>
                    <div class="form-field">
                        <input type="email" name="customer_email" placeholder="Ваш email" required>
                        <span class="error-msg"></span>
                    </div>
                    <button type="submit">
                        <span class="btn-text">Отправить</span>
                        <span class="btn-loader"></span>
                    </button>
                </form>
                <div id="orderModalMessage" class="order-modal-message"></div>
            </div>
        </div>
    `);
    
    $modal = $('#orderModal');
    $form = $('#orderForm');
    $message = $('#orderModalMessage');
    
    function validateField($field, isValid, errorText) {
        if (isValid) {
            $field.removeClass('invalid').find('.error-msg').text('');
        } else {
            $field.addClass('invalid').find('.error-msg').text(errorText);
        }
    }
    
    // Name validation
    $(document).on('input', 'input[name="customer_name"]', function() {
        var $field = $(this).closest('.form-field');
        var val = $(this).val().replace(/[^а-яА-ЯёЁa-zA-Z\s]/g, '');
        $(this).val(val);
        validateField($field, val.length === 0 || val.length >= 2, 'Минимум 2 символа');
    });
    
    // Phone validation
    $(document).on('input', 'input[name="customer_phone"]', function() {
        var $field = $(this).closest('.form-field');
        var input = $(this).val().replace(/\D/g, '');
        
        if (input.length > 0) {
            if (input[0] === '8') input = '7' + input.slice(1);
            if (input[0] !== '7') input = '7' + input;
            
            var formatted = '+7';
            if (input.length > 1) formatted += '-' + input.slice(1, 4);
            if (input.length > 4) formatted += '-' + input.slice(4, 7);
            if (input.length > 7) formatted += '-' + input.slice(7, 9);
            if (input.length > 9) formatted += '-' + input.slice(9, 11);
            
            $(this).val(formatted);
            validateField($field, input.length === 11, 'Некорректный номер телефона');
        } else {
            $(this).val('');
            $field.removeClass('invalid').find('.error-msg').text('');
        }
    });
    
    // Email validation
    $(document).on('input', 'input[name="customer_email"]', function() {
        var $field = $(this).closest('.form-field');
        var val = $(this).val().trim();
        validateField($field, val.length === 0 || emailRegex.test(val), 'Некорректный email');
    });
    
    // Open modal
    $(document).on('click', '.custom-order-button', function(e) {
        e.preventDefault();
        $modal.fadeIn();
    });
    
    // Close modal
    $(document).on('click', '.order-modal-close, .order-modal', function(e) {
        if (e.target === this) {
            $modal.fadeOut();
        }
    });
    
    // Form submission
    $form.on('submit', function(e) {
        e.preventDefault();
        
        var name = $('input[name="customer_name"]').val().trim();
        var phone = $('input[name="customer_phone"]').val().replace(/\D/g, '');
        var email = $('input[name="customer_email"]').val().trim();
        
        if (name.length < 2 || phone.length !== 11 || !emailRegex.test(email)) return false;
        
        var $btn = $(this).find('button[type="submit"]');
        $btn.addClass('loading').prop('disabled', true);
        
        $.post('/wp-admin/admin-ajax.php', {
            action: 'send_custom_order',
            customer_name: name,
            customer_phone: phone,
            customer_email: email,
            order_html: $('#orderSummary').html()
        }, function(response) {
            $btn.removeClass('loading').prop('disabled', false);
            
            var messageHtml = response.success 
                ? '<div class="success-message"><svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#4CAF50"/><path d="M20 30 L27 37 L40 24" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/></svg><h3>Заказ успешно отправлен!</h3><p>Мы свяжемся с вами в ближайшее время</p></div>'
                : '<div class="error-message"><svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#f44336"/><path d="M20 20 L40 40 M40 20 L20 40" stroke="white" stroke-width="4" stroke-linecap="round"/></svg><h3>Ошибка отправки</h3><p>Попробуйте еще раз</p></div>';
            
            $message.html(messageHtml);
            $form.hide();
            
            if (response.success) {
                setTimeout(function() {
                    $modal.fadeOut();
                    $form[0].reset();
                    $form.show();
                    $message.html('');
                }, 2500);
            }
        });
    });
});
