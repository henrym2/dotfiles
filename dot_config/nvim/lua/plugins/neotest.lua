return {
  {
    "nvim-neotest/neotest",
    dependencies = {
      "marilari88/neotest-vitest",
    },
    opts = {
      adapters = {
        ["neotest-vitest"] = {
          filter_dir = function(name, rel_path, root)
            return name ~= "node_modules" and name ~= "dist" and name ~= "build"
          end,
        },
      },
    },
    keys = {
      {
        "<leader>st",
        function()
          local state = require("neotest").state
          local items = {}

          for _, adapter_id in ipairs(state.adapter_ids()) do
            local tree = state.positions(adapter_id)
            if tree then
              for _, pos in tree:iter() do
                if pos.type == "test" then
                  local rel = vim.fn.fnamemodify(pos.path, ":~:.")
                  local lnum = pos.range[1] + 1 -- 0-indexed → 1-indexed
                  table.insert(items, {
                    text = pos.name,
                    file = pos.path,
                    lnum = lnum,
                    label = pos.name .. "  " .. rel .. ":" .. lnum,
                  })
                end
              end
            end
          end

          if #items == 0 then
            vim.notify(
              "No tests discovered yet — open some test files first",
              vim.log.levels.WARN
            )
            require("fzf-lua").live_grep({
              prompt = "Search Tests (grep fallback)> ",
              rg_opts = table.concat({
                "--column --line-number --no-heading --color=always --smart-case",
                "-g 'test_*.py' -g '*_test.py'",
                "-g '*.test.ts' -g '*.spec.ts'",
                "-g '*.test.tsx' -g '*.spec.tsx'",
                "-g '*.test.js' -g '*.spec.js'",
                "-g '*_test.go'",
              }, " "),
            })
            return
          end

          local by_label = {}
          local entries = {}
          for _, item in ipairs(items) do
            by_label[item.label] = item
            table.insert(entries, item.label)
          end

          require("fzf-lua").fzf_exec(entries, {
            prompt = "Search Tests> ",
            actions = {
              ["default"] = function(selected)
                local item = by_label[selected[1]]
                if item then
                  vim.cmd("edit " .. vim.fn.fnameescape(item.file))
                  vim.api.nvim_win_set_cursor(0, { item.lnum, 0 })
                end
              end,
            },
          })
        end,
        desc = "Search Tests",
      },
    },
  },
}
