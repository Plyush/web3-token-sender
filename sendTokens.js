// sendTokens.js

import { ethers } from 'ethers';
import * as dotenv from 'dotenv';

// Завантаження змінних оточення з .env
dotenv.config();

// Конфігурація з .env
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const RPC_URL = process.env.RPC_URL;

/**
 * Надсилає нативну валюту (ETH, BNB, MATIC тощо) у Web3 мережі.
 * * @param {string} recipientAddress Публічний ключ отримувача.
 * @param {string} amountInEth Сума переказу в ETH (або нативній валюті мережі).
 */
async function sendNativeToken(recipientAddress, amountInEth) {
    if (!PRIVATE_KEY || !RPC_URL) {
        console.error("🔴 Помилка: Не знайдено PRIVATE_KEY або RPC_URL у файлі .env.");
        return;
    }

    if (recipientAddress === undefined || amountInEth === undefined) {
        console.error("🔴 Помилка: Не вказано всі необхідні аргументи (адреса отримувача та сума).");
        console.error("Використання: node sendTokens.js <АДРЕСА_ОТРИМУВАЧА> <СУМА>");
        return;
    }

    try {
        console.log(`🚀 Починаємо транзакцію...`);
        // Виведення адреси відправника для перевірки
        const senderAddress = new ethers.Wallet(PRIVATE_KEY).address;
        console.log(`   Відправник: ${senderAddress}`);
        console.log(`   Отримувач: ${recipientAddress}`);
        console.log(`   Сума: ${amountInEth} ETH`);
        
        // 1. Створення провайдера (Provider) - підключення до ноди блокчейну
        const provider = new ethers.JsonRpcProvider(RPC_URL);

        // 2. Створення гаманця (Signer) - об'єкт для підписання транзакцій
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

        // 3. Форматування суми (перетворення з 'ETH' у 'wei')
        // parseEther конвертує рядок "1.0" у BigInt, необхідний блокчейну.
        const amountWei = ethers.parseEther(amountInEth);

        // 4. Об'єкт транзакції
        const tx = {
            to: recipientAddress,
            value: amountWei,
        };

        // 5. Надсилання транзакції
        // wallet.sendTransaction підписує та надсилає транзакцію в мережу.
        const transactionResponse = await wallet.sendTransaction(tx);

        console.log(`✅ Транзакція успішно надіслана!`);

        // 6. Виведення TX hash у консоль
        const txHash = transactionResponse.hash;
        console.log(`   TX Hash (очікуємо підтвердження): ${txHash}`);

        // Очікування підтвердження транзакції (включення в блок)
        console.log("⏳ Очікуємо підтвердження транзакції (може зайняти деякий час)...");
        const receipt = await transactionResponse.wait();

        if (receipt && receipt.status === 1) {
             console.log("🎉 Транзакція підтверджена!");
        } else {
             // Це зазвичай рідко відбувається після успішної відправки, 
             // але покриває випадок скасованої транзакції.
             console.log("❌ Транзакція скасована або не була підтверджена.");
        }


    } catch (error) {
        // 7. Обробка помилок
        console.error("\n❌ Виникла помилка під час відправки транзакції:");
        
        // Виведення читабельного повідомлення про помилку
        if (error.reason) {
            console.error(`   Причина помилки (ethers.js): ${error.reason}`);
        } else if (error.message && error.message.includes('insufficient funds')) {
            console.error("   Помилка: Недостатньо коштів на балансі відправника.");
        } else {
            console.error(error.message);
        }
        
        console.error("   Переконайтеся, що PRIVATE_KEY, RPC_URL та адреса отримувача вказані правильно.");
    }
}

// --- Запуск Скрипта ---

// Вхідні дані беруться з аргументів командного рядка (process.argv[2] та process.argv[3])
const recipient = process.argv[2]; 
const amount = process.argv[3]; 

// Викликаємо основну функцію
sendNativeToken(recipient, amount);