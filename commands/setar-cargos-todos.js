const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setar-cargos-todos')
        .setDescription('Adiciona cargos específicos a todos os membros do servidor')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply();

        const roleIds = ['1385319182274662400', '1428773716904513546'];
        
        try {
            const guild = interaction.guild;
            await guild.members.fetch();
            
            const members = guild.members.cache.filter(member => !member.user.bot);
            const roles = roleIds.map(id => guild.roles.cache.get(id)).filter(role => role);

            if (roles.length !== roleIds.length) {
                return await interaction.editReply({
                    content: '❌ Um ou mais cargos não foram encontrados no servidor.'
                });
            }

            let sucessos = 0;
            let erros = 0;
            let jaTemCargo = 0;

            await interaction.editReply(`⏳ Adicionando cargos a ${members.size} membros...`);

            for (const [, member] of members) {
                try {
                    const cargosParaAdicionar = roles.filter(role => !member.roles.cache.has(role.id));
                    
                    if (cargosParaAdicionar.length === 0) {
                        jaTemCargo++;
                        continue;
                    }

                    await member.roles.add(cargosParaAdicionar);
                    sucessos++;
                    
                    if ((sucessos + erros + jaTemCargo) % 10 === 0) {
                        await interaction.editReply(
                            `⏳ Progresso: ${sucessos + erros + jaTemCargo}/${members.size} membros processados...`
                        );
                    }
                } catch (error) {
                    console.error(`Erro ao adicionar cargo a ${member.user.tag}:`, error);
                    erros++;
                }
            }

            const embed = {
                color: 0x00ff00,
                title: '✅ Cargos Adicionados',
                description: `Processo concluído!`,
                fields: [
                    {
                        name: '👥 Total de Membros',
                        value: `${members.size}`,
                        inline: true
                    },
                    {
                        name: '✅ Cargos Adicionados',
                        value: `${sucessos}`,
                        inline: true
                    },
                    {
                        name: '✔️ Já Possuíam',
                        value: `${jaTemCargo}`,
                        inline: true
                    },
                    {
                        name: '❌ Erros',
                        value: `${erros}`,
                        inline: true
                    },
                    {
                        name: '🎭 Cargos',
                        value: roles.map(r => r.toString()).join(', '),
                        inline: false
                    }
                ],
                timestamp: new Date()
            };

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Erro ao setar cargos:', error);
            await interaction.editReply({
                content: '❌ Ocorreu um erro ao processar os cargos.'
            });
        }
    },
};
