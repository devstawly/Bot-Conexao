const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const profilesPath = path.join(__dirname, '..', 'profiles.json');

function getProfiles() {
    if (!fs.existsSync(profilesPath)) {
        fs.writeFileSync(profilesPath, JSON.stringify({}));
        return {};
    }
    return JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
}

function saveProfiles(profiles) {
    fs.writeFileSync(profilesPath, JSON.stringify(profiles, null, 2));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-cor')
        .setDescription('Define a cor de destaque do seu perfil')
        .addStringOption(option =>
            option
                .setName('cor')
                .setDescription('Escolha uma cor')
                .setRequired(true)
                .addChoices(
                    { name: '🔵 Azul Discord', value: '#5865F2' },
                    { name: '🔴 Vermelho', value: '#ef4444' },
                    { name: '🟢 Verde', value: '#22c55e' },
                    { name: '🟡 Amarelo', value: '#eab308' },
                    { name: '🟣 Roxo', value: '#a855f7' },
                    { name: '🟠 Laranja', value: '#f97316' },
                    { name: '🩷 Rosa', value: '#ec4899' },
                    { name: '🔵 Ciano', value: '#06b6d4' },
                    { name: '⚪ Branco', value: '#ffffff' },
                )
        ),

    async execute(interaction) {
        const color = interaction.options.getString('cor');
        
        const profiles = getProfiles();
        
        if (!profiles[interaction.user.id]) {
            profiles[interaction.user.id] = {
                background: 'default',
                bio: 'Sem biografia definida',
                cor: '#5865F2'
            };
        }
        
        profiles[interaction.user.id].cor = color;
        saveProfiles(profiles);

        const embed = new EmbedBuilder()
            .setColor(color)
            .setDescription(`✅ Cor de destaque atualizada com sucesso!\n\nUse \`/perfil\` para visualizar as mudanças.`);

        await interaction.reply({ embeds: [embed], flags: 64 });
    },
};
