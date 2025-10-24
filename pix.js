require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const QRCode = require('qrcode');
const { createPayload } = require('pix-br-code');

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
    console.log(`Bot online! Usuário: ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand()) return;

    if (interaction.commandName === 'pix') {
        try {
            await interaction.deferReply();

            const pixKey = process.env.PIX_KEY;
            const valor = 100.00; // Valor da cobrança
            const descricao = 'Pagamento de serviço'; // Descrição opcional

            // Gerar o payload do Pix
            const payload = createPayload(pixKey, valor, descricao);

            // Gerar o QR Code em formato Base64
            const qrCodeData = await QRCode.toDataURL(payload);

            // Enviar o QR Code como imagem no Discord
            await interaction.editReply({
                content: 'Aqui está seu QR Code Pix:',
                files: [{
                    attachment: Buffer.from(qrCodeData.split(',')[1], 'base64'),
                    name: 'pix.png'
                }]
            });
        } catch (error) {
            console.error(error);
            await interaction.editReply('Ocorreu um erro ao gerar o QR Code.');
        }
    }
});

client.login(process.env.TOKEN);
