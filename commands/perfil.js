const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const Canvas = require('canvas');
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
        .setName('perfil')
        .setDescription('Visualiza o perfil de um usuário')
        .addUserOption(option =>
            option
                .setName('usuario')
                .setDescription('Usuário para ver o perfil (deixe vazio para ver o seu)')
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply();

        const targetUser = interaction.options.getUser('usuario') || interaction.user;
        const member = await interaction.guild.members.fetch(targetUser.id);
        
        const profiles = getProfiles();
        const userProfile = profiles[targetUser.id] || {
            background: 'default',
            bio: 'Sem biografia definida',
            cor: '#5865F2'
        };

        try {
            const xpData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'xp.json'), 'utf8'));
            const userXP = xpData[targetUser.id] || { xp: 0, level: 1 };

            const canvas = Canvas.createCanvas(900, 350);
            const ctx = canvas.getContext('2d');

            // Background
            if (userProfile.background === 'default') {
                const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
                gradient.addColorStop(0, '#667eea');
                gradient.addColorStop(1, '#764ba2');
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = userProfile.background;
            }
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Semi-transparent overlay
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Avatar circle background
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(125, 125, 85, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();

            // Avatar
            const avatar = await Canvas.loadImage(
                targetUser.displayAvatarURL({ extension: 'png', size: 256 })
            );
            ctx.save();
            ctx.beginPath();
            ctx.arc(125, 125, 80, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(avatar, 45, 45, 160, 160);
            ctx.restore();

            // Username
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 36px Arial';
            ctx.fillText(targetUser.username, 240, 80);

            // Tag
            ctx.fillStyle = '#b9bbbe';
            ctx.font = '24px Arial';
            ctx.fillText(`#${targetUser.discriminator}`, 240, 110);

            // Bio box
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(240, 130, 630, 80);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px Arial';
            const bioLines = wrapText(ctx, userProfile.bio, 610);
            bioLines.slice(0, 2).forEach((line, i) => {
                ctx.fillText(line, 250, 160 + (i * 30));
            });

            // Stats box
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(30, 240, 840, 80);

            // Level
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('Nível', 60, 270);
            ctx.font = 'bold 32px Arial';
            ctx.fillStyle = userProfile.cor;
            ctx.fillText(userXP.level.toString(), 60, 305);

            // XP
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('XP Total', 200, 270);
            ctx.font = 'bold 32px Arial';
            ctx.fillStyle = userProfile.cor;
            ctx.fillText(userXP.xp.toString(), 200, 305);

            // Roles
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('Cargos', 380, 270);
            ctx.font = '20px Arial';
            ctx.fillText(member.roles.cache.size.toString(), 380, 305);

            // Join date
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('Membro desde', 550, 270);
            ctx.font = '18px Arial';
            const joinDate = new Date(member.joinedAt).toLocaleDateString('pt-BR');
            ctx.fillText(joinDate, 550, 305);

            const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'perfil.png' });

            await interaction.editReply({ files: [attachment] });

        } catch (error) {
            console.error('Erro ao criar perfil:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setDescription('❌ Erro ao criar o card de perfil!');
            
            await interaction.editReply({ embeds: [errorEmbed] });
        }
    },
};

function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + ' ' + word).width;
        if (width < maxWidth) {
            currentLine += ' ' + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    return lines;
}
