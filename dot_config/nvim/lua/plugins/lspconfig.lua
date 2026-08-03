return {
  {
    "neovim/nvim-lspconfig",
    opts = {
      servers = {
        basedpyright = {
          settings = {
            basedpyright = {
              analysis = {
                autoImportCompletions = true,
                typeCheckingMode = "standard",
                autoSearchPaths = true,
                useLibraryCodeForTypes = true,
                diagnosticMode = "workspace",
                diagnosticSeverityOverrides = {
                  reportUnusedCallResult = "none", -- unused return values
                  reportUnknownMemberType = "none", -- partially unknown attributes
                  reportUnknownVariableType = "none", -- partially unknown variables/returns
                  reportUnknownReturnType = "none", -- partially unknown variables/returns
                  reportUnknownArgumentType = "none", -- unknown argument types
                  reportAny = "none", -- Any-typed expressions
                },
              },
            },
          },
        },
      },
    },
  },
}
