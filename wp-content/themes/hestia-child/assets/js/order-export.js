jQuery(document).ready(function($) {
    $(document).on('click', '.download-order-button', function() {
        var table = $('#orderSummary table.order-table')[0];
        
        if (!table) {
            alert('Таблица пуста');
            return;
        }
        
        if (typeof XLSX === 'undefined') {
            alert('Библиотека экспорта не загружена');
            return;
        }
        
        // Конвертируем таблицу в Excel
        var wb = XLSX.utils.table_to_book(table, {sheet: "Заказ"});
        
        // Генерируем имя файла с датой
        var date = new Date();
        var filename = 'заказ_' + 
                       date.getFullYear() + 
                       ('0' + (date.getMonth()+1)).slice(-2) + 
                       ('0' + date.getDate()).slice(-2) + 
                       '_' + 
                       ('0' + date.getHours()).slice(-2) + 
                       ('0' + date.getMinutes()).slice(-2) + 
                       '.xlsx';
        
        // Скачиваем файл
        XLSX.writeFile(wb, filename);
    });
});
