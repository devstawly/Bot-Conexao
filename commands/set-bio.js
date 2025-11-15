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
        .setName('set-bio')
        .setDescription('Define a biografia do seu perfil')
        .addStringOption(option =>
            option
                .setName('texto')
                .setDescription('Sua biografia (máximo 100 caracteres)')
                .setRequired(true)
                .setMaxLength(100)
        ),

    async execute(interaction) {
        const bioText = interaction.options.getString('texto');
        
        const profiles = getProfiles();
        
        if (!profiles[interaction.user.id]) {
            profiles[interaction.user.id] = {
                background: 'default',
                bio: 'Sem biografia definida',
                cor: '#5865F2'
            };
        }
        
        profiles[interaction.user.id].bio = bioText;
        saveProfiles(profiles);

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setDescription(`✅ Biografia atualizada com sucesso!\n\n**Nova bio:** ${bioText}\n\nUse \`/perfil\` para visualizar as mudanças.`);

        await interaction.reply({ embeds: [embed], flags: 64 });
    },
};
