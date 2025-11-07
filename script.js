// Находим все нужные элементы на странице
const promptInput = document.getElementById('prompt-input');
const generateButton = document.getElementById('generate-button');
const loader = document.getElementById('loader');
const resultImage = document.getElementById('result-image');

// Вешаем событие на кнопку "Создать"
generateButton.addEventListener('click', () => {
    const prompt = promptInput.value;
    if (!prompt) {
        alert('введи описание картинки');
        return;
    }
    
    // Вызываем функцию генерации
    generateImage(prompt);
});

async function generateImage(prompt) {
    // 1. Прячем старую картинку и кнопку
    resultImage.innerHTML = ''; // Очищаем место от старой картинки
    generateButton.disabled = true; // Выключаем кнопку
    
    // 2. Показываем лоадер "Погодь, решается..."
    loader.classList.remove('hidden');

    try {
        // 3. Отправляем запрос на наш собственный Netlify Function
        const response = await fetch('/.netlify/functions/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt })
        });

        if (!response.ok) {
            // Если сервер вернул ошибку
            throw new Error(`Ошибка: ${response.statusText}`);
        }

        // 4. Получаем картинку в бинарном формате (blob)
        const imageBlob = await response.blob();
        
        // 5. Создаем из "блоба" локальный URL и показываем картинку
        const imageUrl = URL.createObjectURL(imageBlob);
        resultImage.innerHTML = `<img src="${imageUrl}" alt="Сгенерированное изображение">`;

    } catch (error) {
        // 6. Если что-то пошло не так, показываем ошибку
        console.error(error);
        resultImage.innerHTML = `<p style="color: red;">Упс, что-то пошло не так. Попробуй еще раз.</p>`;
    
    } finally {
        // 7. В любом случае, прячем лоадер и включаем кнопку
        loader.classList.add('hidden');
        generateButton.disabled = false;
    }
}