return {
  "folke/sidekick.nvim",
  keys = {
    {
      "<leader>as",
      function()
        require("sidekick.cli").toggle()
      end,
      desc = "Toggle Sidekick",
    },
  },
}
