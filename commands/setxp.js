const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const xpFile = path.join(__dirname, '../xp.json');

function getXPData() {
    if (!fs.existsSync(xpFile)) {
        fs.writeFileSync(xpFile, '{}');
        return {};
    }
    return JSON.parse(fs.readFileSync(xpFile, 'utf8'));
}

function saveXPData(data) {
    fs.writeFileSync(xpFile, JSON.stringify(data, null, 2));
}

function calculateLevel(xp) {
    return Math.floor(0.1 * Math.sqrt(xp));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setxp')
        .setDescription('Define o XP de um usuário')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Usuário para definir XP')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('quantidade')
                .setDescription('Quantidade de XP')
                .setRequired(true)
                .setMinValue(0)),
    
    async execute(interaction) {
        const user = interaction.options.getUser('usuario');
        const amount = interaction.options.getInteger('quantidade');

        const xpData = getXPData();
        
        if (!xpData[user.id]) {
            xpData[user.id] = { xp: 0, level: 0, messages: 0 };
        }

        const oldXP = xpData[user.id].xp;
        const oldLevel = calculateLevel(oldXP);

        xpData[user.id].xp = amount;
        xpData[user.id].level = calculateLevel(amount);

        saveXPData(xpData);

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('✅ XP Definido')
            .setDescription(`O XP de ${user} foi atualizado com sucesso!`)
            .addFields(
                { name: '👤 Usuário', value: user.tag, inline: true },
                { name: '📊 XP Anterior', value: `${oldXP} XP (Nível ${oldLevel})`, inline: true },
                { name: '📈 Novo XP', value: `${amount} XP (Nível ${xpData[user.id].level})`, inline: true },
                { name: '🛠️ Definido por', value: interaction.user.tag, inline: false }
            )
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Ação realizada por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
