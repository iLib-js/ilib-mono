const { tsJestE2eConfig } = require("ilib-internal");

const config = {
    ...tsJestE2eConfig,
    displayName: {
        name: "ilib-loctool-sectioned-text e2e",
        color: "cyan",
    },
};

module.exports = config;
