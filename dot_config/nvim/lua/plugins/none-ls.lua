return {
  "nvimtools/none-ls.nvim",
  opts = function(_, opts)
    -- Just remove pycodestyle manually
    opts.sources = vim.tbl_filter(function(source)
      return source.name ~= "pycodestyle"
    end, opts.sources or {})
  end,
}
