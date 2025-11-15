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
        .setName('set-background')
        .setDescription('Define o background do seu perfil')
        .addStringOption(option =>
            option
                .setName('tipo')
                .setDescription('Escolha um background')
                .setRequired(true)
                .addChoices(
                    { name: '🌅 Padrão (Gradiente Roxo)', value: 'default' },
                    { name: '🌊 Oceano Azul', value: '#1e3a8a' },
                    { name: '🌲 Floresta Verde', value: '#065f46' },
                    { name: '🔥 Fogo Vermelho', value: '#991b1b' },
                    { name: '🌙 Noite Escura', value: '#1f2937' },
                    { name: '🌸 Rosa Suave', value: '#9f1239' },
                    { name: '☀️ Laranja Vibrante', value: '#c2410c' },
                    { name: '💜 Roxo Real', value: '#6b21a8' },
                    { name: '🖤 Preto Total', value: '#000000' },
                )
        ),

    async execute(interaction) {
        const backgroundType = interaction.options.getString('tipo');
        
        const profiles = getProfiles();
        
        if (!profiles[interaction.user.id]) {
            profiles[interaction.user.id] = {
                background: 'default',
                bio: 'Sem biografia definida',
                cor: '#5865F2'
            };
        }
        
        profiles[interaction.user.id].background = backgroundType;
        saveProfiles(profiles);

        const backgroundNames = {
            'default': '🌅 Padrão (Gradiente Roxo)',
            '#1e3a8a': '🌊 Oceano Azul',
            '#065f46': '🌲 Floresta Verde',
            '#991b1b': '🔥 Fogo Vermelho',
            '#1f2937': '🌙 Noite Escura',
            '#9f1239': '🌸 Rosa Suave',
            '#c2410c': '☀️ Laranja Vibrante',
            '#6b21a8': '💜 Roxo Real',
            '#000000': '🖤 Preto Total'
        };

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setDescription(`✅ Background do perfil alterado para **${backgroundNames[backgroundType]}**!\n\nUse \`/perfil\` para visualizar as mudanças.`);

        await interaction.reply({ embeds: [embed], flags: 64 });
    },
};
