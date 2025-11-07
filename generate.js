
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Наша главная функция
exports.handler = async (event, context) => {
    // 1. Получаем наш секретный ключ (мы добавим его в Netlify на Шаге 4)
    const HUGGINGFACE_TOKEN = process.env.HUGGINGFACE_TOKEN;
    
    // 2. Получаем 'prompt' от пользователя из фронтенда
    let prompt;
    try {
        const body = JSON.parse(event.body);
        prompt = body.prompt;
    } catch (e) {
        return { statusCode: 400, body: 'Неверный запрос (JSON)' };
    }

    // 3. Адрес модели на Hugging Face
    const modelApiUrl = 'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2-1';

    try {
        // 4. Отправляем запрос на Hugging Face, используя наш ключ
        const response = await fetch(modelApiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${HUGGINGFACE_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ inputs: prompt })
        });

        // 5. Если Hugging Face вернул ошибку (например, модель занята)
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Hugging Face Error:', errorText);
            // Часто бывает ошибка "model is loading", можно попросить подождать
            if (response.status === 503) {
                 return { statusCode: 503, body: 'Модель загружается жди 1мин' };
            }
            return { statusCode: response.status, body: `Ошибка от AI: ${errorText}` };
        }

        // 6. Получаем картинку как бинарный буфер
        const imageBuffer = await response.arrayBuffer();

        // 7. Отправляем картинку обратно на фронтенд
        return {
            statusCode: 200,
            headers: { 'Content-Type': 'image/jpeg' },
            body: Buffer.from(imageBuffer).toString('base64'), // Кодируем в base64
            isBase64Encoded: true
        };

    } catch (error) {
        console.error('Внутренняя ошибка:', error);
        return { statusCode: 500, body: `Внутренняя ошибка сервера: ${error.message}` };
    }
};