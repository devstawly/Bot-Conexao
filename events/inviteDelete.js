module.exports = {
    name: 'inviteDelete',
    async execute(invite, client) {
        const invites = client.invites.get(invite.guild.id);
        invites.delete(invite.code);
    },
};
