const { EmbedBuilder, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('../config.js');

const xpFile = path.join(__dirname, '../xp.json');
const cooldowns = new Map();
const autoRoleChecked = new Set();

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
    name: Events.MessageCreate,
    async execute(message, client) {
        if (!message.author || message.author.bot) return;
        if (!message.guild) return;

        if (!autoRoleChecked.has(message.author.id)) {
            autoRoleChecked.add(message.author.id);
            
            try {
                const member = message.member;
                const missingRoles = [];

                for (const roleId of config.autoRoles) {
                    if (!member.roles.cache.has(roleId)) {
                        const role = message.guild.roles.cache.get(roleId);
                        if (role) {
                            missingRoles.push(role);
                        }
                    }
                }

                if (missingRoles.length > 0) {
                    for (const role of missingRoles) {
                        try {
                            await member.roles.add(role);
                            console.log(`✅ Auto-role adicionado: ${role.name} para ${member.user.tag}`);
                        } catch (roleError) {
                            if (roleError.code === 50013) {
                                console.error(`⚠️ Sem permissão para adicionar o cargo "${role.name}"`);
                            } else {
                                console.error(`Erro ao adicionar cargo ${role.id}:`, roleError.message);
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Erro ao verificar auto-roles:', error);
            }
        }

        if (message.mentions.has(client.user)) {
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('👋 Olá! Eu sou o bot!')
                .setDescription(`Olá ${message.author}! Precisa de ajuda?\n\nUse o comando </ajuda:0> para ver todos os meus comandos disponíveis!`)
                .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: `Solicitado por ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();

            await message.reply({ embeds: [embed] });
        }

        const userId = message.author.id;
        const now = Date.now();
        const cooldownAmount = 60000;

        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + cooldownAmount;
            if (now < expirationTime) {
                return;
            }
        }

        cooldowns.set(userId, now);

        const xpData = getXPData();

        if (!xpData[userId]) {
            xpData[userId] = { xp: 0, level: 0, messages: 0 };
        }

        const xpGain = Math.floor(Math.random() * 15) + 10;
        const oldLevel = calculateLevel(xpData[userId].xp);
        
        xpData[userId].xp += xpGain;
        xpData[userId].messages += 1;
        
        const newLevel = calculateLevel(xpData[userId].xp);

        saveXPData(xpData);

        if (newLevel > oldLevel) {
            const levelUpEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🎉 Level Up!')
                .setDescription(`Parabéns ${message.author}! Você subiu para o **Nível ${newLevel}**!`)
                .addFields(
                    { name: '📊 XP Total', value: `${xpData[userId].xp} XP`, inline: true },
                    { name: '💬 Mensagens', value: `${xpData[userId].messages}`, inline: true }
                )
                .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: 'Continue ativo para ganhar mais XP!' })
                .setTimestamp();

            await message.channel.send({ embeds: [levelUpEmbed] });
        }
    },
};
