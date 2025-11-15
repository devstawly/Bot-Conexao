module.exports = {
    name: 'inviteCreate',
    async execute(invite, client) {
        const invites = client.invites.get(invite.guild.id);
        invites.set(invite.code, invite.uses);
    },
};
