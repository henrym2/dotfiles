local function open_docker_logs(container)
  Snacks.terminal(
    { "docker", "logs", "--follow", "--tail", "900", container },
    {
      interactive = false,
      auto_close = false,
      win = {
        position = "float",
        title = " docker: " .. container .. " ",
        keys = {
          ["<C-t>"] = {
            function(self)
              local buf = self.buf
              self:hide()
              Snacks.win({
                buf = buf,
                position = "bottom",
                title = " docker: " .. container .. " ",
              })
            end,
            mode = { "n", "t" },
            desc = "Snap to bottom",
          },
        },
      },
    }
  )
end

local function container_picker()
  local containers = vim.fn.systemlist("docker ps --format '{{.Names}}'")
  if vim.v.shell_error ~= 0 or #containers == 0 then
    Snacks.notify.warn("No running Docker containers found")
    return
  end
  Snacks.picker.select(containers, { prompt = "Docker Logs" }, function(selected)
    if not selected then return end
    open_docker_logs(selected)
  end)
end

return {
  "snacks.nvim",
  keys = {
    { "<leader>od", container_picker, desc = "Docker Logs" },
  },
}
