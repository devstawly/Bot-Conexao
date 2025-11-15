const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('canvas');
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

function calculateLevel(xp) {
    return Math.floor(0.1 * Math.sqrt(xp));
}

function xpForNextLevel(level) {
    return Math.pow((level + 1) / 0.1, 2);
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Visualizar seu rank e XP')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Usuário para ver o rank')
                .setRequired(false)),
    
    async execute(interaction) {
        await interaction.deferReply();

        const user = interaction.options.getUser('usuario') || interaction.user;
        const xpData = getXPData();
        const userId = user.id;

        if (!xpData[userId]) {
            xpData[userId] = { xp: 0, level: 0, messages: 0 };
        }

        const userData = xpData[userId];
        const level = calculateLevel(userData.xp);
        const currentLevelXP = Math.pow(level / 0.1, 2);
        const nextLevelXP = xpForNextLevel(level);
        const progressXP = userData.xp - currentLevelXP;
        const neededXP = nextLevelXP - currentLevelXP;
        const percentage = (progressXP / neededXP) * 100;

        const allUsers = Object.entries(xpData)
            .map(([id, data]) => ({ id, xp: data.xp }))
            .sort((a, b) => b.xp - a.xp);
        
        const rank = allUsers.findIndex(u => u.id === userId) + 1;

        const canvas = createCanvas(900, 300);
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#23272A';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#2C2F33';
        ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);

        ctx.strokeStyle = '#7289DA';
        ctx.lineWidth = 5;
        ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

        try {
            const avatar = await loadImage(user.displayAvatarURL({ extension: 'png', size: 256 }));
            ctx.save();
            ctx.beginPath();
            ctx.arc(140, 150, 80, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(avatar, 60, 70, 160, 160);
            ctx.restore();

            ctx.strokeStyle = '#7289DA';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(140, 150, 80, 0, Math.PI * 2);
            ctx.stroke();
        } catch (error) {
            console.error('Erro ao carregar avatar:', error);
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 40px Arial';
        ctx.fillText(user.username, 250, 100);

        ctx.fillStyle = '#7289DA';
        ctx.font = '30px Arial';
        ctx.fillText(`Nível ${level}`, 250, 145);

        ctx.fillStyle = '#AAAAAA';
        ctx.font = '25px Arial';
        ctx.fillText(`Rank #${rank}`, 250, 185);

        const barX = 250;
        const barY = 210;
        const barWidth = 600;
        const barHeight = 40;

        ctx.fillStyle = '#484B4E';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        const gradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
        gradient.addColorStop(0, '#7289DA');
        gradient.addColorStop(1, '#5B6EAE');
        ctx.fillStyle = gradient;
        ctx.fillRect(barX, barY, (barWidth * percentage) / 100, barHeight);

        ctx.strokeStyle = '#7289DA';
        ctx.lineWidth = 3;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px Arial';
        const xpText = `${Math.floor(progressXP)} / ${Math.floor(neededXP)} XP`;
        ctx.fillText(xpText, barX + barWidth / 2 - ctx.measureText(xpText).width / 2, barY + 28);

        const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'rank.png' });

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle(`📊 Rank de ${user.username}`)
            .setDescription(`**Nível:** ${level}\n**XP Total:** ${userData.xp}\n**Mensagens:** ${userData.messages || 0}\n**Posição:** #${rank}`)
            .setImage('attachment://rank.png')
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed], files: [attachment] });
    },
};
