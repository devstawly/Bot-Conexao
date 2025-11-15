const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ajuda')
        .setDescription('Mostra todos os comandos disponíveis do bot'),
    
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('📖 Central de Ajuda - Comandos')
            .setDescription('Aqui estão todos os comandos disponíveis do bot:')
            .setThumbnail(interaction.client.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { 
                    name: '🛡️ Moderação', 
                    value: '`/ban` - Banir um usuário do servidor\n`/unban` - Desbanir um usuário pelo ID\n`/kick` - Expulsar um usuário do servidor\n`/limpar` - Deletar mensagens em massa (1-100)\n`/castigar` - Aplicar timeout em um usuário\n`/descastigar` - Remover timeout de um usuário\n`/avisar` - Aplicar aviso (3 avisos = ban automático)\n`/avisos` - Ver avisos de um usuário\n`/remover-aviso` - Remover um aviso específico\n`/limpar-avisos` - Limpar todos os avisos (Admin)\n`/trancar` - Trancar um canal de texto\n`/destrancar` - Destrancar um canal de texto', 
                    inline: false 
                },
                { 
                    name: '⚙️ Configuração', 
                    value: '`/setup-ticket` - Configurar sistema de tickets\n`/setup-denuncia` - Configurar sistema de denúncias\n`/criar-embed` - Criar embeds personalizados\n`/regras` - Exibir as regras do servidor', 
                    inline: false 
                },
                { 
                    name: '🎮 Utilidades', 
                    value: '`/sorteio` - Criar sorteio interativo\n`/ping` - Verificar latência do bot\n`/botinfo` - Informações sobre o bot\n`/serverinfo` - Informações do servidor\n`/status` - Status completo do servidor CR:MP (Admin)', 
                    inline: false 
                },
                { 
                    name: '💖 Interação Social', 
                    value: '`/beijar` - Beije alguém especial com GIFs de anime! 💋\n`/abracar` - Dê um abraço caloroso em alguém! 🤗\n`/tapear` - Dê um tapa em alguém! 👋\n*Todos incluem botão de retribuir!*', 
                    inline: false 
                },
                { 
                    name: '⭐ Sistema de XP', 
                    value: '`/rank` - Ver seu rank e XP com card visual\n`/leaderboard` - Ver top 10 ranking de XP\n`/setxp` - Definir XP de um usuário (Admin)\n`/removexp` - Remover XP de um usuário (Admin)', 
                    inline: false 
                },
                { 
                    name: '👤 Sistema de Perfil', 
                    value: '`/perfil` - Visualizar perfil com card personalizado\n`/set-background` - Alterar background do perfil\n`/set-bio` - Definir biografia do perfil\n`/set-cor` - Alterar cor de destaque do perfil', 
                    inline: false 
                },
                { 
                    name: '👑 Administração', 
                    value: '`/setar-cargos-todos` - Adicionar cargos específicos a todos os membros (Admin)', 
                    inline: false 
                },
                { 
                    name: '❓ Suporte', 
                    value: 'Precisa de ajuda? Use `/setup-ticket` para criar o sistema de atendimento!', 
                    inline: false 
                }
            )
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
